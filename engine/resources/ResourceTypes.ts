import type { SimulationTimeMs } from '../core/SimulationTypes'

/** Initial vocabulary, not equipment behavior or real-world operating rules. */
export const RESOURCE_TYPES = Object.freeze([
  'BERTH', 'YARD_SLOT', 'EQUIPMENT', 'TRANSFER_POSITION',
  'GATE_LANE', 'TRAFFIC_SEGMENT', 'SERVICE_POINT',
  'MAINTENANCE_LOCATION', 'CHARGING_STATION'
] as const)

export type KnownResourceType = (typeof RESOURCE_TYPES)[number]

const knownTypes = new Set<string>(RESOURCE_TYPES)

export function isKnownResourceType(value: unknown): value is KnownResourceType {

  return typeof value === 'string' && knownTypes.has(value)

}

export interface ResourceRegistration {

  readonly id: string
  readonly resourceType: string
  readonly capacity: number

}

/** Aggregate status summarizes active reservations; availability uses counts. */
export type ResourceStatus =
  | 'AVAILABLE'
  | 'RESERVED'
  | 'OCCUPIED'
  | 'MIXED'
  | 'UNAVAILABLE'

export interface ResourceSnapshot extends ResourceRegistration {

  readonly enabled: boolean
  readonly status: ResourceStatus
  readonly reservedCapacity: number
  readonly occupiedCapacity: number
  readonly availableCapacity: number
  readonly activeReservationCount: number
  readonly createdAtSimulationTimeMs: SimulationTimeMs
  readonly updatedAtSimulationTimeMs: SimulationTimeMs

}

export interface ReservationRequest {

  readonly resourceId: string
  readonly requestingEntityId: string
  readonly jobId?: string
  readonly quantity: number

}

export type ReservationStatus = 'RESERVED' | 'OCCUPIED' | 'CANCELLED' | 'RELEASED'

export interface ReservationSnapshot extends ReservationRequest {

  readonly id: string
  readonly status: ReservationStatus
  readonly createdAtSimulationTimeMs: SimulationTimeMs
  readonly updatedAtSimulationTimeMs: SimulationTimeMs

}

export type ResourceUnavailableReason = 'RESOURCE_DISABLED' | 'INSUFFICIENT_CAPACITY'

/** Expected allocation conflict, distinct from malformed input or lifecycle misuse. */
export class ResourceUnavailableError extends Error {

  constructor(
    public readonly reason: ResourceUnavailableReason,
    public readonly resourceId: string,
    public readonly requestedCapacity: number,
    public readonly availableCapacity: number
  ) {

    super(`Resource ${resourceId}: ${reason} (requested ${requestedCapacity}, available ${availableCapacity}).`)

    this.name = 'ResourceUnavailableError'

  }

}
