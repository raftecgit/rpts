import type { SimulationClock } from '../core/SimulationClock'
import type { SimulationTimeMs } from '../core/SimulationTypes'

import {
  ResourceUnavailableError,
  type ResourceRegistration,
  type ResourceSnapshot,
  type ResourceStatus,
  type ReservationRequest,
  type ReservationSnapshot
} from './ResourceTypes'

import {
  validateCapacity,
  validateReservationRequest,
  validateResourceIdentifier,
  validateResourceRegistration
} from './ResourceValidation'

interface ResourceRecord {

  readonly definition: ResourceRegistration
  readonly createdAt: SimulationTimeMs
  readonly activeIds: Set<string>
  enabled: boolean
  reserved: number
  occupied: number
  updatedAt: SimulationTimeMs

}

/**
 * Capacity and reservation boundary for one hypothetical scenario.
 * Integer units, deterministic immediate accept/reject, no waiting queue.
 * Only the future engine/controller should hold mutation access.
 */
export class ResourceManager {

  private readonly resources = new Map<string, ResourceRecord>()
  private readonly usedResourceIds = new Set<string>()
  private readonly activeReservations = new Map<string, ReservationSnapshot>()
  private sequence = 0
  private lastMutationTimeMs: SimulationTimeMs

  constructor(private readonly clock: SimulationClock) {

    this.lastMutationTimeMs = clock.getTimeMs()

  }

  public register(input: ResourceRegistration): ResourceSnapshot {

    const definition = validateResourceRegistration(input)
    const now = this.getMutationTime()

    if (this.usedResourceIds.has(definition.id)) {

      throw new Error(`Resource ID has already been used in this execution: ${definition.id}.`)

    }

    const record: ResourceRecord = {
      definition,
      enabled: true,
      reserved: 0,
      occupied: 0,
      activeIds: new Set(),
      createdAt: now,
      updatedAt: now
    }

    this.resources.set(definition.id, record)
    this.usedResourceIds.add(definition.id)
    this.lastMutationTimeMs = now

    return this.snapshot(record)

  }

  public getById(id: string): ResourceSnapshot | undefined {

    const record = this.resources.get(validateResourceIdentifier(id, 'Resource ID'))

    return record ? this.snapshot(record) : undefined

  }

  public getAll(): readonly ResourceSnapshot[] {

    return Object.freeze([...this.resources.values()].map(record => this.snapshot(record)))

  }

  public size(): number {

    return this.resources.size

  }

  public canReserve(id: string, quantity: number): boolean {

    const record = this.requireResource(id)
    const units = validateCapacity(quantity, 'Requested capacity')

    return record.enabled && units <= this.available(record)

  }

  public getReservation(id: string): ReservationSnapshot | undefined {

    return this.activeReservations.get(validateResourceIdentifier(id, 'Reservation ID'))

  }

  public getReservations(resourceId?: string): readonly ReservationSnapshot[] {

    if (resourceId === undefined) {

      return Object.freeze([...this.activeReservations.values()])

    }

    const record = this.requireResource(resourceId)

    return Object.freeze([...record.activeIds].map(id => this.activeReservations.get(id)!))

  }

  /** Reserve capacity immediately, rejecting conflict without side effects. */
  public reserve(input: ReservationRequest): ReservationSnapshot {

    const request = validateReservationRequest(input)
    const record = this.requireResource(request.resourceId)
    const now = this.getMutationTime()
    const available = this.available(record)

    if (!record.enabled || request.quantity > available) {

      throw new ResourceUnavailableError(
        record.enabled ? 'INSUFFICIENT_CAPACITY' : 'RESOURCE_DISABLED',
        request.resourceId,
        request.quantity,
        available
      )

    }

    if (this.sequence === Number.MAX_SAFE_INTEGER) {

      throw new RangeError('Reservation sequence limit exceeded.')

    }

    const sequence = this.sequence + 1

    const reservation: ReservationSnapshot = Object.freeze({
      ...request,
      id: `reservation-${sequence}`,
      status: 'RESERVED',
      createdAtSimulationTimeMs: now,
      updatedAtSimulationTimeMs: now
    })

    record.reserved += request.quantity
    record.activeIds.add(reservation.id)
    this.activeReservations.set(reservation.id, reservation)
    this.sequence = sequence
    this.markMutation(record, now)

    return reservation

  }

  /** RESERVED -> OCCUPIED; no additional capacity is consumed. */
  public allocate(id: string): ReservationSnapshot {

    return this.transition(id, 'RESERVED', 'OCCUPIED')

  }

