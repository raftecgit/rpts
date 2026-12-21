import {
  validateSimulationConfig, getSimulationEndTimeMs,
  type SimulationConfig, type SimulationState
} from '../core'

import { EventBus, EventDispatchError, type EventListener, type EventTopic, type DispatchedSimulationEvent, type EventDispatchResult } from '../events'
import { describeEventError } from '../events/EventRuntime'
import { DEFAULT_EVENT_SCHEDULER_CONFIG } from '../scheduler'

import { createSimulationRuntime, initializeScenario, type SimulationRuntime } from './SimulationRuntime'
import type {
  SimulationSetup, SimulationControllerNotifications, SimulationSummary,
  SimulationCompletionReason, SimulationFailure, SimulationFailureCode,
  SimulationProjection, SimulationStepOutcome, SimulationStepResult, SimulationBatchResult
} from './SimulationControllerTypes'

export const DEFAULT_SIMULATION_BATCH_SIZE = 1000
export const MAX_SIMULATION_BATCH_SIZE = 10_000

/** Synchronous, bounded discrete-event scenario controller. No DOM or timers. */
export class SimulationController {

  private readonly configuration: SimulationConfig

  private readonly observers = new EventBus<SimulationControllerNotifications>()

  private runtime: SimulationRuntime | undefined

  private state: SimulationState = 'CREATED'

  private busy = false

  private processedEvents = 0

  private failedEvents = 0

  private observerFailures = 0

  private completionReason: SimulationCompletionReason | null = null

  private failure: SimulationFailure | null = null

  constructor(
    configuration: SimulationConfig,
    private readonly setup: SimulationSetup = () => {},
    private readonly maxEventsPerTimestamp: number = DEFAULT_EVENT_SCHEDULER_CONFIG.maxEventsPerTimestamp
  ) {

    this.configuration = validateSimulationConfig(configuration)

    if (typeof setup !== 'function') throw new TypeError('Simulation setup must be a function.')

    if (!Number.isSafeInteger(maxEventsPerTimestamp) || maxEventsPerTimestamp <= 0) {

      throw new RangeError('maxEventsPerTimestamp must be a positive safe integer.')

    }

  }

  public getState(): SimulationState {

    return this.state

  }

  public getConfiguration(): SimulationConfig {

    return this.configuration

  }

  /** Subscription survives scenario resets. No public access to publish. */
  public subscribe<K extends EventTopic<SimulationControllerNotifications>>(
    topic: K, listener: EventListener<SimulationControllerNotifications[K]>
  ): () => boolean {

    return this.observers.subscribe(topic, listener)

  }

  public getSummary(): SimulationSummary {

    const runtime = this.runtime
    const jobs = runtime?.jobs.getAll() ?? []

    let completedJobs = 0
    let failedJobs = 0
    let cancelledJobs = 0

    for (const job of jobs) {
      if (job.status === 'COMPLETED') completedJobs++
      else if (job.status === 'FAILED') failedJobs++
      else if (job.status === 'CANCELLED') cancelledJobs++
    }

    return Object.freeze({
      state: this.state,
      scenarioId: this.configuration.scenarioId,
      currentTimeMs: runtime?.clock.getTimeMs() ?? null,
      endTimeMs: getSimulationEndTimeMs(this.configuration),
      pendingEvents: runtime?.scheduler.size() ?? 0,
      processedEvents: this.processedEvents,
      failedEvents: this.failedEvents,
      observerFailures: this.observerFailures,
      entities: runtime?.entities.size() ?? 0,
      resources: runtime?.resources.size() ?? 0,
      activeReservations: runtime?.resources.getReservations().length ?? 0,
      jobs: jobs.length,
      completedJobs,
      failedJobs,
      cancelledJobs,
      unfinishedJobs: jobs.length - completedJobs - failedJobs - cancelledJobs,
      completionReason: this.completionReason,
      failure: this.failure
    })

  }

  public getProjection(): SimulationProjection {

    const runtime = this.runtime

    return Object.freeze({
      configuration: this.configuration,
      summary: this.getSummary(),
      entities: runtime?.entities.getAll() ?? Object.freeze([]),
      resources: runtime?.resources.getAll() ?? Object.freeze([]),
      reservations: runtime?.resources.getReservations() ?? Object.freeze([]),
      jobs: runtime?.jobs.getAll() ?? Object.freeze([]),
      pendingEvents: runtime?.scheduler.getPendingEvents() ?? Object.freeze([])
    })

  }

  public initialize(): SimulationSummary {

    return this.withOperation(() => {
      this.requireState(['CREATED'], 'initialize')
      this.rebuild()
      return this.getSummary()
    })

  }

  public start(): SimulationSummary {

    return this.withOperation(() => {
      this.requireState(['READY'], 'start')
      this.transition('RUNNING')
      return this.getSummary()
    })

  }

  public pause(): SimulationSummary {

    return this.withOperation(() => {
      this.requireState(['RUNNING'], 'pause')
      this.transition('PAUSED')
      return this.getSummary()
    })

  }

  public resume(): SimulationSummary {

    return this.withOperation(() => {
      this.requireState(['PAUSED'], 'resume')
      this.transition('RUNNING')
      return this.getSummary()
    })

  }

  /** Preserve pending events and current state for inspection until reset. */
  public stop(): SimulationSummary {

    return this.withOperation(() => {
      this.requireState(['RUNNING', 'PAUSED'], 'stop')
      this.transition('STOPPED')
      return this.getSummary()
    })

  }

  /** Fresh scenario setup and all managers, same validated configuration. */
  public reset(): SimulationSummary {

    return this.withOperation(() => {
      this.requireState(['STOPPED', 'COMPLETED', 'FAILED'], 'reset')
      this.rebuild()
      return this.getSummary()
    })

  }

