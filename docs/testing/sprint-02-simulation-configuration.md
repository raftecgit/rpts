# RPTS — Sprint 02, Checkpoint 02: Simulation Configuration

## Scope

Activity 02.03 implements runtime configuration validation and development
defaults on top of Checkpoint 01 (Simulation Core & Clock). It follows:

- [Simulation Engine](../simulation/simulation-engine.md), sections 8, 10–12, 37 and 48.
- [ADR-005](../adr/ADR-005-simulation-engine.md), sections 8–11 and 25.
- [Development Standards](../architecture/06-development-standards.md), DS-008.

The existing SimulationConfig interface and core barrel are preserved.
SimulationConfig.ts is extended with runtime validation and a configuration
factory. The SimulationClock, spatial models, graphical application, package
manifests and CI workflows are unchanged.

## Files

- Modified: `engine/core/SimulationConfig.ts`
- New: `config/simulation/default-simulation.ts`
- New: `tests/unit/engine/core/SimulationConfig.test.ts`
- New: this document.

## Configuration policy

| Field | Default | Validation |
| --- | --- | --- |
| scenarioId | terminal-demo | Nonempty string, no surrounding whitespace |
| schemaVersion | 1.0 | Only exact supported version |
| randomSeed | 12345 | Unsigned 32-bit integer (0–4294967295) |
| startTimeMs | 0 | Nonnegative safe integer milliseconds |
| durationMs | 3600000 | Positive safe integer milliseconds |
| warmupDurationMs | 0 | Nonnegative safe integer, strictly shorter than duration |
| executionMode | INTERACTIVE | Supported execution-mode contract |
| speedMultiplier | 1 | Finite number from 0.25 to 100 |
| collectMetrics | true | Boolean |
| recordEventHistory | false | Boolean |

The defaults describe a one-hour development scenario, not a calibrated
terminal. The 32-bit seed policy defines an initial stable seed range for
the future random generator. The positive duration and shorter warm-up
ensure a nonzero post-warm-up measurement interval. The finite multiplier
range follows the illustrative pacing settings in ADR-005; it is not a
performance guarantee. HEADLESS is the future unpaced execution mode,
rather than an infinite multiplier. REAL_TIME requires 1x, ACCELERATED
requires >1x, and SLOW_MOTION requires <1x. INTERACTIVE supports the entire
configured multiplier range. Actual pacing and mode semantics are owned by
the future runner.

Unknown fields, missing required fields, non-data properties, wrong types,
unsupported versions, incompatible speed/mode pairs and unsafe scenario
horizons are rejected. No string-to-number or boolean coercion is performed.
The factory merges valid partial overrides with defaults, whereas the
validation function requires a complete configuration. Both return frozen
copies. Negative zero is canonicalized on the nonnegative integer fields.

## Public API

```ts
import {
  createSimulationConfig,
  validateSimulationConfig,
  getSimulationEndTimeMs,
  SimulationClock
} from './engine/core'

const config = createSimulationConfig({
  scenarioId: 'yard-test',
  startTimeMs: 1000,
  durationMs: 3_600_000,
  warmupDurationMs: 60_000,
  executionMode: 'ACCELERATED',
  speedMultiplier: 10
})

const importedConfig = validateSimulationConfig(
  JSON.parse(JSON.stringify(config))
)

const clock = new SimulationClock()
clock.initialize(importedConfig.startTimeMs)

const endTimeMs = getSimulationEndTimeMs(importedConfig)
// 3601000: the requested 10x speed does not affect the logical horizon.
```

The scenario ID is syntactically validated only; the future scenario
manager will verify that the scenario exists. The configuration does not
advance the clock, enforce the horizon during event processing, execute
events or implement random generation. Those responsibilities belong to
later activities. Configuration-level validation partially addresses
SE-AC-018; scenario-wide validation remains pending.

## Validation evidence

Environment: Node.js v24.24.0, TypeScript 6.0.3, Vitest 5.1.2, dependencies
from the supplied RPTS lockfile.

| Metric | Result |
| --- | --- |
| New config tests | 91 passed |
| Clock tests | 45 passed |
| Engine tests including 46 spatial tests | 182 passed |
| Combined Vitest regression | 865 passed / 25 files |
| SimulationConfig.ts lines, statements, functions, branches | 100% each |
| SimulationClock.ts lines, statements, functions, branches | 100% each |
| Combined line coverage | 89.52% |
| Strict TypeScript check without DOM types | Passed |

The combined regression includes the earlier rendering source export and
integration test, the current engine export, and Checkpoints 01 and 02.
Full Nuxt build, E2E tests, Docker and CI must be run in the complete
repository; this environment does not contain the full application checkout.

## Local commands

```bash
npx vitest run tests/unit/engine/core/SimulationConfig.test.ts
npx tsc --noEmit --ignoreConfig --strict --target es2022 \
  --module esnext --moduleResolution bundler --lib es2022 \
  --skipLibCheck engine/core/index.ts \
  tests/unit/engine/core/SimulationClock.test.ts \
  tests/unit/engine/core/SimulationConfig.test.ts
npm run test
npm run typecheck
npm run build
git status --short
```

Next: Activity 02.04 — Simulation Event.
