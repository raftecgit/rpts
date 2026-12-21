import { describe, expect, it } from 'vitest'

import {
  SimulationClock,
  createSimulationConfig,
  type SimulationConfig
} from '../../../../engine/core'

import {
  DEFAULT_EVENT_SCHEDULER_CONFIG,
  EventScheduler,
  type EventSchedulerConfiguration
} from '../../../../engine/scheduler'

import type { ScheduledEventInput } from '../../../../engine/events'

const base = {
  type: 'JOB_CREATED',
  priority: 1,
  payload: { jobId: 'JOB-01' }
} as const

function input(timeMs: number, priority = 1): ScheduledEventInput {

  return { ...base, simulationTimeMs: timeMs, priority }

}

function setup(
  overrides: Partial<SimulationConfig> = {},
  schedulerConfig: Partial<EventSchedulerConfiguration> = {}
) {

  const config = createSimulationConfig({ durationMs: 1_000, ...overrides })
  const clock = new SimulationClock()
  clock.initialize(config.startTimeMs)

  const scheduler = new EventScheduler(clock, config, schedulerConfig)

  return { clock, scheduler, config }

}

describe('EventScheduler initialization', () => {

  it('starts with an empty scenario queue and immutable default configuration', () => {

    const { scheduler } = setup()

    expect(Object.isFrozen(DEFAULT_EVENT_SCHEDULER_CONFIG)).toBe(true)
    expect(scheduler.getState()).toEqual({
      currentTimeMs: 0,
      endTimeMs: 1_000,
      lastAssignedSequence: 0,
      pendingEvents: 0,
      lastDequeuedTimeMs: null,
      eventsAtLastTimestamp: 0,
      maxEventsPerTimestamp: 10_000
    })

  })

  it('requires an initialized clock and validated configuration', () => {

    const clock = new SimulationClock()
    const config = createSimulationConfig()

    expect(() => new EventScheduler(clock, config)).toThrow('initialized SimulationClock')

    clock.initialize()

    expect(() => new EventScheduler(clock, {
      ...config, durationMs: 0
    })).toThrow('durationMs')

  })

  it('requires a clock origin matching the scenario start', () => {

    const clock = new SimulationClock()
    clock.initialize(10)

    expect(() => new EventScheduler(clock, createSimulationConfig()))
      .toThrow('origin must match')

  })

  it('rejects a clock beyond the scenario horizon at construction', () => {

    const clock = new SimulationClock()
    clock.initialize()
    clock.advanceTo(1_001)

    expect(() => new EventScheduler(clock, createSimulationConfig({ durationMs: 1_000 })))
      .toThrow('beyond the configured simulation horizon')

  })

  it('supports nonzero origins and computes an inclusive absolute horizon', () => {

    const { scheduler } = setup({ startTimeMs: 2_000, durationMs: 500 })

    expect(scheduler.getState().currentTimeMs).toBe(2_000)
    expect(scheduler.getState().endTimeMs).toBe(2_500)
    expect(scheduler.schedule(input(2_500))).toBe('event-1')

  })

  it('supports custom safety limits', () => {

    const { scheduler } = setup({}, { maxEventsPerTimestamp: 3 })

    expect(scheduler.getState().maxEventsPerTimestamp).toBe(3)

  })

  it.each([0, -1, 1.5, Infinity, NaN, Number.MAX_SAFE_INTEGER + 1, '3', undefined])(
    'rejects invalid timestamp limit %s',
    value => {

      expect(() => setup({}, { maxEventsPerTimestamp: value } as EventSchedulerConfiguration))
        .toThrow('positive safe integer')

    }
  )

  it.each([null, [], 2, 'config', new Date()])(
    'rejects malformed scheduler configuration %s',
    value => {

      expect(() => setup({}, value as Partial<EventSchedulerConfiguration>))
        .toThrow('plain data object')

    }
  )

  it('rejects unknown options, symbols and accessors', () => {

    expect(() => setup({}, { maxEvents: 5 } as Partial<EventSchedulerConfiguration>))
      .toThrow('Unknown event scheduler configuration field')

    expect(() => setup({}, { [Symbol('unknown')]: 3 } as Partial<EventSchedulerConfiguration>))
      .toThrow('Unknown event scheduler configuration field')

    const accessor = {
      get maxEventsPerTimestamp(): number { throw new Error('Must not execute') }
    }

    expect(() => setup({}, accessor)).toThrow('enumerable data property')

    expect(() => setup({}, Object.defineProperty({}, 'maxEventsPerTimestamp', { value: 3 })))
      .toThrow('enumerable data property')

  })

  it('copies the limits and horizon rather than depending on mutable caller objects', () => {

    const config = { ...createSimulationConfig({ durationMs: 1_000 }) }
    const options = { maxEventsPerTimestamp: 2 }
    const clock = new SimulationClock()
    clock.initialize()
    const scheduler = new EventScheduler(clock, config, options)

    config.durationMs = 5_000
    options.maxEventsPerTimestamp = 100

    expect(scheduler.getState().endTimeMs).toBe(1_000)
    expect(scheduler.getState().maxEventsPerTimestamp).toBe(2)

  })

})

