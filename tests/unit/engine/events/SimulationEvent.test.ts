import { describe, expect, it } from 'vitest'

import {
  EVENT_CATALOG,
  MAX_EVENT_PAYLOAD_DEPTH,
  cloneEventPayload,
  compareSimulationEvents,
  createSimulationEvent,
  isKnownSimulationEventType,
  validateSimulationEvent
} from '../../../../engine/events'

import type {
  EventPayload,
  KnownSimulationEventType,
  ScheduledEventInput,
  SimulationEvent
} from '../../../../engine/events'

const base = {
  id: 'event-1',
  type: 'CONTAINER_TRANSFERRED',
  simulationTimeMs: 1_000,
  priority: 1,
  sequence: 1,
  payload: { containerId: 'RPTS0000001', destination: 'A01' }
} as const

function event(overrides: Partial<SimulationEvent> = {}): SimulationEvent {

  return createSimulationEvent({ ...base, ...overrides })

}

describe('SimulationEvent', () => {

  it('creates the documented immutable event envelope', () => {

    const result = createSimulationEvent(base)

    expect(result).toEqual(base)
    expect(result).not.toBe(base)
    expect(Object.isFrozen(result)).toBe(true)
    expect(Object.isFrozen(result.payload)).toBe(true)

    // Typed payload access remains available without a cast.
    expect(result.payload.containerId).toBe('RPTS0000001')

  })

  it('preserves source and correlation identifiers', () => {

    expect(event({ sourceId: 'RTG-01', correlationId: 'JOB-001' }))
      .toMatchObject({ sourceId: 'RTG-01', correlationId: 'JOB-001' })

  })

  it('omits absent and explicitly undefined optional identifiers', () => {

    const result = event({ sourceId: undefined, correlationId: undefined })

    expect(Object.hasOwn(result, 'sourceId')).toBe(false)
    expect(Object.hasOwn(result, 'correlationId')).toBe(false)

  })

  it('accepts extension event names without requiring a handler or catalog entry', () => {

    expect(event({ type: 'CUSTOM_SCENARIO_EVENT' }).type).toBe('CUSTOM_SCENARIO_EVENT')

  })

  it('accepts a complete event from serialized JSON', () => {

    const original = event({ sourceId: 'RTG-01' })
    expect(validateSimulationEvent(JSON.parse(JSON.stringify(original)))).toEqual(original)

  })

  it('accepts a null-prototype data record', () => {

    expect(validateSimulationEvent(Object.assign(Object.create(null), base))).toEqual(base)

  })

  it.each([null, undefined, 42, 'event', [], new Date()])(
    'rejects malformed envelope %s',
    input => {

      expect(() => validateSimulationEvent(input)).toThrow('plain data object')

    }
  )

  it('rejects an envelope with inherited fields', () => {

    expect(() => validateSimulationEvent(Object.create(base))).toThrow('plain data object')

  })

  it('rejects all missing mandatory fields', () => {

    for (const field of Object.keys(base)) {

      const input: Record<string, unknown> = { ...base }
      delete input[field]

      expect(() => validateSimulationEvent(input)).toThrow(`missing required field: ${field}`)

    }

  })

  it('rejects unknown fields and symbol keys', () => {

    expect(() => validateSimulationEvent({ ...base, timestamp: 1_000 }))
      .toThrow('unknown field: timestamp')

    expect(() => validateSimulationEvent({ ...base, [Symbol('extra')]: true }))
      .toThrow('unknown field')

  })

  it('rejects accessors and non-enumerable envelope fields', () => {

    const getter = Object.defineProperty({ ...base }, 'priority', {
      enumerable: true,
      get() { throw new Error('Must not execute') }
    })

    expect(() => validateSimulationEvent(getter)).toThrow('enumerable data property')

    const hidden = Object.defineProperty({ ...base }, 'priority', {
      enumerable: false
    })

    expect(() => validateSimulationEvent(hidden)).toThrow('enumerable data property')

  })

  it.each(['id', 'type', 'sourceId', 'correlationId'] as const)(
    'rejects invalid identifiers in %s',
    field => {

      for (const value of ['', ' ', ' padded', 'padded ', 1, null]) {

        expect(() => validateSimulationEvent({ ...base, [field]: value })).toThrow(field)

      }

    }
  )

  it.each([-1, 0.1, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '1000', undefined])(
    'rejects invalid timestamp %s',
    simulationTimeMs => {

      expect(() => validateSimulationEvent({ ...base, simulationTimeMs }))
        .toThrow('simulationTimeMs')

    }
  )

  it.each([0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '1', null])(
    'rejects invalid priority %s',
    priority => {

      expect(() => validateSimulationEvent({ ...base, priority })).toThrow('priority')

    }
  )

  it.each([-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '1', null])(
    'rejects invalid sequence %s',
    sequence => {

      expect(() => validateSimulationEvent({ ...base, sequence })).toThrow('sequence')

    }
  )

  it('accepts boundary values and signed safe integer priorities', () => {

    expect(event({
      simulationTimeMs: Number.MAX_SAFE_INTEGER,
      priority: Number.MIN_SAFE_INTEGER,
      sequence: Number.MAX_SAFE_INTEGER
    })).toMatchObject({
      simulationTimeMs: Number.MAX_SAFE_INTEGER,
      priority: Number.MIN_SAFE_INTEGER,
      sequence: Number.MAX_SAFE_INTEGER
    })

  })

  it('canonicalizes negative zero in numeric envelope fields', () => {

    const result = event({ simulationTimeMs: -0, priority: -0, sequence: -0 })

    expect(Object.is(result.simulationTimeMs, -0)).toBe(false)
    expect(Object.is(result.priority, -0)).toBe(false)
    expect(Object.is(result.sequence, -0)).toBe(false)

  })

  it('rejects an undefined payload; null is a legitimate empty payload', () => {

    expect(() => event({ payload: undefined })).toThrow('JSON data')
    expect(event({ payload: null }).payload).toBeNull()

  })

  it('provides a typed scheduler input without id or sequence', () => {

    const input: ScheduledEventInput<{ vesselId: string }> = {
      type: 'VESSEL_ARRIVED',
      simulationTimeMs: 10_000,
      priority: 1,
      payload: { vesselId: 'VESSEL-01' }
    }

    const result = createSimulationEvent({ ...input, id: 'event-2', sequence: 2 })

    expect(result.payload.vesselId).toBe('VESSEL-01')
    expect(result.id).toBe('event-2')

  })

})

