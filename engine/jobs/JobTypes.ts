import type { SimulationTimeMs } from '../core/SimulationTypes'

/** Domain vocabulary from Equipment Model section 21, not operational behavior. */
export const JOB_TYPES = Object.freeze([
  'VESSEL_DISCHARGE', 'VESSEL_LOAD', 'YARD_STACK', 'YARD_RETRIEVE',
  'YARD_RELOCATE', 'INTERNAL_TRANSPORT', 'EXTERNAL_RECEIVE',
  'EXTERNAL_DELIVER', 'EQUIPMENT_REPOSITION', 'MAINTENANCE_SERVICE'
] as const)

export type KnownJobType = (typeof JOB_TYPES)[number]

const knownTypes = new Set<string>(JOB_TYPES)

export function isKnownJobType(value: unknown): value is KnownJobType {

  return typeof value === 'string' && knownTypes.has(value)

}

export const JOB_STATUSES = Object.freeze([
  'CREATED', 'QUEUED', 'ASSIGNED', 'EXECUTING',
  'WAITING', 'COMPLETED', 'FAILED', 'CANCELLED'
] as const)

export type JobStatus = (typeof JOB_STATUSES)[number]

const statuses = new Set<string>(JOB_STATUSES)

export function isJobStatus(value: unknown): value is JobStatus {

  return typeof value === 'string' && statuses.has(value)

}

export type JobQueuePolicy = 'FIFO' | 'PRIORITY'

export interface JobRegistration {

  readonly id: string
  readonly jobType: string
  readonly priority: number
  readonly containerId?: string
  readonly sourceLocationId?: string
  readonly destinationLocationId?: string

}

/** Common job contract from Simulation Engine section 27. */
export interface SimulationJob extends JobRegistration {

  readonly assignedEquipmentId?: string
  readonly createdAtSimulationTimeMs: SimulationTimeMs

}

/** Immutable lifecycle projection; not a complete resumable engine checkpoint. */
export interface JobSnapshot extends SimulationJob {

  readonly status: JobStatus
  readonly updatedAtSimulationTimeMs: SimulationTimeMs
  readonly queuedAtSimulationTimeMs: SimulationTimeMs | null
  readonly assignedAtSimulationTimeMs: SimulationTimeMs | null
  readonly startedAtSimulationTimeMs: SimulationTimeMs | null
  readonly finishedAtSimulationTimeMs: SimulationTimeMs | null
  readonly queueSequence: number | null
  readonly waitingReason: string | null
  readonly terminalReason: string | null

}