describe('EventScheduler scheduling and cancellation', () => {

  it('assigns deterministic IDs and increasing sequence numbers', () => {

    const { scheduler } = setup()

    expect(scheduler.schedule(input(300))).toBe('event-1')
    expect(scheduler.schedule(input(100))).toBe('event-2')

    expect(scheduler.getPendingEvents().map(item => [item.id, item.sequence]))
      .toEqual([['event-2', 2], ['event-1', 1]])

    expect(scheduler.getState().lastAssignedSequence).toBe(2)

  })

  it('schedules now or at the inclusive scenario end', () => {

    const { scheduler, clock } = setup()

    scheduler.schedule(input(0))
    scheduler.schedule(input(1_000))

    expect(clock.getTimeMs()).toBe(0)
    expect(scheduler.next()?.simulationTimeMs).toBe(0)
    expect(scheduler.next()?.simulationTimeMs).toBe(1_000)
    expect(clock.getTimeMs()).toBe(1_000)

  })

  it('rejects events before current time or beyond the horizon without consuming a sequence', () => {

    const { scheduler, clock } = setup({ startTimeMs: 100 })

    expect(() => scheduler.schedule(input(99))).toThrow('before current simulation time')
    expect(() => scheduler.schedule(input(1_101))).toThrow('beyond the simulation horizon')

    expect(scheduler.size()).toBe(0)
    expect(clock.getTimeMs()).toBe(100)
    expect(scheduler.schedule(input(100))).toBe('event-1')

  })

  it.each([-1, 0.1, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '100'])(
    'rejects invalid absolute timestamp %s',
    value => {

      const { scheduler } = setup()

      expect(() => scheduler.schedule(input(value as number))).toThrow('simulationTimeMs')
      expect(scheduler.getState().lastAssignedSequence).toBe(0)

    }
  )

  it('rejects caller-provided IDs, sequences and unknown fields', () => {

    const { scheduler } = setup()

    for (const field of ['id', 'sequence', 'timestamp']) {

      expect(() => scheduler.schedule({ ...input(10), [field]: 'unexpected' }))
        .toThrow(`unknown field: ${field}`)

    }

    expect(() => scheduler.schedule({
      ...input(10), [Symbol('unknown')]: 1
    })).toThrow('unknown field')

  })

  it.each([null, undefined, [], 'event', new Date()])(
    'rejects malformed scheduled input %s',
    value => {

      const { scheduler } = setup()
      expect(() => scheduler.schedule(value as unknown as ScheduledEventInput)).toThrow('plain data object')

    }
  )

  it('accepts a null-prototype plain record but not inherited fields', () => {

    const { scheduler } = setup()

    expect(scheduler.schedule(Object.assign(Object.create(null), input(1)))).toBe('event-1')
    expect(() => scheduler.schedule(Object.create(input(1)))).toThrow('plain data object')

  })

  it('rejects missing absolute or delayed required fields', () => {

    const { scheduler } = setup()

    for (const field of ['type', 'priority', 'simulationTimeMs', 'payload']) {

      const record: Record<string, unknown> = { ...input(10) }
      delete record[field]

      expect(() => scheduler.schedule(record as unknown as ScheduledEventInput))
        .toThrow(`missing required field: ${field}`)

    }

    expect(() => scheduler.scheduleAfter(1, { type: 'JOB_CREATED', priority: 1 } as never))
      .toThrow('missing required field: payload')

  })

  it('rejects accessor or non-enumerable fields without evaluating getters', () => {

    const { scheduler } = setup()
    const accessor = Object.defineProperty({ ...input(10) }, 'priority', {
      enumerable: true,
      get() { throw new Error('Must not execute') }
    })
    const hidden = Object.defineProperty({ ...input(10) }, 'payload', { enumerable: false })

    expect(() => scheduler.schedule(accessor)).toThrow('enumerable data property')
    expect(() => scheduler.schedule(hidden)).toThrow('enumerable data property')

  })

  it('rejects invalid event content atomically and does not reserve a sequence', () => {

    const { scheduler } = setup()

    expect(() => scheduler.schedule({ ...input(10), priority: 0.5 })).toThrow('priority')
    expect(() => scheduler.schedule({ ...input(10), type: '' })).toThrow('type')
    expect(() => scheduler.schedule({ ...input(10), payload: undefined })).toThrow('JSON data')

    expect(scheduler.size()).toBe(0)
    expect(scheduler.getState().lastAssignedSequence).toBe(0)

    expect(scheduler.schedule(input(1))).toBe('event-1')

  })

  it('rejects sequence overflow without changing the queue or counters', () => {

    const { scheduler } = setup()

    // Inject the otherwise impractical boundary to exercise safe-integer
    // exhaustion without scheduling quadrillions of events.
    Reflect.set(scheduler, 'lastAssignedSequence', Number.MAX_SAFE_INTEGER - 1)

    expect(scheduler.schedule(input(10))).toBe(`event-${Number.MAX_SAFE_INTEGER}`)

    const state = scheduler.getState()

    expect(() => scheduler.schedule(input(20))).toThrow('Event sequence exceeds')
    expect(scheduler.getState()).toEqual(state)
    expect(scheduler.peek()?.sequence).toBe(Number.MAX_SAFE_INTEGER)

  })

  it('supports zero-delay and positive-delay scheduling relative to the current clock', () => {

    const { scheduler, clock } = setup()

    scheduler.schedule(input(200))
    scheduler.next()

    expect(scheduler.scheduleAfter(0, base)).toBe('event-2')
    expect(scheduler.scheduleAfter(50, base)).toBe('event-3')

    expect(scheduler.getPendingEvents().map(event => event.simulationTimeMs)).toEqual([200, 250])
    expect(clock.getTimeMs()).toBe(200)

    scheduler.next()
    scheduler.next()

    expect(clock.getTimeMs()).toBe(250)

  })

  it.each([-1, 0.1, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '10'])(
    'rejects invalid delay %s',
    value => {

      const { scheduler } = setup()

      expect(() => scheduler.scheduleAfter(value as number, base)).toThrow('delayMs')
      expect(scheduler.size()).toBe(0)

    }
  )

  it('rejects a delayed input containing an absolute timestamp', () => {

    const { scheduler } = setup()

    expect(() => scheduler.scheduleAfter(50, input(500)))
      .toThrow('unknown field: simulationTimeMs')

  })

  it('rejects delays beyond the scenario horizon', () => {

    const { scheduler } = setup()

    scheduler.schedule(input(900))
    scheduler.next()

    expect(() => scheduler.scheduleAfter(101, base)).toThrow('beyond the simulation horizon')
    expect(scheduler.scheduleAfter(100, base)).toBe('event-2')

  })

  it('accepts a maximum-safe-integer horizon but rejects delayed arithmetic overflow', () => {

    const { scheduler, clock } = setup({
      startTimeMs: Number.MAX_SAFE_INTEGER - 2,
      durationMs: 2
    })

    expect(() => scheduler.scheduleAfter(3, base)).toThrow('MAX_SAFE_INTEGER')
    expect(scheduler.scheduleAfter(2, base)).toBe('event-1')
    expect(scheduler.next()?.simulationTimeMs).toBe(Number.MAX_SAFE_INTEGER)
    expect(clock.getTimeMs()).toBe(Number.MAX_SAFE_INTEGER)

  })

  it('preserves source and correlation IDs and detaches caller payloads', () => {

    const { scheduler } = setup()
    const payload = { position: { x: 10 } }

    scheduler.schedule({ ...input(10), payload, sourceId: 'RTG-01', correlationId: 'JOB-10' })
    payload.position.x = 999

    expect(scheduler.peek()).toMatchObject({
      sourceId: 'RTG-01', correlationId: 'JOB-10', payload: { position: { x: 10 } }
    })
    expect(Object.isFrozen(scheduler.peek())).toBe(true)

  })

  it('cancels pending events without advancing the clock or reusing sequence numbers', () => {

    const { scheduler, clock } = setup()

    const first = scheduler.schedule(input(10))
    const second = scheduler.schedule(input(20))

    expect(scheduler.has(first)).toBe(true)
    expect(scheduler.cancel(first)).toBe(true)
    expect(scheduler.cancel(first)).toBe(false)
    expect(scheduler.cancel('unknown')).toBe(false)

    expect(clock.getTimeMs()).toBe(0)
    expect(scheduler.has(first)).toBe(false)
    expect(scheduler.peek()?.id).toBe(second)

    expect(scheduler.schedule(input(30))).toBe('event-3')
    expect(scheduler.next()?.id).toBe(second)
    expect(scheduler.cancel(second)).toBe(false)

  })

  it('clears pending events but preserves the sequence and clock', () => {

    const { scheduler, clock } = setup()

    scheduler.schedule(input(10))
    scheduler.next()
    scheduler.schedule(input(20))

    scheduler.clear()

    expect(scheduler.size()).toBe(0)
    expect(scheduler.peek()).toBeUndefined()
    expect(clock.getTimeMs()).toBe(10)
    expect(scheduler.schedule(input(15))).toBe('event-3')

  })

})

