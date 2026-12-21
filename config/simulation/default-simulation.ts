import type { SimulationConfig } from '../../engine/core/SimulationConfig'

/** Current supported configuration schema; separate from the app version. */
export const SIMULATION_CONFIG_SCHEMA_VERSION = '1.0'

/**
 * Development defaults, not calibrated operational parameters.
 * Scenario resolution and execution are implemented in later activities.
 */
export const DEFAULT_SIMULATION_CONFIG: Readonly<SimulationConfig> =
  Object.freeze({

    scenarioId: 'terminal-demo',
    schemaVersion: SIMULATION_CONFIG_SCHEMA_VERSION,
    randomSeed: 12345,
    startTimeMs: 0,
    durationMs: 3_600_000,
    warmupDurationMs: 0,
    executionMode: 'INTERACTIVE',
    speedMultiplier: 1,
    collectMetrics: true,
    recordEventHistory: false

  })
