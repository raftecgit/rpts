import {
  describe,
  it,
  expect,
  vi
} from 'vitest'

import {
  SimulationClock,
  assertSimulationTimeMs,
  isSimulationTimeMs
} from '../../../../engine/core'

import type {
  SimulationConfig,
  SimulationExecutionMode,
  SimulationState,
  SimulationTimeMs
} from '../../../../engine/core'

const invalidValues: unknown[] = [
  -1,
  0.5,
  NaN,
  Infinity,
  -Infinity,
  Number.MAX_SAFE_INTEGER + 1,
  '1000',
  null,
  true,
  {},
  []
]

function initializedClock(startTimeMs: SimulationTimeMs = 0): SimulationClock {

  const clock = new SimulationClock()
  clock.initialize(startTimeMs)
  return clock

}

describe('SimulationClock', () => {

  it('requires explicit initialization', () => {

    const clock = new SimulationClock()

    expect(clock.isInitialized()).toBe(false)
    expect(() => clock.getTimeMs()).toThrow('not initialized')
    expect(() => clock.getStartTimeMs()).toThrow('not initialized')
    expect(() => clock.getElapsedTimeMs()).toThrow('not initialized')
    expect(() => clock.getState()).toThrow('not initialized')
    expect(() => clock.advanceTo(1)).toThrow('not initialized')
    expect(() => clock.advanceBy(1)).toThrow('not initialized')
    expect(() => clock.reset()).toThrow('not initialized')

  })

  it('initializes at zero milliseconds by default', () => {

    const clock = initializedClock()

    expect(clock.isInitialized()).toBe(true)
    expect(clock.getState()).toEqual({
      startTimeMs: 0,
      currentTimeMs: 0,
      elapsedTimeMs: 0
    })

  })

  it('supports a nonzero scenario origin', () => {

    const clock = initializedClock(5_000)

    expect(clock.getStartTimeMs()).toBe(5_000)
    expect(clock.getTimeMs()).toBe(5_000)
    expect(clock.getElapsedTimeMs()).toBe(0)

  })

  it('rejects repeated initialization without changing the clock', () => {

    const clock = initializedClock(100)
    clock.advanceTo(200)

    expect(() => clock.initialize(300)).toThrow('already initialized')
    expect(clock.getState()).toEqual({
      startTimeMs: 100,
      currentTimeMs: 200,
      elapsedTimeMs: 100
    })

  })

  it.each(invalidValues.map(value => ({ value })))(
    'rejects invalid initialization: $value',
    ({ value }) => {

      const clock = new SimulationClock()

      expect(() => clock.initialize(value as number)).toThrow(RangeError)
      expect(clock.isInitialized()).toBe(false)

      // A rejected initialization must not corrupt the clock.
      clock.initialize()
      expect(clock.getTimeMs()).toBe(0)

    }
  )

  it('advances to an absolute simulation timestamp', () => {

    const clock = initializedClock(10)
    expect(clock.advanceTo(500)).toBe(500)
    expect(clock.getTimeMs()).toBe(500)
    expect(clock.getElapsedTimeMs()).toBe(490)

  })

  it('advances by an explicit logical interval', () => {

    const clock = initializedClock(200)
    expect(clock.advanceBy(800)).toBe(1_000)
    expect(clock.advanceBy(1_500)).toBe(2_500)
    expect(clock.getElapsedTimeMs()).toBe(2_300)

  })

  it('allows events that share the same simulation timestamp', () => {

    const clock = initializedClock(200)

    expect(clock.advanceTo(200)).toBe(200)
    expect(clock.advanceBy(0)).toBe(200)
    expect(clock.getElapsedTimeMs()).toBe(0)

  })

  it('rejects backward time and leaves the state unchanged', () => {

    const clock = initializedClock(100)
    clock.advanceTo(500)

    const previous = clock.getState()

    expect(() => clock.advanceTo(499)).toThrow('cannot move backward')
    expect(() => clock.advanceTo(0)).toThrow('cannot move backward')
    expect(clock.getState()).toEqual(previous)

  })

  it.each(invalidValues.map(value => ({ value })))(
    'rejects invalid absolute timestamps and deltas: $value',
    ({ value }) => {

      const clock = initializedClock(100)
      const previous = clock.getState()

      expect(() => clock.advanceTo(value as number)).toThrow(RangeError)
      expect(() => clock.advanceBy(value as number)).toThrow(RangeError)
      expect(clock.getState()).toEqual(previous)

    }
  )

  it('normalizes negative zero for canonical state', () => {

    const clock = initializedClock(-0)

    expect(clock.getStartTimeMs()).toBe(0)
    expect(clock.advanceTo(-0)).toBe(0)
    expect(clock.advanceBy(-0)).toBe(0)
    expect(Object.is(clock.getTimeMs(), -0)).toBe(false)

  })

  it('permits the maximum safe integer timestamp', () => {

    const clock = initializedClock(Number.MAX_SAFE_INTEGER - 1)

    expect(clock.advanceBy(1)).toBe(Number.MAX_SAFE_INTEGER)
    expect(clock.getElapsedTimeMs()).toBe(1)
    expect(clock.advanceTo(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER)

  })

  it('rejects arithmetic overflow before changing state', () => {

    const clock = initializedClock(Number.MAX_SAFE_INTEGER - 1)
    const previous = clock.getState()

    expect(() => clock.advanceBy(2)).toThrow('MAX_SAFE_INTEGER')
    expect(clock.getState()).toEqual(previous)

  })

  it('resets to the original scenario start time', () => {

    const clock = initializedClock(1_000)
    clock.advanceTo(9_000)

    expect(clock.reset()).toBe(1_000)
    expect(clock.getElapsedTimeMs()).toBe(0)
    expect(clock.isInitialized()).toBe(true)

    expect(clock.reset()).toBe(1_000)
    expect(clock.advanceBy(500)).toBe(1_500)

  })

  it('exposes immutable detached state observations', () => {

    const clock = initializedClock(50)
    const state = clock.getState()

    expect(Object.isFrozen(state)).toBe(true)

    clock.advanceBy(20)

    expect(state.currentTimeMs).toBe(50)
    expect(clock.getState().currentTimeMs).toBe(70)
    expect(clock.getState()).not.toBe(state)

  })

  it('keeps independent scenarios isolated', () => {

    const first = initializedClock(100)
    const second = initializedClock(1_000)

    first.advanceTo(200)
    expect(second.getTimeMs()).toBe(1_000)

    second.advanceBy(500)
    first.reset()

    expect(first.getTimeMs()).toBe(100)
    expect(second.getTimeMs()).toBe(1_500)

  })

  it('produces identical states for identical ordered timestamps', () => {

    const timestamps = [100, 100, 250, 1_500, 3_600_000]
    const first = initializedClock()
    const second = initializedClock()

    const firstTrace = timestamps.map(time => {
      first.advanceTo(time)
      return first.getState()
    })

    const secondTrace = timestamps.map(time => {
      second.advanceTo(time)
      return second.getState()
    })

    expect(secondTrace).toEqual(firstTrace)

  })

  it('is independent of system clock adjustments', () => {

    vi.useFakeTimers()

    try {

      const clock = initializedClock(1_000)

      vi.setSystemTime(new Date('2030-01-01T00:00:00Z'))
      expect(clock.getTimeMs()).toBe(1_000)
      vi.advanceTimersByTime(60_000)
      expect(clock.getTimeMs()).toBe(1_000)

      vi.setSystemTime(new Date('2020-01-01T00:00:00Z'))
      expect(clock.advanceBy(500)).toBe(1_500)
      expect(clock.getElapsedTimeMs()).toBe(500)

    } finally {

      vi.useRealTimers()

    }

  })

})

describe('Simulation core time contracts', () => {

  it.each([0, 1, 1_000, Number.MAX_SAFE_INTEGER])(
    'accepts valid simulation milliseconds: %s',
    value => {

      expect(isSimulationTimeMs(value)).toBe(true)
      expect(() => assertSimulationTimeMs(value)).not.toThrow()

    }
  )

  it('rejects invalid time values without coercion', () => {

    for (const value of [...invalidValues, undefined, 1n]) {

      expect(isSimulationTimeMs(value)).toBe(false)
      expect(() => assertSimulationTimeMs(value)).toThrow(RangeError)

    }

  })

  it('provides a useful validation error with a field label', () => {

    expect(() => assertSimulationTimeMs(-1, 'Event timestamp')).toThrow(
      'Event timestamp must be a non-negative safe integer in milliseconds.'
    )

  })

  it('exposes the documented configuration and lifecycle type contracts', () => {

    const state: SimulationState = 'READY'
    const executionMode: SimulationExecutionMode = 'HEADLESS'

    const config: SimulationConfig = {
      scenarioId: 'terminal-demo',
      schemaVersion: '1.0',
      randomSeed: 123,
      startTimeMs: 0,
      durationMs: 3_600_000,
      warmupDurationMs: 0,
      executionMode,
      speedMultiplier: 1,
      collectMetrics: true,
      recordEventHistory: false
    }

    const clock = initializedClock(config.startTimeMs)

    expect(state).toBe('READY')
    expect(clock.getTimeMs()).toBe(config.startTimeMs)
    expect(config.executionMode).toBe('HEADLESS')

  })

})
