import type { SimulationTimeMs } from '../core/SimulationTypes'
import type { EventPayload } from '../events/EventPayload'

/** Initial domain vocabulary from Simulation Engine, section 20.
 * Extension types are accepted by the manager; this catalog is not a
 * promise of implemented equipment behavior or validated domain schemas.
 */
export const ENTITY_TYPES = Object.freeze([
  'TERMINAL',
  'BERTH',
  'VESSEL',
  'CONTAINER',
  'YARD_BLOCK',
  'YARD_SLOT',
  'EQUIPMENT',
  'STS',
  'RTG',
  'RMG',
  'TRUCK',
  'AGV',
  'GATE',
  'JOB',
  'RESOURCE'
] as const)

export type KnownEntityType = (typeof ENTITY_TYPES)[number]

const knownTypes = new Set<string>(ENTITY_TYPES)

export function isKnownEntityType(value: unknown): value is KnownEntityType {

  return typeof value === 'string' && knownTypes.has(value)

}

/** Serializable domain records, with relationships represented by IDs. */
export interface EntityData {

  readonly [key: string]: EventPayload

}

/** Common identity contract from Simulation Engine, section 21. */
export interface SimulationEntity {

  readonly id: string
  readonly entityType: string
  readonly createdAtSimulationTimeMs: SimulationTimeMs

}

export interface EntityRegistration {

  readonly id: string
  readonly entityType: string
  readonly configuration: EntityData
  readonly state: EntityData

}

/** Immutable current version of an entity; not a resumable engine checkpoint. */
export interface EntitySnapshot extends SimulationEntity {

  readonly configuration: EntityData
  readonly state: EntityData
  readonly updatedAtSimulationTimeMs: SimulationTimeMs
  readonly revision: number

}
