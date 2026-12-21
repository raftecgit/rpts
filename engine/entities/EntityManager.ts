import type { SimulationClock } from '../core/SimulationClock'
import type { SimulationTimeMs } from '../core/SimulationTypes'

import type { EntityData, EntityRegistration, EntitySnapshot } from './EntityTypes'

import {
  cloneEntityData,
  validateEntityIdentifier,
  validateEntityRegistration
} from './EntityValidation'

/**
 * Authoritative entity registry for a single in-memory scenario execution.
 * All public entity versions are immutable and use logical timestamps.
 * Configuration and identities cannot be changed by state replacement.
 *
 * This is a registry, not a resource reservation system, domain behavior
 * engine, rendering registry or relationship/ownership validator.
 */
export class EntityManager {

  private readonly entities = new Map<string, EntitySnapshot>()

  private readonly byType = new Map<string, Set<string>>()

  // Prevent an old scheduled event from accidentally addressing a new
  // entity with the same ID after removal. Release only on scenario reset.
  private readonly usedIds = new Set<string>()

  private lastMutationTimeMs: SimulationTimeMs

  constructor(private readonly clock: SimulationClock) {

    this.lastMutationTimeMs = clock.getTimeMs()

  }

  public register(input: EntityRegistration): EntitySnapshot {

    const registration = validateEntityRegistration(input)
    const now = this.getMutationTime()

    if (this.usedIds.has(registration.id)) {

      throw new Error(`Entity ID has already been used in this execution: ${registration.id}.`)

    }

    const snapshot: EntitySnapshot = Object.freeze({
      ...registration,
      createdAtSimulationTimeMs: now,
      updatedAtSimulationTimeMs: now,
      revision: 0
    })

    let ids = this.byType.get(snapshot.entityType)

    if (!ids) {

      ids = new Set()
      this.byType.set(snapshot.entityType, ids)

    }

    ids.add(snapshot.id)
    this.entities.set(snapshot.id, snapshot)
    this.usedIds.add(snapshot.id)
    this.lastMutationTimeMs = now

    return snapshot

  }

  public getById(id: string): EntitySnapshot | undefined {

    return this.entities.get(validateEntityIdentifier(id, 'Entity ID'))

  }

  public has(id: string): boolean {

    return this.getById(id) !== undefined

  }

  /** Current snapshots in original registration order. */
  public getAll(): readonly EntitySnapshot[] {

    return Object.freeze([...this.entities.values()])

  }

  /** Indexed lookup, preserving original registration order. */
  public getByType(entityType: string): readonly EntitySnapshot[] {

    validateEntityIdentifier(entityType, 'Entity type')

    const ids = this.byType.get(entityType)

    if (!ids) return Object.freeze([])

    return Object.freeze([...ids].map(id => this.entities.get(id)!))

  }

  public size(entityType?: string): number {

    if (entityType === undefined) return this.entities.size

    validateEntityIdentifier(entityType, 'Entity type')

    return this.byType.get(entityType)?.size ?? 0

  }

  /**
   * Replace the entire runtime state, never merge or mutate configuration.
   * The optional revision is a stale-write guard for validated commands.
   * Every successful replacement increases revision even at equal time.
   */
  public replaceState(
    id: string,
    state: EntityData,
    expectedRevision?: number
  ): EntitySnapshot {

    const current = this.getById(id)

    if (!current) {

      throw new Error(`Entity not found: ${id}.`)

    }

    const now = this.getMutationTime()

    if (expectedRevision !== undefined) {

      if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) {

        throw new RangeError('Expected entity revision must be a non-negative safe integer.')

      }

      if (expectedRevision !== current.revision) {

        throw new Error(`Entity revision conflict: ${id}.`)

      }

    }

    if (current.revision === Number.MAX_SAFE_INTEGER) {

      throw new RangeError(`Entity revision limit exceeded: ${id}.`)

    }

    const snapshot: EntitySnapshot = Object.freeze({
      ...current,
      state: cloneEntityData(state, 'Entity state'),
      updatedAtSimulationTimeMs: now,
      revision: current.revision + 1
    })

    this.entities.set(id, snapshot)
    this.lastMutationTimeMs = now

    return snapshot

  }

  /**
   * Remove a live registry entry without reusing its ID.
   * The future controller must first resolve active relationships,
   * pending events, reservations and ownership.
   */
  public remove(id: string): boolean {

    const current = this.getById(id)
    const now = this.getMutationTime()

    if (!current) return false

    const ids = this.byType.get(current.entityType)!
    ids.delete(id)

    if (ids.size === 0) this.byType.delete(current.entityType)

    this.entities.delete(id)
    this.lastMutationTimeMs = now

    return true

  }

  /**
   * Clear all entities and release used IDs only at the scenario origin.
   * Does not reset the clock or scheduler; the controller must coordinate
   * their reset before rebuilding the scenario.
   */
  public reset(): void {

    const now = this.clock.getTimeMs()

    if (now !== this.clock.getStartTimeMs()) {

      throw new Error('EntityManager reset requires the clock at its scenario origin.')

    }

    this.entities.clear()
    this.byType.clear()
    this.usedIds.clear()
    this.lastMutationTimeMs = now

  }

  private getMutationTime(): SimulationTimeMs {

    const now = this.clock.getTimeMs()

    if (now < this.lastMutationTimeMs) {

      throw new Error('Simulation clock moved backward; coordinate the EntityManager reset.')

    }

    return now

  }

}
