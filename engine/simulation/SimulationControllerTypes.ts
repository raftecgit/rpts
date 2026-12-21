import type { SimulationConfig, SimulationState, SimulationTimeMs } from '../core'
import type { EntityManager, EntitySnapshot } from '../entities'
import type { ResourceManager, ResourceSnapshot, ReservationSnapshot } from '../resources'
import type { JobManager, JobSnapshot } from '../jobs'
import type {
  EventHandler, DispatchedSimulationEvent, SimulationEventNotifications,
  ScheduledEventInput, EventPublicationResult
} from '../events'
import type { DelayedEventInput, QueuedSimulationEvent } from '../scheduler'

export type EntityPort = Readonly<Omit<EntityManager, 'reset'>>
export type ResourcePort = Readonly<Omit<ResourceManager, 'reset'>>
export type JobPort = Readonly<Omit<JobManager, 'reset'>>

/** Scoped authority passed only to synchronous scenario setup/handlers.
 * No clock advance, queue consumption, dispatch or manager reset.
 */
export interface SimulationContext {

  readonly configuration: SimulationConfig
  readonly entities: EntityPort
  readonly resources: ResourcePort
  readonly jobs: JobPort
  getTimeMs(): SimulationTimeMs
  schedule(input: ScheduledEventInput): string
  scheduleAfter(delayMs: SimulationTimeMs, input: DelayedEventInput): string
  cancelEvent(eventId: string): boolean

}

export interface SimulationSetupContext extends SimulationContext {

  registerHandler(type: string, handler: EventHandler<SimulationContext>): void

}

export type SimulationSetup = (context: SimulationSetupContext) => void

export type SimulationCompletionReason = 'QUEUE_DRAINED' | 'HORIZON_REACHED'

export type SimulationFailureCode = 'INITIALIZATION_FAILED' | 'SCHEDULER_FAILED' | 'DISPATCH_FAILED' | 'STALLED'

export interface SimulationFailure {

  readonly code: SimulationFailureCode
  readonly message: string
  readonly eventId: string | null
  readonly eventType: string | null
  readonly simulationTimeMs: SimulationTimeMs | null

}

export interface SimulationSummary {

  readonly state: SimulationState
  readonly scenarioId: string
  readonly currentTimeMs: SimulationTimeMs | null
  readonly endTimeMs: SimulationTimeMs
  readonly pendingEvents: number
  readonly processedEvents: number
  readonly failedEvents: number
  readonly observerFailures: number
  readonly entities: number
  readonly resources: number
  readonly activeReservations: number
  readonly jobs: number
  readonly completedJobs: number
  readonly failedJobs: number
  readonly cancelledJobs: number
  readonly unfinishedJobs: number
  readonly completionReason: SimulationCompletionReason | null
  readonly failure: SimulationFailure | null

}

/** Read-only observation, not a resumable checkpoint or full event history. */
export interface SimulationProjection {

  readonly configuration: SimulationConfig
  readonly summary: SimulationSummary
  readonly entities: readonly EntitySnapshot[]
  readonly resources: readonly ResourceSnapshot[]
  readonly reservations: readonly ReservationSnapshot[]
  readonly jobs: readonly JobSnapshot[]
  readonly pendingEvents: readonly QueuedSimulationEvent[]

}

export interface SimulationStateNotification {

  readonly previous: SimulationState
  readonly current: SimulationState
  readonly summary: SimulationSummary

}

export interface SimulationControllerNotifications extends SimulationEventNotifications {

  STATE_CHANGED: Readonly<SimulationStateNotification>

}

export type SimulationStepOutcome =
  | { readonly status: 'PROCESSED'; readonly event: DispatchedSimulationEvent; readonly publication: EventPublicationResult }
  | { readonly status: 'NO_EVENT' }
  | { readonly status: 'FAILED'; readonly failure: SimulationFailure }

export type SimulationStepResult = Readonly<SimulationStepOutcome & { readonly state: SimulationState }>

export interface SimulationBatchResult {

  readonly processedEvents: number
  readonly state: SimulationState
  readonly pendingEvents: number

}
