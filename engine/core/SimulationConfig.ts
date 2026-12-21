import {
  assertSimulationTimeMs,
  type SimulationExecutionMode,
  type SimulationTimeMs
} from './SimulationTypes'

import {
  DEFAULT_SIMULATION_CONFIG,
  SIMULATION_CONFIG_SCHEMA_VERSION
} from '../../config/simulation/default-simulation'

export {
  DEFAULT_SIMULATION_CONFIG,
  SIMULATION_CONFIG_SCHEMA_VERSION
}

/** Configuration contract from Simulation Engine, section 12. */
export interface SimulationConfig {

  readonly scenarioId: string
  readonly schemaVersion: string
  readonly randomSeed: number
  readonly startTimeMs: SimulationTimeMs
  readonly durationMs: SimulationTimeMs
  readonly warmupDurationMs: SimulationTimeMs
  readonly executionMode: SimulationExecutionMode
  readonly speedMultiplier: number
  readonly collectMetrics: boolean
  readonly recordEventHistory: boolean

}

/**
 * Explicit configuration policies for this foundation version.
 * The speed bounds are requested pacing settings, not measured throughput.
 */
export const SIMULATION_CONFIG_LIMITS = Object.freeze({

  MIN_RANDOM_SEED: 0,
  MAX_RANDOM_SEED: 0xffff_ffff,
  MIN_SPEED_MULTIPLIER: 0.25,
  MAX_SPEED_MULTIPLIER: 100

})

const EXECUTION_MODES: Readonly<Record<SimulationExecutionMode, true>> =
  Object.freeze({

    INTERACTIVE: true,
    REAL_TIME: true,
    ACCELERATED: true,
    SLOW_MOTION: true,
    STEP: true,
    HEADLESS: true,
    BATCH: true,
    REPLAY: true

  })

const CONFIG_KEYS = Object.freeze(Object.keys(DEFAULT_SIMULATION_CONFIG))
const ALLOWED_KEYS = new Set(CONFIG_KEYS)

function isExecutionMode(value: unknown): value is SimulationExecutionMode {

  return typeof value === 'string' &&
    Object.hasOwn(EXECUTION_MODES, value)

}

/** Accept plain data records and reject misspelled or unsupported fields. */
function readConfigRecord(
  value: unknown,
  label: string
): Record<string, unknown> {

  if (typeof value !== 'object' || value === null || Array.isArray(value)) {

    throw new TypeError(`${label} must be a plain configuration object.`)

  }

  const prototype = Object.getPrototypeOf(value)

  if (prototype !== Object.prototype && prototype !== null) {

    throw new TypeError(`${label} must be a plain configuration object.`)

  }

  const record = value as Record<string, unknown>

  for (const key of Reflect.ownKeys(record)) {

    if (typeof key !== 'string' || !ALLOWED_KEYS.has(key)) {

      throw new TypeError(`${label} contains unknown field: ${String(key)}.`)

    }

    const descriptor = Object.getOwnPropertyDescriptor(record, key)

    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) {

      throw new TypeError(`${label} field ${key} must be an enumerable data property.`)

    }

  }

  // Copy only own fields to prevent inherited values from being considered.
  return { ...record }

}

function canonicalTime(value: SimulationTimeMs): SimulationTimeMs {

  return value === 0 ? 0 : value

}

/**
 * Validate an entire configuration at the engine boundary.
 *
 * Missing, unknown, malformed or inconsistent fields throw before
 * scenario initialization. Return an independent immutable configuration.
 */