describe('Event payload', () => {

  it.each([null, false, true, 'text', 12.5, 0])(
    'accepts JSON primitive %s',
    value => {

      expect(cloneEventPayload(value)).toBe(value)

    }
  )

  it('canonicalizes negative zero and preserves finite fractional values', () => {

    expect(Object.is(cloneEventPayload(-0), -0)).toBe(false)
    expect(cloneEventPayload(12.345)).toBe(12.345)

  })

  it('detaches and recursively freezes mutable payloads', () => {

    const input = {
      containers: [{ id: 'CNT-01', position: { x: 10, y: 2, z: 4 } }],
      valid: true
    }

    const result = createSimulationEvent({ ...base, payload: input })

    input.containers[0]!.position.x = 500
    input.containers.push({ id: 'CNT-02', position: { x: 0, y: 0, z: 0 } })

    expect(result.payload.containers).toHaveLength(1)
    expect(result.payload.containers[0]!.position.x).toBe(10)

    expect(Object.isFrozen(result.payload)).toBe(true)
    expect(Object.isFrozen(result.payload.containers)).toBe(true)
    expect(Object.isFrozen(result.payload.containers[0]!.position)).toBe(true)

  })

  it('accepts dense arrays, including empty arrays', () => {

    const result = cloneEventPayload([[], 5, { name: 'STS-01' }, null])

    expect(result).toEqual([[], 5, { name: 'STS-01' }, null])
    expect(Object.isFrozen(result)).toBe(true)

  })

  it('accepts null-prototype and safely copies arbitrary JSON string keys', () => {

    const input = Object.assign(Object.create(null), JSON.parse('{"__proto__":{"x":1}}'))
    const result = cloneEventPayload(input)

    expect(Object.getPrototypeOf(result)).toBe(Object.prototype)
    expect(Object.hasOwn(result as object, '__proto__')).toBe(true)
    expect(JSON.stringify(result)).toBe('{"__proto__":{"x":1}}')

  })

  it.each([NaN, Infinity, -Infinity])(
    'rejects non-finite payload number %s',
    value => {

      expect(() => cloneEventPayload({ value })).toThrow('finite')

    }
  )

  it('rejects unsupported values rather than silently serializing them', () => {

    for (const value of [undefined, 1n, Symbol('value'), () => 1]) {

      expect(() => cloneEventPayload({ value })).toThrow('JSON data')

    }

  })

  it('rejects class instances and special object types', () => {

    class TestClass { x = 1 }

    for (const value of [new Date(), new Map(), new Set(), new TestClass(), new Uint8Array(2)]) {

      expect(() => cloneEventPayload(value)).toThrow('plain data objects')

    }

  })

  it('rejects arrays with missing entries or extra properties', () => {

    expect(() => cloneEventPayload(new Array(2))).toThrow('dense')

    const extra = Object.assign([1], { extra: true })
    expect(() => cloneEventPayload(extra)).toThrow('dense')

    // Equal key count but one array element is missing.
    const disguised = Object.assign(new Array(1), { extra: 1 })
    expect(() => cloneEventPayload(disguised)).toThrow('data elements')

  })

  it('rejects array subclasses and accessor elements', () => {

    class SpecialArray extends Array<number> {}

    expect(() => cloneEventPayload(new SpecialArray(1, 2))).toThrow('plain arrays')

    const accessor = Object.defineProperty([1], '0', {
      enumerable: true,
      get() { throw new Error('Must not execute') }
    })

    expect(() => cloneEventPayload(accessor)).toThrow('data elements')

  })

  it('rejects symbol keys, non-enumerable properties and accessors', () => {

    expect(() => cloneEventPayload({ [Symbol('extra')]: 1 })).toThrow('string keys')

    const hidden = Object.defineProperty({}, 'hidden', { value: 1 })
    expect(() => cloneEventPayload(hidden)).toThrow('enumerable data properties')

    const getter = {
      get data() { throw new Error('Must not execute') }
    }

    expect(() => cloneEventPayload(getter)).toThrow('enumerable data properties')

  })

  it('rejects circular object and array references', () => {

    const circular: Record<string, unknown> = {}
    circular.self = circular

    const array: unknown[] = []
    array.push(array)

    expect(() => cloneEventPayload(circular)).toThrow('circular references')
    expect(() => cloneEventPayload(array)).toThrow('circular references')

  })

  it('allows shared non-circular values and creates independent copies', () => {

    const shared = { id: 'TRUCK-01' }
    const result = cloneEventPayload({ first: shared, second: shared }) as {
      first: EventPayload
      second: EventPayload
    }

    expect(result.first).toEqual(result.second)
    expect(result.first).not.toBe(result.second)

  })

  it('bounds nesting depth before unbounded recursion', () => {

    let valid: unknown = null

    for (let index = 0; index < MAX_EVENT_PAYLOAD_DEPTH; index++) {

      valid = [valid]

    }

    expect(() => cloneEventPayload(valid)).not.toThrow()
    expect(() => cloneEventPayload([valid])).toThrow('maximum nesting depth')

  })

})

