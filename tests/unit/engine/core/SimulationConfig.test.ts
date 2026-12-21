import { describe, it, expect } from 'vitest'

import {
  DEFAULT_SIMULATION_CONFIG,
  SIMULATION_CONFIG_SCHEMA_VERSION,
  SIMULATION_CONFIG_LIMITS,
  SimulationClock,
  createSimulationConfig,
  validateSimulationConfig,
  getSimulationEndTimeMs
} from '../../../../engine/core'

import type {
  SimulationConfig,
  SimulationExecutionMode
} from '../../../../engine/core'

describe('SimulationConfig', () => {

  it('creates the documented development defaults', () => {

    const config = createSimulationConfig()

    expect(config).toEqual({
      scenarioId: 'terminal-demo',
      schemaVersion: '1.0',
      randomSeed: 12345,
      startTimeMs: 0,
      durationMs: 3_600_000,
      warmupDurationMs: 0,
      executionMode: 'INTERACTIVE',
      speedMultiplier: 1,
      collectMetrics: true,
      recordEventHistory: false
    })

    expect(config.schemaVersion).toBe(SIMULATION_CONFIG_SCHEMA_VERSION)

  })

  it('keeps defaults and each created configuration immutable and independent', () => {

    const first = createSimulationConfig({ durationMs: 10_000 })
    const second = createSimulationConfig({ scenarioId: 'alternative' })

    expect(Object.isFrozen(DEFAULT_SIMULATION_CONFIG)).toBe(true)
    expect(Object.isFrozen(SIMULATION_CONFIG_LIMITS)).toBe(true)
    expect(Object.isFrozen(first)).toBe(true)
    expect(first).not.toBe(DEFAULT_SIMULATION_CONFIG)
    expect(first).not.toBe(second)
    expect(first.scenarioId).toBe('terminal-demo')
    expect(second.durationMs).toBe(3_600_000)

  })

  it('returns an immutable copy rather than retaining the caller object', () => {

    const input = { ...DEFAULT_SIMULATION_CONFIG, randomSeed: 7 }
    const validated = validateSimulationConfig(input)

    input.randomSeed = 10

    expect(validated.randomSeed).toBe(7)
    expect(Object.isFrozen(validated)).toBe(true)
    expect(validated).not.toBe(input)

  })

  it('applies all supported overrides without changing defaults', () => {

    const config = createSimulationConfig({
      scenarioId: 'yard-02',
      randomSeed: 42,
      startTimeMs: 900,
      durationMs: 2_000,
      warmupDurationMs: 500,
      executionMode: 'HEADLESS',
      speedMultiplier: 20,
      collectMetrics: false,
      recordEventHistory: true
    })

    expect(config).toMatchObject({
      scenarioId: 'yard-02',
      randomSeed: 42,
      startTimeMs: 900,
      durationMs: 2_000,
      warmupDurationMs: 500,
      executionMode: 'HEADLESS',
      speedMultiplier: 20,
      collectMetrics: false,
      recordEventHistory: true
    })

    expect(DEFAULT_SIMULATION_CONFIG.randomSeed).toBe(12345)
    expect(getSimulationEndTimeMs(config)).toBe(2_900)

  })

  it('validates JSON configuration round trips', () => {

    const source = createSimulationConfig({ scenarioId: 'json-scenario' })
    const decoded: unknown = JSON.parse(JSON.stringify(source))

    expect(validateSimulationConfig(decoded)).toEqual(source)

  })

  it('accepts a plain data object with a null prototype', () => {

    const input = Object.assign(Object.create(null), DEFAULT_SIMULATION_CONFIG)

    expect(validateSimulationConfig(input)).toEqual(DEFAULT_SIMULATION_CONFIG)

  })

  it.each([null, [], 5, 'config', true, undefined, new Date()])(
    'rejects malformed full configuration %s',
    value => {
      expect(() => validateSimulationConfig(value)).toThrow('plain configuration object')
    }
  )

  it('rejects malformed runtime overrides', () => {

    const values = [null, [], 123, 'invalid', new Date()]

    for (const value of values) {
      expect(() => createSimulationConfig(value as Partial<SimulationConfig>))
        .toThrow('plain configuration object')
    }

  })

  it('rejects every missing required field in a complete configuration', () => {

    for (const field of Object.keys(DEFAULT_SIMULATION_CONFIG)) {

      const input: Record<string, unknown> = { ...DEFAULT_SIMULATION_CONFIG }
      delete input[field]

      expect(() => validateSimulationConfig(input))
        .toThrow(`missing required field: ${field}`)

    }

  })

  it('rejects unknown fields in complete configurations and overrides', () => {

    const unknown = { speedMultipler: 5 }

    expect(() => validateSimulationConfig({ ...DEFAULT_SIMULATION_CONFIG, ...unknown }))
      .toThrow('unknown field: speedMultipler')

    expect(() => createSimulationConfig(unknown as Partial<SimulationConfig>))
      .toThrow('unknown field: speedMultipler')

  })

  it('rejects prototype keys, symbol keys and inherited fields', () => {

    const prototypeKey = JSON.parse('{"__proto__":{"polluted":true}}')
    expect(() => createSimulationConfig(prototypeKey))
      .toThrow('unknown field: __proto__')

    expect(() => createSimulationConfig({ [Symbol('extra')]: 1 } as Partial<SimulationConfig>))
      .toThrow('unknown field')

    const inherited = Object.create(DEFAULT_SIMULATION_CONFIG)
    expect(() => validateSimulationConfig(inherited))
      .toThrow('plain configuration object')

  })

  it('rejects accessor and non-enumerable fields without executing getters', () => {

    const accessor = {
      get speedMultiplier(): number {
        throw new Error('Getter must not execute')
      }
    }

    expect(() => createSimulationConfig(accessor))
      .toThrow('enumerable data property')

    const nonEnumerable = Object.defineProperty({}, 'durationMs', {
      value: 1_000,
      enumerable: false
    })

    expect(() => createSimulationConfig(nonEnumerable))
      .toThrow('enumerable data property')

  })

  it('rejects explicit undefined overrides rather than silently using defaults', () => {

    expect(() => createSimulationConfig({ speedMultiplier: undefined } as Partial<SimulationConfig>))
      .toThrow('speedMultiplier')

  })

  it.each(['', '   ', ' padded', 'padded ', 123, null])(
    'rejects invalid scenarioId %s',
    value => {

      expect(() => validateSimulationConfig({
        ...DEFAULT_SIMULATION_CONFIG, scenarioId: value
      })).toThrow('scenarioId')

    }
  )

  it.each(['0.9', '2.0', '1', '', 1, null])(
    'rejects unsupported schemaVersion %s',
    value => {

      expect(() => validateSimulationConfig({
        ...DEFAULT_SIMULATION_CONFIG, schemaVersion: value
      })).toThrow('Unsupported schemaVersion')

    }
  )

  it.each([-1, 0.1, Infinity, NaN, 0x1_0000_0000, '12345', null])(
    'rejects invalid randomSeed %s',
    value => {

      expect(() => validateSimulationConfig({
        ...DEFAULT_SIMULATION_CONFIG, randomSeed: value
      })).toThrow('unsigned 32-bit integer')

    }
  )

  it.each([0, 1, 0xffff_ffff])(
    'accepts unsigned 32-bit seed %s',
    randomSeed => {

      expect(createSimulationConfig({ randomSeed }).randomSeed).toBe(randomSeed)

    }
  )

  it.each(['startTimeMs', 'durationMs', 'warmupDurationMs'] as const)(
    'rejects invalid values in time field %s',
    field => {

      for (const value of [-1, 0.5, NaN, Infinity, '100', Number.MAX_SAFE_INTEGER + 1]) {

        expect(() => validateSimulationConfig({
          ...DEFAULT_SIMULATION_CONFIG, [field]: value
        })).toThrow(field)

      }

    }
  )

  it('rejects a zero-length scenario', () => {

    expect(() => createSimulationConfig({ durationMs: 0 }))
      .toThrow('greater than zero')

  })

  it('rejects warm-up periods that consume or exceed the scenario horizon', () => {

    expect(() => createSimulationConfig({ durationMs: 1_000, warmupDurationMs: 1_000 }))
      .toThrow('warmupDurationMs')

    expect(() => createSimulationConfig({ durationMs: 1_000, warmupDurationMs: 1_001 }))
      .toThrow('warmupDurationMs')

  })

  it('accepts a warm-up strictly shorter than the scenario duration', () => {

    expect(createSimulationConfig({
      durationMs: 1_000, warmupDurationMs: 999
    }).warmupDurationMs).toBe(999)

  })

  it('normalizes negative zero on nonnegative integer fields', () => {

    const config = createSimulationConfig({
      randomSeed: -0, startTimeMs: -0, warmupDurationMs: -0
    })

    expect(Object.is(config.randomSeed, -0)).toBe(false)
    expect(Object.is(config.startTimeMs, -0)).toBe(false)
    expect(Object.is(config.warmupDurationMs, -0)).toBe(false)

  })

  it('accepts the maximum safe integer scenario horizon', () => {

    const config = createSimulationConfig({
      startTimeMs: Number.MAX_SAFE_INTEGER - 2,
      durationMs: 2
    })

    expect(getSimulationEndTimeMs(config)).toBe(Number.MAX_SAFE_INTEGER)

  })

  it('rejects horizon arithmetic overflow before adding the timestamps', () => {

    expect(() => createSimulationConfig({
      startTimeMs: Number.MAX_SAFE_INTEGER - 1,
      durationMs: 2
    })).toThrow('MAX_SAFE_INTEGER')

  })

  it.each([
    ['INTERACTIVE', 1],
    ['REAL_TIME', 1],
    ['ACCELERATED', 2],
    ['SLOW_MOTION', 0.5],
    ['STEP', 1],
    ['HEADLESS', 100],
    ['BATCH', 1],
    ['REPLAY', 1]
  ] as const)(
    'accepts execution mode %s at multiplier %s',
    (executionMode, speedMultiplier) => {

      expect(createSimulationConfig({
        executionMode, speedMultiplier
      }).executionMode).toBe(executionMode)

    }
  )

  it.each(['REALTIME', 'MAXIMUM', 'running', '__proto__', 1, null])(
    'rejects unsupported execution mode %s',
    executionMode => {

      expect(() => validateSimulationConfig({
        ...DEFAULT_SIMULATION_CONFIG, executionMode
      })).toThrow('executionMode')

    }
  )

  it.each([0, -1, 0.249, 100.01, Infinity, -Infinity, NaN, '5', null])(
    'rejects invalid speed multiplier %s',
    speedMultiplier => {

      expect(() => validateSimulationConfig({
        ...DEFAULT_SIMULATION_CONFIG, speedMultiplier
      })).toThrow('speedMultiplier')

    }
  )

  it.each([0.25, 0.5, 1, 2, 5, 10, 20, 25, 50, 100])(
    'accepts interactive multiplier %s within policy limits',
    speedMultiplier => {

      expect(createSimulationConfig({ speedMultiplier }).speedMultiplier).toBe(speedMultiplier)

    }
  )

  it.each([
    ['REAL_TIME', 2],
    ['ACCELERATED', 1],
    ['ACCELERATED', 0.5],
    ['SLOW_MOTION', 1],
    ['SLOW_MOTION', 2]
  ] as const)(
    'rejects incompatible execution mode %s with speed %s',
    (executionMode, speedMultiplier) => {

      expect(() => createSimulationConfig({
        executionMode, speedMultiplier
      })).toThrow('incompatible with executionMode')

    }
  )

  it.each(['collectMetrics', 'recordEventHistory'] as const)(
    'requires a real boolean for %s',
    field => {

      for (const value of [0, 1, 'true', null, undefined]) {

        expect(() => validateSimulationConfig({
          ...DEFAULT_SIMULATION_CONFIG, [field]: value
        })).toThrow(field)

      }

    }
  )

  it('computes identical logical time and horizon at different execution speeds', () => {

    const modes: [SimulationExecutionMode, number][] = [
      ['SLOW_MOTION', 0.25],
      ['REAL_TIME', 1],
      ['ACCELERATED', 100],
      ['HEADLESS', 1]
    ]

    const outcomes = modes.map(([executionMode, speedMultiplier]) => {

      const config = createSimulationConfig({
        startTimeMs: 1_000,
        durationMs: 6_000,
        executionMode,
        speedMultiplier
      })

      const clock = new SimulationClock()
      clock.initialize(config.startTimeMs)
      clock.advanceTo(getSimulationEndTimeMs(config))

      return clock.getState()

    })

    expect(outcomes).toEqual(Array(4).fill({
      startTimeMs: 1_000,
      currentTimeMs: 7_000,
      elapsedTimeMs: 6_000
    }))

  })

})