describe('EventScheduler dequeue and reset', () => {

  it('returns undefined on empty next and peek without advancing to the horizon', () => {

    const { scheduler, clock } = setup()

    expect(scheduler.peek()).toBeUndefined()
    expect(scheduler.next()).toBeUndefined()
    expect(scheduler.size()).toBe(0)

    expect(clock.getTimeMs()).toBe(0)

  })

  it('advances only when retrieving events, in time, priority and sequence order', () => {

    const { clock, scheduler } = setup()

    scheduler.schedule(input(200, -1))
    scheduler.schedule(input(100, 5))
    scheduler.schedule(input(100, 1))
    scheduler.schedule(input(100, 1))

    expect(clock.getTimeMs()).toBe(0)
    expect(scheduler.peek()?.id).toBe('event-3')
    expect(clock.getTimeMs()).toBe(0)

    const trace: [string | undefined, number][] = []

    while (scheduler.size() > 0) {

      const event = scheduler.next()
      trace.push([event?.id, clock.getTimeMs()])

    }

    expect(trace).toEqual([
      ['event-3', 100], ['event-4', 100], ['event-2', 100], ['event-1', 200]
    ])
    expect(scheduler.getState().eventsAtLastTimestamp).toBe(1)

  })

  it('allows a new same-timestamp higher-priority event without retroactively changing the trace', () => {

    const { scheduler, clock } = setup()

    scheduler.schedule(input(100, 1))
    scheduler.schedule(input(100, 5))

    const first = scheduler.next()
    scheduler.schedule(input(100, -10))

    expect([first?.id, scheduler.next()?.id, scheduler.next()?.id])
      .toEqual(['event-1', 'event-3', 'event-2'])

    expect(clock.getTimeMs()).toBe(100)

  })

  it('enforces the same-timestamp limit before consuming the excessive event', () => {

    const { scheduler, clock } = setup({}, { maxEventsPerTimestamp: 2 })

    scheduler.schedule(input(100))
    scheduler.schedule(input(100))
    scheduler.schedule(input(100))
    scheduler.schedule(input(200))

    scheduler.next()
    scheduler.next()

    const state = scheduler.getState()

    expect(() => scheduler.next()).toThrow('Event limit of 2 reached at simulation time 100 ms')
    expect(scheduler.peek()?.id).toBe('event-3')
    expect(scheduler.getState()).toEqual(state)
    expect(clock.getTimeMs()).toBe(100)

    expect(scheduler.cancel('event-3')).toBe(true)
    expect(scheduler.next()?.id).toBe('event-4')
    expect(scheduler.getState().eventsAtLastTimestamp).toBe(1)
    expect(clock.getTimeMs()).toBe(200)

  })

  it('counts same-timestamp events even when generated one at a time', () => {

    const { scheduler } = setup({}, { maxEventsPerTimestamp: 3 })

    for (let i = 0; i < 3; i++) {

      scheduler.scheduleAfter(0, base)
      expect(scheduler.next()).toBeDefined()

    }

    scheduler.scheduleAfter(0, base)

    expect(() => scheduler.next()).toThrow('Event limit of 3')
    expect(scheduler.size()).toBe(1)

  })

  it('does not allow clear to bypass the same-timestamp guard', () => {

    const { scheduler } = setup({}, { maxEventsPerTimestamp: 1 })

    scheduler.schedule(input(10))
    scheduler.next()
    scheduler.clear()
    scheduler.schedule(input(10))

    expect(() => scheduler.next()).toThrow('Event limit of 1')

  })

  it('reset clears pending work, timestamps and sequence at the original origin', () => {

    const { scheduler, clock } = setup({ startTimeMs: 50 }, { maxEventsPerTimestamp: 1 })

    scheduler.schedule(input(60))
    scheduler.next()
    scheduler.schedule(input(60))
    expect(() => scheduler.next()).toThrow('Event limit of 1')

    scheduler.reset()

    expect(clock.getTimeMs()).toBe(50)
    expect(scheduler.getState()).toEqual({
      currentTimeMs: 50,
      endTimeMs: 1_050,
      pendingEvents: 0,
      lastAssignedSequence: 0,
      lastDequeuedTimeMs: null,
      eventsAtLastTimestamp: 0,
      maxEventsPerTimestamp: 1
    })

    expect(scheduler.schedule(input(60))).toBe('event-1')
    expect(scheduler.next()?.sequence).toBe(1)

  })

  it('detects externally advanced clocks that make pending events stale', () => {

    const { scheduler, clock } = setup()

    scheduler.schedule(input(100))
    clock.advanceTo(200)

    expect(() => scheduler.next()).toThrow('Pending event is before current simulation time')
    expect(scheduler.size()).toBe(1)
    expect(scheduler.peek()?.id).toBe('event-1')
    expect(clock.getTimeMs()).toBe(200)

  })

  it('detects a backward clock reset outside the coordinated scheduler reset', () => {

    const { scheduler, clock } = setup()

    scheduler.schedule(input(100))
    scheduler.next()
    clock.reset()

    expect(() => scheduler.schedule(input(10))).toThrow('moved backward outside scheduler reset')
    expect(() => scheduler.getState()).toThrow('moved backward outside scheduler reset')

    scheduler.reset()
    expect(scheduler.schedule(input(10))).toBe('event-1')

  })

  it('rejects scheduling after an external clock advances beyond the horizon', () => {

    const { scheduler, clock } = setup()

    clock.advanceTo(1_001)

    expect(() => scheduler.schedule(input(1_001))).toThrow('beyond the configured simulation horizon')

  })

  it('provides immutable detached state and pending observations', () => {

    const { scheduler } = setup()
    scheduler.schedule(input(100))

    const state = scheduler.getState()
    const pending = scheduler.getPendingEvents()
    expect(Object.isFrozen(state)).toBe(true)
    expect(Object.isFrozen(pending)).toBe(true)

    scheduler.next()
    scheduler.schedule(input(200))

    expect(state.currentTimeMs).toBe(0)
    expect(pending[0]?.id).toBe('event-1')
    expect(scheduler.getPendingEvents()[0]?.id).toBe('event-2')

  })

  it('keeps separate scenarios and their sequence counters isolated', () => {

    const first = setup()
    const second = setup()

    expect(first.scheduler.schedule(input(500))).toBe('event-1')
    expect(second.scheduler.schedule(input(100))).toBe('event-1')

    first.scheduler.next()

    expect(first.clock.getTimeMs()).toBe(500)
    expect(second.clock.getTimeMs()).toBe(0)
    expect(second.scheduler.size()).toBe(1)

  })

})