describe('Deterministic event ordering', () => {

  it('orders by time before priority and sequence', () => {

    const early = event({ simulationTimeMs: 1, priority: 100, sequence: 100 })
    const late = event({ simulationTimeMs: 2, priority: -10, sequence: 1 })

    expect(compareSimulationEvents(early, late)).toBe(-1)
    expect(compareSimulationEvents(late, early)).toBe(1)

  })

  it('uses lower numerical priority before sequence for equal timestamps', () => {

    const highPriority = event({ priority: -1, sequence: 100 })
    const lowPriority = event({ priority: 10, sequence: 1 })

    expect(compareSimulationEvents(highPriority, lowPriority)).toBe(-1)
    expect(compareSimulationEvents(lowPriority, highPriority)).toBe(1)

  })

  it('uses sequence to resolve equal timestamps and priorities', () => {

    const first = event({ sequence: 1 })
    const second = event({ sequence: 2 })

    expect(compareSimulationEvents(first, second)).toBe(-1)
    expect(compareSimulationEvents(second, first)).toBe(1)

  })

  it('compares identical ordering keys as equal without using IDs or payloads', () => {

    expect(compareSimulationEvents(event(), event({ id: 'another', payload: null })))
      .toBe(0)

  })

  it('reproduces the four-event ordering example in ADR-005', () => {

    const events = [
      event({ id: 'D', simulationTimeMs: 2_000, priority: 1, sequence: 4 }),
      event({ id: 'C', simulationTimeMs: 1_000, priority: 5, sequence: 3 }),
      event({ id: 'B', simulationTimeMs: 1_000, priority: 1, sequence: 2 }),
      event({ id: 'A', simulationTimeMs: 1_000, priority: 1, sequence: 1 })
    ]

    expect(events.sort(compareSimulationEvents).map(item => item.id))
      .toEqual(['A', 'B', 'C', 'D'])

  })

  it('remains correct at signed priority and timestamp boundaries', () => {

    const earliest = event({
      simulationTimeMs: 0,
      priority: Number.MAX_SAFE_INTEGER,
      sequence: Number.MAX_SAFE_INTEGER
    })

    const latest = event({
      simulationTimeMs: Number.MAX_SAFE_INTEGER,
      priority: Number.MIN_SAFE_INTEGER,
      sequence: 0
    })

    expect(compareSimulationEvents(earliest, latest)).toBe(-1)

    expect(compareSimulationEvents(
      event({ priority: Number.MIN_SAFE_INTEGER }),
      event({ priority: Number.MAX_SAFE_INTEGER })
    )).toBe(-1)

  })

})

describe('EventCatalog', () => {

  it('contains immutable category lists without duplicate names', () => {

    const names = Object.values(EVENT_CATALOG).flat()

    expect(Object.isFrozen(EVENT_CATALOG)).toBe(true)
    expect(new Set(names).size).toBe(names.length)

    for (const category of Object.values(EVENT_CATALOG)) {

      expect(Object.isFrozen(category)).toBe(true)

    }

    expect(names.length).toBeGreaterThan(40)

  })

  it('recognizes typed event names and rejects unknown values', () => {

    const known: KnownSimulationEventType = 'VESSEL_ARRIVED'

    expect(isKnownSimulationEventType(known)).toBe(true)
    expect(isKnownSimulationEventType('CUSTOM')).toBe(false)
    expect(isKnownSimulationEventType('toString')).toBe(false)
    expect(isKnownSimulationEventType(null)).toBe(false)

  })

})
