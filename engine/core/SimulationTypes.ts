/**
 * Authoritative simulation time in non-negative safe integer milliseconds.
 * Validate values at runtime with assertSimulationTimeMs.
 */
export type SimulationTimeMs = number

/** Execution pacing is separate from authoritative event timestamps. */
export type SimulationExecutionMode =
  | 'INTERACTIVE'
  | 'REAL_TIME'
  | 'ACCELERATED'
  | 'SLOW_MOTION'
  | 'STEP'
  | 'HEADLESS'
  | 'BATCH'
  | 'REPLAY'

export function isSimulationTimeMs(
  value: unknown
): value is SimulationTimeMs {

  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 0

}

/** Reject malformed time values without rounding, truncating or coercing. */
export function assertSimulationTimeMs(
  value: unknown,
  label = 'Simulation time'
): asserts value is SimulationTimeMs {

  if (!isSimulationTimeMs(value)) {

    throw new RangeError(
      `${label} must be a non-negative safe integer in milliseconds.`
    )

  }

}