  /**
   * Process at most one event. From READY/PAUSED, temporarily run then
   * pause if still active. From RUNNING, leave execution enabled.
   */
  public step(): SimulationStepResult {

    return this.withOperation(() => {
      this.requireState(['READY', 'PAUSED', 'RUNNING'], 'step')
      const pauseAfter = this.state !== 'RUNNING'
      if (pauseAfter) this.transition('RUNNING')

      const outcome = this.processOne()

      if (pauseAfter && this.state === 'RUNNING') this.transition('PAUSED')

      return Object.freeze({ ...outcome, state: this.state })
    })

  }

  /** Run only a bounded number of events, no wall-clock pacing/timer. */
  public runBatch(maxEvents = DEFAULT_SIMULATION_BATCH_SIZE): SimulationBatchResult {

    return this.withOperation(() => {
      this.requireState(['RUNNING'], 'runBatch')

      if (!Number.isSafeInteger(maxEvents) || maxEvents < 1 || maxEvents > MAX_SIMULATION_BATCH_SIZE) {

        throw new RangeError(`Batch size must be a safe integer from 1 to ${MAX_SIMULATION_BATCH_SIZE}.`)

      }

      const initial = this.processedEvents

      for (let i = 0; i < maxEvents && this.state === 'RUNNING'; i++) {

        this.processOne()

      }

      return Object.freeze({
        processedEvents: this.processedEvents - initial,
        state: this.state,
        pendingEvents: this.runtime!.scheduler.size()
      })
    })

  }

  private rebuild(): void {

    // Drop old runtime before observers receive INITIALIZING. Setup uses a
    // local fresh runtime; partially initialized data is never installed.
    this.runtime = undefined
    this.processedEvents = 0
    this.failedEvents = 0
    this.observerFailures = 0
    this.completionReason = null
    this.failure = null

    this.transition('INITIALIZING')

    try {
      const runtime = createSimulationRuntime(this.configuration, this.maxEventsPerTimestamp)
      initializeScenario(runtime, this.configuration, this.setup)
      this.runtime = runtime
    } catch (error) {
      this.markFailure('INITIALIZATION_FAILED', describeEventError(error), null)
      return
    }

    this.transition('READY')

  }

  private processOne(): SimulationStepOutcome {

    const runtime = this.runtime!

    let event: DispatchedSimulationEvent | undefined

    try {
      event = runtime.scheduler.next()
    } catch (error) {
      const failure = this.markFailure('SCHEDULER_FAILED', describeEventError(error), runtime.scheduler.peek() ?? null)
      return { status: 'FAILED', failure }
    }

    if (!event) {

      this.settleIfEmpty()
      return this.failure ? { status: 'FAILED', failure: this.failure } : { status: 'NO_EVENT' }

    }

    let processed: EventDispatchResult

    try {
      processed = runtime.dispatcher.dispatch(event, undefined)
    } catch (error) {
      this.failedEvents++
      const failure = this.markFailure('DISPATCH_FAILED', describeEventError(error), event)
      // A valid scheduled event dispatch failure is normally EventDispatchError.
      // Unexpected failures are still reflected in the controller failure summary.
      if (error instanceof EventDispatchError) {
        const notice = Object.freeze({
          status: 'FAILED' as const, event: error.event, code: error.code, message: error.message
        })
        this.observerFailures += this.observers.publish('EVENT_FAILED', notice).failed
      }
      return { status: 'FAILED', failure }
    }

    this.processedEvents++

    const publication = this.observers.publish('EVENT_PROCESSED', Object.freeze({
      status: 'PROCESSED' as const, event: processed.event
    }))

    this.observerFailures += publication.failed

    this.settleIfEmpty()

    return { status: 'PROCESSED', event: processed.event, publication }

  }

  private settleIfEmpty(): void {

    const runtime = this.runtime!

    if (runtime.scheduler.size() !== 0) return

    const summary = this.getSummary()

    // Horizon is inclusive, including all same-time events. Do not
    // advance an empty queue artificially or claim workload completion.
    if (summary.currentTimeMs === summary.endTimeMs) {

      this.completionReason = 'HORIZON_REACHED'
      this.transition('COMPLETED')

    } else if (summary.unfinishedJobs > 0 || summary.activeReservations > 0) {

      this.markFailure('STALLED', 'Event queue exhausted with unfinished jobs or active reservations.', null)

    } else {

      this.completionReason = 'QUEUE_DRAINED'
      this.transition('COMPLETED')

    }

  }

  private markFailure(
    code: SimulationFailureCode, message: string, event: DispatchedSimulationEvent | null
  ): SimulationFailure {

    this.failure = Object.freeze({
      code, message,
      eventId: event?.id ?? null,
      eventType: event?.type ?? null,
      simulationTimeMs: this.runtime?.clock.getTimeMs() ?? null
    })

    this.transition('FAILED')

    return this.failure

  }

  private transition(current: SimulationState): void {

    const previous = this.state

    this.state = current

    const notice = Object.freeze({ previous, current, summary: this.getSummary() })

    this.observerFailures += this.observers.publish('STATE_CHANGED', notice).failed

  }

  private requireState(allowed: readonly SimulationState[], command: string): void {

    if (!allowed.includes(this.state)) {

      throw new Error(`Cannot ${command} simulation in state ${this.state}.`)

    }

  }

  private withOperation<T>(operation: () => T): T {

    if (this.busy) throw new Error('Reentrant simulation operation is not allowed.')

    this.busy = true

    try {
      return operation()
    } finally {
      this.busy = false
    }

  }

}
