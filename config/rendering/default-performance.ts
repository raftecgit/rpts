import type {
  PerformanceConfiguration
} from '../../models/types/PerformanceTypes'


export const DEFAULT_PERFORMANCE_CONFIGURATION:
  Readonly<PerformanceConfiguration> = Object.freeze({

    enabled: true,

    targetFps: 60,

    updateIntervalMs: 500,

    historyIntervalMs: 1000,

    frameWindowSize: 120,

    maxHistorySamples: 300,

    historyEnabled: true,

    thresholds: Object.freeze({

      excellent: 60,

      good: 45,

      acceptable: 30,

      poor: 15

    })

  })
