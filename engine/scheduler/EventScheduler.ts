import {
  SimulationClock,
  assertSimulationTimeMs,
  validateSimulationConfig,
  getSimulationEndTimeMs,
  type SimulationConfig,
  type SimulationTimeMs
} from '../core'

import type {
  ScheduledEventInput,
  SimulationEvent
} from '../events'

import {
  PriorityEventQueue,
  type QueuedSimulationEvent
} from './PriorityEventQueue'

import {
  DEFAULT_EVENT_SCHEDULER_CONFIG
} from '../../config/simulation/default-event-scheduler'

export { DEFAULT_EVENT_SCHEDULER_CONFIG }

export interface EventSchedulerConfiguration {

  readonly maxEventsPerTimestamp: number

}

export interface EventSchedulerState {

  readonly currentTimeMs: SimulationTimeMs
  readonly endTimeMs: SimulationTimeMs
  readonly pendingEvents: number
  readonly lastAssignedSequence: number
  readonly lastDequeuedTimeMs: SimulationTimeMs | null
  readonly eventsAtLastTimestamp: number
  readonly maxEventsPerTimestamp: number

}

export type DelayedEventInput<TPayload = unknown> =
  Omit<ScheduledEventInput<TPayload>, 'simulationTimeMs'>

const COMMON_REQUIRED_FIELDS = ['type', 'priority', 'payload'] as const

const COMMON_ALLOWED_FIELDS = new Set<string>([
  ...COMMON_REQUIRED_FIELDS, 'sourceId', 'correlationId'
])

function readSchedulingInput(
  input: unknown,
  absolute: boolean
): Record<string, unknown> {

  if (typeof input !== 'object' || input === null || Array.isArray(input)) {

    throw new TypeError('Scheduled event must be a plain data object.')

  }

  const prototype = Object.getPrototypeOf(input)

  if (prototype !== Object.prototype && prototype !== null) {

    throw new TypeError('Scheduled event must be a plain data object.')

  }

  const record: Record<string, unknown> = Object.create(null)

  for (const key of Reflect.ownKeys(input)) {

    if (
      typeof key !== 'string' ||
      (!COMMON_ALLOWED_FIELDS.has(key) && !(absolute && key === 'simulationTimeMs'))
    ) {

      throw new TypeError(`Scheduled event contains unknown field: ${String(key)}.`)

    }

    const descriptor = Object.getOwnPropertyDescriptor(input, key)

    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) {

      throw new TypeError(`Scheduled event field ${key} must be an enumerable data property.`)

    }

    record[key] = descriptor.value

  }

  const requiredFields = absolute
    ? [...COMMON_REQUIRED_FIELDS, 'simulationTimeMs']
    : COMMON_REQUIRED_FIELDS

  for (const key of requiredFields) {

    if (!Object.hasOwn(record, key)) {

      throw new TypeError(`Scheduled event missing required field: ${key}.`)

    }

  }

  return record

}

function getTimestampLimit(
  overrides: Partial<EventSchedulerConfiguration>
): number {

  if (
    typeof overrides !== 'object' ||
    overrides === null ||
    Array.isArray(overrides)
  ) {

    throw new TypeError('Event scheduler configuration must be a plain data object.')

  }

  const prototype = Object.getPrototypeOf(overrides)

  if (prototype !== Object.prototype && prototype !== null) {

    throw new TypeError('Event scheduler configuration must be a plain data object.')

  }

  for (const key of Reflect.ownKeys(overrides)) {

    if (key !== 'maxEventsPerTimestamp') {

      throw new TypeError(`Unknown event scheduler configuration field: ${String(key)}.`)

    }

    const descriptor = Object.getOwnPropertyDescriptor(overrides, key)

    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) {

      throw new TypeError('maxEventsPerTimestamp must be an enumerable data property.')

    }

  }

  const limit = Object.hasOwn(overrides, 'maxEventsPerTimestamp')
    ? overrides.maxEventsPerTimestamp
    : DEFAULT_EVENT_SCHEDULER_CONFIG.maxEventsPerTimestamp

  if (typeof limit !== 'number' || !Number.isSafeInteger(limit) || limit <= 0) {

    throw new RangeError('maxEventsPerTimestamp must be a positive safe integer.')

  }

  return limit

}

/**
 * Authoritative scheduling boundary for one scenario.
 *
 * The scheduler owns a private queue and the event sequence. next()
 * advances the logical clock to the chosen event before returning it;
 * it does not dispatch handlers, mutate entities or pace wall-clock time.
 */
export class EventScheduler {

  private readonly queue = new PriorityEventQueue()

  private readonly endTimeMs: SimulationTimeMs

  private readonly maxEventsPerTimestamp: number

  private lastAssignedSequence = 0

  private lastDequeuedTimeMs: SimulationTimeMs | null = null

  private eventsAtLastTimestamp = 0

  constructor(
    private readonly clock: SimulationClock,
    configuration: SimulationConfig,
    overrides: Partial<EventSchedulerConfiguration> = {}
  ) {

    const config = validateSimulationConfig(configuration)

    this.endTimeMs = getSimulationEndTimeMs(config)
    this.maxEventsPerTimestamp = getTimestampLimit(overrides)

    if (!clock.isInitialized()) {

      throw new Error('EventScheduler requires an initialized SimulationClock.')

    }

    if (clock.getStartTimeMs() !== config.startTimeMs) {

      throw new Error('SimulationClock origin must match configuration startTimeMs.')

    }

    this.getCurrentTimeMs()

  }

