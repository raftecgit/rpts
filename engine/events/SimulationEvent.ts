import {
  assertSimulationTimeMs,
  type SimulationTimeMs
} from '../core/SimulationTypes'

import {
  cloneEventPayload,
  type EventPayload,
  type ReadonlyEventPayload
} from './EventPayload'

/** Authoritative event envelope from ADR-005, section 12. */
export interface SimulationEvent<TPayload = unknown> {

  readonly id: string
  readonly type: string
  readonly simulationTimeMs: SimulationTimeMs
  readonly priority: number
  readonly sequence: number
  readonly sourceId?: string
  readonly correlationId?: string
  readonly payload: TPayload

}

/** The future scheduler owns event IDs and monotonically increasing sequences. */
export type ScheduledEventInput<TPayload = unknown> =
  Omit<SimulationEvent<TPayload>, 'id' | 'sequence'>

const REQUIRED_FIELDS = [
  'id', 'type', 'simulationTimeMs', 'priority', 'sequence', 'payload'
] as const

const ALLOWED_FIELDS = new Set<string>([
  ...REQUIRED_FIELDS, 'sourceId', 'correlationId'
])

function requireIdentifier(value: unknown, label: string): string {

  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    value.trim() !== value
  ) {

    throw new TypeError(`${label} must be a non-empty string without surrounding whitespace.`)

  }

  return value

}

/**
 * Validate an imported event and return an immutable detached envelope.
 * This validates the event itself, not its eligibility for the current
 * scenario clock or uniqueness within the future scheduler.
 */
export function validateSimulationEvent(input: unknown): SimulationEvent<EventPayload> {

  if (typeof input !== 'object' || input === null || Array.isArray(input)) {

    throw new TypeError('Simulation event must be a plain data object.')

  }

  const prototype = Object.getPrototypeOf(input)

  if (prototype !== Object.prototype && prototype !== null) {

    throw new TypeError('Simulation event must be a plain data object.')

  }

  const fields: Record<string, unknown> = Object.create(null)

  for (const key of Reflect.ownKeys(input)) {

    if (typeof key !== 'string' || !ALLOWED_FIELDS.has(key)) {

      throw new TypeError(`Simulation event contains unknown field: ${String(key)}.`)

    }

    const descriptor = Object.getOwnPropertyDescriptor(input, key)

    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) {

      throw new TypeError(`Simulation event field ${key} must be an enumerable data property.`)

    }

    fields[key] = descriptor.value

  }

  for (const key of REQUIRED_FIELDS) {

    if (!Object.hasOwn(fields, key)) {

      throw new TypeError(`Simulation event missing required field: ${key}.`)

    }

  }

  const id = requireIdentifier(fields.id, 'id')
  const type = requireIdentifier(fields.type, 'type')

  const {
    simulationTimeMs,
    priority,
    sequence
  } = fields

  assertSimulationTimeMs(simulationTimeMs, 'simulationTimeMs')

  // Signed integers preserve the documented lower-number-first semantics.
  if (typeof priority !== 'number' || !Number.isSafeInteger(priority)) {

    throw new RangeError('priority must be a safe integer.')

  }

  if (
    typeof sequence !== 'number' ||
    !Number.isSafeInteger(sequence) ||
    sequence < 0
  ) {

    throw new RangeError('sequence must be a non-negative safe integer.')

  }

  const sourceId = fields.sourceId === undefined
    ? undefined
    : requireIdentifier(fields.sourceId, 'sourceId')

  const correlationId = fields.correlationId === undefined
    ? undefined
    : requireIdentifier(fields.correlationId, 'correlationId')

  return Object.freeze({

    id,
    type,
    simulationTimeMs: simulationTimeMs === 0 ? 0 : simulationTimeMs,
    priority: priority === 0 ? 0 : priority,
    sequence: sequence === 0 ? 0 : sequence,
    ...(sourceId === undefined ? {} : { sourceId }),
    ...(correlationId === undefined ? {} : { correlationId }),
    payload: cloneEventPayload(fields.payload)

  })

}

/** Create a runtime-validated immutable event while preserving useful payload typing. */
export function createSimulationEvent<TPayload>(
  input: SimulationEvent<TPayload>
): SimulationEvent<ReadonlyEventPayload<TPayload>> {

  // The validator preserves the shape of accepted JSON data.
  return validateSimulationEvent(input) as SimulationEvent<ReadonlyEventPayload<TPayload>>

}

/**
 * Total ordering on the keys of validated events:
 * time, then numerical priority, then sequence. Equal tuples compare
 * equal; the scheduler will guarantee unique sequence numbers.
 */
export function compareSimulationEvents(
  first: SimulationEvent,
  second: SimulationEvent
): -1 | 0 | 1 {

  if (first.simulationTimeMs !== second.simulationTimeMs) {

    return first.simulationTimeMs < second.simulationTimeMs ? -1 : 1

  }

  if (first.priority !== second.priority) {

    return first.priority < second.priority ? -1 : 1

  }

  if (first.sequence !== second.sequence) {

    return first.sequence < second.sequence ? -1 : 1

  }

  return 0

}