export function validateSimulationConfig(input: unknown): Readonly<SimulationConfig> {

  const record = readConfigRecord(input, 'Simulation configuration')

  for (const key of CONFIG_KEYS) {

    if (!Object.hasOwn(record, key)) {

      throw new TypeError(`Simulation configuration missing required field: ${key}.`)

    }

  }

  const {
    scenarioId,
    schemaVersion,
    randomSeed,
    startTimeMs,
    durationMs,
    warmupDurationMs,
    executionMode,
    speedMultiplier,
    collectMetrics,
    recordEventHistory
  } = record

  if (
    typeof scenarioId !== 'string' ||
    scenarioId.length === 0 ||
    scenarioId.trim() !== scenarioId
  ) {

    throw new TypeError('scenarioId must be a non-empty string without surrounding whitespace.')

  }

  if (schemaVersion !== SIMULATION_CONFIG_SCHEMA_VERSION) {

    throw new RangeError(
      `Unsupported schemaVersion. Expected "${SIMULATION_CONFIG_SCHEMA_VERSION}".`
    )

  }

  if (
    typeof randomSeed !== 'number' ||
    !Number.isInteger(randomSeed) ||
    randomSeed < SIMULATION_CONFIG_LIMITS.MIN_RANDOM_SEED ||
    randomSeed > SIMULATION_CONFIG_LIMITS.MAX_RANDOM_SEED
  ) {

    throw new RangeError('randomSeed must be an unsigned 32-bit integer.')

  }

  assertSimulationTimeMs(startTimeMs, 'startTimeMs')
  assertSimulationTimeMs(durationMs, 'durationMs')
  assertSimulationTimeMs(warmupDurationMs, 'warmupDurationMs')

  if (durationMs === 0) {

    throw new RangeError('durationMs must be greater than zero.')

  }

  if (warmupDurationMs >= durationMs) {

    throw new RangeError('warmupDurationMs must be less than durationMs.')

  }

  if (durationMs > Number.MAX_SAFE_INTEGER - startTimeMs) {

    throw new RangeError('Simulation end time exceeds Number.MAX_SAFE_INTEGER.')

  }

  if (!isExecutionMode(executionMode)) {

    throw new RangeError('Unsupported executionMode.')

  }

  if (
    typeof speedMultiplier !== 'number' ||
    !Number.isFinite(speedMultiplier) ||
    speedMultiplier < SIMULATION_CONFIG_LIMITS.MIN_SPEED_MULTIPLIER ||
    speedMultiplier > SIMULATION_CONFIG_LIMITS.MAX_SPEED_MULTIPLIER
  ) {

    throw new RangeError('speedMultiplier must be finite and between 0.25 and 100.')

  }

  // Explicit paced modes must agree with the requested multiplier.
  // Non-paced modes retain this valid setting for later use; the runner
  // will decide whether pacing applies.
  if (
    (executionMode === 'REAL_TIME' && speedMultiplier !== 1) ||
    (executionMode === 'ACCELERATED' && speedMultiplier <= 1) ||
    (executionMode === 'SLOW_MOTION' && speedMultiplier >= 1)
  ) {

    throw new RangeError('speedMultiplier is incompatible with executionMode.')

  }

  if (typeof collectMetrics !== 'boolean') {

    throw new TypeError('collectMetrics must be a boolean.')

  }

  if (typeof recordEventHistory !== 'boolean') {

    throw new TypeError('recordEventHistory must be a boolean.')

  }

  return Object.freeze({

    scenarioId,
    schemaVersion,
    randomSeed: randomSeed === 0 ? 0 : randomSeed,
    startTimeMs: canonicalTime(startTimeMs),
    durationMs,
    warmupDurationMs: canonicalTime(warmupDurationMs),
    executionMode,
    speedMultiplier,
    collectMetrics,
    recordEventHistory

  })

}

/**
 * Apply explicitly supplied overrides to development defaults.
 * Unlike validation of a complete file, omitted fields use defaults.
 */
export function createSimulationConfig(
  overrides: Partial<SimulationConfig> = {}
): Readonly<SimulationConfig> {

  const record = readConfigRecord(overrides, 'Simulation configuration overrides')

  return validateSimulationConfig({

    ...DEFAULT_SIMULATION_CONFIG,
    ...record

  })

}

/** Calculate the safe absolute scenario horizon, not scaled by pacing. */
export function getSimulationEndTimeMs(config: SimulationConfig): SimulationTimeMs {

  const validated = validateSimulationConfig(config)

  return validated.startTimeMs + validated.durationMs

}