  public schedule(input: ScheduledEventInput): string {

    const fields = readSchedulingInput(input, true)
    const currentTimeMs = this.getCurrentTimeMs()

    assertSimulationTimeMs(fields.simulationTimeMs, 'simulationTimeMs')

    return this.insertAt(fields, fields.simulationTimeMs, currentTimeMs)

  }

  public scheduleAfter(delayMs: SimulationTimeMs, input: DelayedEventInput): string {

    assertSimulationTimeMs(delayMs, 'delayMs')

    const fields = readSchedulingInput(input, false)
    const currentTimeMs = this.getCurrentTimeMs()

    if (delayMs > Number.MAX_SAFE_INTEGER - currentTimeMs) {

      throw new RangeError('Delayed event timestamp exceeds Number.MAX_SAFE_INTEGER.')

    }

    return this.insertAt(fields, currentTimeMs + delayMs, currentTimeMs)

  }

  private insertAt(
    fields: Record<string, unknown>,
    timeMs: SimulationTimeMs,
    currentTimeMs: SimulationTimeMs
  ): string {

    if (timeMs < currentTimeMs) {

      throw new RangeError('Cannot schedule an event before current simulation time.')

    }

    if (timeMs > this.endTimeMs) {

      throw new RangeError('Cannot schedule an event beyond the simulation horizon.')

    }

    if (this.lastAssignedSequence === Number.MAX_SAFE_INTEGER) {

      throw new RangeError('Event sequence exceeds Number.MAX_SAFE_INTEGER.')

    }

    const sequence = this.lastAssignedSequence + 1
    const id = `event-${sequence}`

    // Queue validation is the final envelope/payload boundary. No ID or
    // sequence is committed unless insertion succeeds.
    this.queue.enqueue({
      ...fields,
      simulationTimeMs: timeMs,
      id,
      sequence
    } as SimulationEvent)

    this.lastAssignedSequence = sequence

    return id

  }

  public cancel(eventId: string): boolean {

    return this.queue.remove(eventId) !== undefined

  }

  public has(eventId: string): boolean {

    return this.queue.has(eventId)

  }

  public size(): number {

    return this.queue.size()

  }

  public peek(): QueuedSimulationEvent | undefined {

    return this.queue.peek()

  }

  /**
   * Consume one pending event and move the authoritative clock to it.
   * On an eligibility or same-timestamp-limit error the event remains
   * pending and no clock or counter mutation occurs.
   */
  public next(): QueuedSimulationEvent | undefined {

    const event = this.queue.peek()

    if (!event) return undefined

    const currentTimeMs = this.getCurrentTimeMs()

    if (event.simulationTimeMs < currentTimeMs) {

      throw new Error('Pending event is before current simulation time.')

    }

    const sameTimestamp = this.lastDequeuedTimeMs === event.simulationTimeMs
    const count = sameTimestamp ? this.eventsAtLastTimestamp : 0

    if (count >= this.maxEventsPerTimestamp) {

      throw new Error(
        `Event limit of ${this.maxEventsPerTimestamp} reached at simulation time ${event.simulationTimeMs} ms.`
      )

    }

    this.clock.advanceTo(event.simulationTimeMs)

    // The private queue cannot be changed by handlers between peek/dequeue.
    const consumed = this.queue.dequeue()!

    this.lastDequeuedTimeMs = consumed.simulationTimeMs
    this.eventsAtLastTimestamp = count + 1

    return consumed

  }

  public getPendingEvents(): readonly QueuedSimulationEvent[] {

    return this.queue.getPendingEvents()

  }

  /** Clear pending work without reusing IDs or bypassing the timestamp guard. */
  public clear(): void {

    this.queue.clear()

  }

  /**
   * Explicit restart of clock and scheduler state. The future controller
   * must coordinate this with scenario entities and other engine state.
   */
  public reset(): void {

    this.clock.reset()
    this.queue.clear()
    this.lastAssignedSequence = 0
    this.lastDequeuedTimeMs = null
    this.eventsAtLastTimestamp = 0

  }

  public getState(): Readonly<EventSchedulerState> {

    return Object.freeze({

      currentTimeMs: this.getCurrentTimeMs(),
      endTimeMs: this.endTimeMs,
      pendingEvents: this.queue.size(),
      lastAssignedSequence: this.lastAssignedSequence,
      lastDequeuedTimeMs: this.lastDequeuedTimeMs,
      eventsAtLastTimestamp: this.eventsAtLastTimestamp,
      maxEventsPerTimestamp: this.maxEventsPerTimestamp

    })

  }

  private getCurrentTimeMs(): SimulationTimeMs {

    const currentTimeMs = this.clock.getTimeMs()

    if (currentTimeMs > this.endTimeMs) {

      throw new RangeError('SimulationClock is beyond the configured simulation horizon.')

    }

    if (
      this.lastDequeuedTimeMs !== null &&
      currentTimeMs < this.lastDequeuedTimeMs
    ) {

      throw new Error('SimulationClock moved backward outside scheduler reset.')

    }

    return currentTimeMs

  }

}