  /** RESERVED -> CANCELLED; free the held units. */
  public cancel(id: string): ReservationSnapshot {

    return this.transition(id, 'RESERVED', 'CANCELLED')

  }

  /** OCCUPIED -> RELEASED; free the occupied units. */
  public release(id: string): ReservationSnapshot {

    return this.transition(id, 'OCCUPIED', 'RELEASED')

  }

  /** Disable only an idle resource; never silently invalidate reservations. */
  public setEnabled(id: string, enabled: boolean): ResourceSnapshot {

    const record = this.requireResource(id)
    const now = this.getMutationTime()

    if (typeof enabled !== 'boolean') {

      throw new TypeError('Resource enabled must be a boolean.')

    }

    if (!enabled && record.activeIds.size > 0) {

      throw new Error(`Cannot disable resource with active reservations: ${id}.`)

    }

    if (record.enabled !== enabled) {

      record.enabled = enabled
      this.markMutation(record, now)

    }

    return this.snapshot(record)

  }

  /** Remove an idle resource; its ID remains retired until scenario reset. */
  public remove(id: string): boolean {

    validateResourceIdentifier(id, 'Resource ID')

    const record = this.resources.get(id)
    const now = this.getMutationTime()

    if (!record) return false

    if (record.activeIds.size > 0) {

      throw new Error(`Cannot remove resource with active reservations: ${id}.`)

    }

    this.resources.delete(id)
    this.lastMutationTimeMs = now

    return true

  }

  /** Rebuild from the origin; does not reset the clock or other managers. */
  public reset(): void {

    const now = this.clock.getTimeMs()

    if (now !== this.clock.getStartTimeMs()) {

      throw new Error('ResourceManager reset requires the clock at its scenario origin.')

    }

    this.resources.clear()
    this.usedResourceIds.clear()
    this.activeReservations.clear()
    this.sequence = 0
    this.lastMutationTimeMs = now

  }

  private transition(
    id: string,
    from: 'RESERVED' | 'OCCUPIED',
    to: 'OCCUPIED' | 'CANCELLED' | 'RELEASED'
  ): ReservationSnapshot {

    const current = this.getReservation(id)

    if (!current) {

      throw new Error(`Active reservation not found: ${id}.`)

    }

    const now = this.getMutationTime()

    if (current.status !== from) {

      throw new Error(`Invalid reservation transition: ${current.status} -> ${to}.`)

    }

    const record = this.requireResource(current.resourceId)

    const next: ReservationSnapshot = Object.freeze({
      ...current,
      status: to,
      updatedAtSimulationTimeMs: now
    })

    if (from === 'RESERVED') record.reserved -= current.quantity
    else record.occupied -= current.quantity

    if (to === 'OCCUPIED') {

      record.occupied += current.quantity
      this.activeReservations.set(id, next)

    } else {

      record.activeIds.delete(id)
      this.activeReservations.delete(id)

    }

    this.markMutation(record, now)

    return next

  }

  private available(record: ResourceRecord): number {

    return record.enabled
      ? record.definition.capacity - record.reserved - record.occupied
      : 0

  }

  private status(record: ResourceRecord): ResourceStatus {

    if (!record.enabled) return 'UNAVAILABLE'
    if (record.reserved > 0 && record.occupied > 0) return 'MIXED'
    if (record.occupied > 0) return 'OCCUPIED'
    if (record.reserved > 0) return 'RESERVED'
    return 'AVAILABLE'

  }

  private snapshot(record: ResourceRecord): ResourceSnapshot {

    return Object.freeze({
      ...record.definition,
      enabled: record.enabled,
      status: this.status(record),
      reservedCapacity: record.reserved,
      occupiedCapacity: record.occupied,
      availableCapacity: this.available(record),
      activeReservationCount: record.activeIds.size,
      createdAtSimulationTimeMs: record.createdAt,
      updatedAtSimulationTimeMs: record.updatedAt
    })

  }

  private requireResource(id: string): ResourceRecord {

    const record = this.resources.get(validateResourceIdentifier(id, 'Resource ID'))

    if (!record) {

      throw new Error(`Resource not found: ${id}.`)

    }

    return record

  }

  private getMutationTime(): SimulationTimeMs {

    const now = this.clock.getTimeMs()

    if (now < this.lastMutationTimeMs) {

      throw new Error('Simulation clock moved backward; coordinate the ResourceManager reset.')

    }

    return now

  }

  private markMutation(record: ResourceRecord, now: SimulationTimeMs): void {

    record.updatedAt = now
    this.lastMutationTimeMs = now

  }

}
