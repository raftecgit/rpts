# RPTS — Sprint 02, Checkpoint 01: Simulation Core Contracts & Clock

## Scope

This change implements the first part of phase SE-01 (Core contracts and
simulation clock), based on the repository export at commit
`017814c8e8cc1a2c76d4d07e89659ace55b41f13`.

Architecture references:

- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md), sections 8–11 and 38.
- [Simulation Engine](../simulation/simulation-engine.md), sections 8–12, 46, 48 and 49.
- [Functional Requirements](../requirements/functional-requirements.md), FR-SIM-002 and FR-SIM-030 (clock-level scope).
- [Non-Functional Requirements](../requirements/non-functional-requirements.md), NFR-DET-001 and NFR-DET-004 (clock-level scope).

The implementation follows the core file locations proposed by ADR-005.
Existing rendering, spatial utilities, dependency manifests, CI workflows
and application code are unchanged.

## Delivered files

| File | Responsibility |
| --- | --- |
| `engine/core/SimulationTypes.ts` | Logical time alias, runtime time validation, execution mode contract |
| `engine/core/SimulationState.ts` | Lifecycle state type contract |
| `engine/core/SimulationConfig.ts` | Read-only configuration interface |
| `engine/core/SimulationClock.ts` | Explicit initialization, monotonic advancement, reset, immutable clock observation |
| `engine/core/index.ts` | Public core exports, including existing spatial utilities |
| `tests/unit/engine/core/SimulationClock.test.ts` | Automated clock and time-contract regression tests |

## Design decisions

- Logical timestamps are non-negative safe integer milliseconds. Invalid
  values and overflow throw a RangeError; there is no implicit rounding.
- A clock requires explicit initialization and starts at 0 ms by default.
  It supports a nonzero origin. Duplicate initialization is rejected.
- Absolute advancement can target an equal timestamp because multiple
  events may share a timestamp. A smaller timestamp is rejected.
- Relative advancement checks arithmetic overflow before modifying state.
- Explicit reset returns to the original configured origin. It does not
  reinitialize the clock or reset a future queue or entity model.
- State observations are immutable detached values. They are not full
  scenario snapshots. Compatible snapshot restoration is deferred.
- Clock instances are independent. No browser APIs, timers, system clock,
  Three.js, Nuxt or Pinia dependencies are used by the production clock.
- Execution modes and lifecycle states are type contracts only. The clock
  deliberately has no speed multiplier, run loop or pause/resume commands.
  Pacing and lifecycle transitions will be enforced by the controller and
  runner, preserving authoritative event timestamps.
- The configuration interface follows section 12 of the Simulation Engine
  document. Runtime validation, defaults and horizon enforcement will be
  implemented in the subsequent configuration activity.

## Example

```ts
import { SimulationClock } from './engine/core'

const clock = new SimulationClock()

clock.initialize(0)
clock.advanceTo(30_000) // Next scheduled event: 30 seconds.
clock.advanceBy(5_000) // Explicit logical interval: 5 seconds.

clock.getState()
// { startTimeMs: 0, currentTimeMs: 35000, elapsedTimeMs: 35000 }

clock.reset() // Explicitly return to the scenario origin.
```

## Acceptance evidence

| Clock-level criterion | Evidence |
| --- | --- |
| SE-AC-002 | Absolute/relative monotonic advancement, equal timestamps, backward-time rejection |
| SE-AC-001 (partial) | Pure TypeScript clock runs in Node without graphical or browser APIs |
| SE-AC-015 (partial) | Time changes only by explicit command, independent of wall-clock adjustments or graphical frame progression |
| SE-AC-019 (partial) | Independent clock instances do not mutate one another |
| BR-007 | Backward time rejected except explicit reset |

The future engine and scheduler must still prove engine-wide versions of
the partial criteria. Event timestamp validation at scheduler boundaries,
event ordering, pacing, snapshots, and full lifecycle management are not
implemented in this checkpoint.

## Automated validation

Environment: Node.js v24.24.0, TypeScript 6.0.3, Vitest 5.1.2.
Dependencies installed from the supplied package-lock.json using npm ci
with lifecycle scripts disabled because the archive is not a full Nuxt
checkout.

| Validation | Result |
| --- | --- |
| Strict TypeScript check without DOM library (core and new test file) | Passed |
| New unit tests | 45 passed |
| Engine unit suite (existing 46 spatial tests + 45 new tests) | 91 passed |
| Regression (previous rendering export plus current engine export) | 774 passed / 24 files |
| SimulationClock.ts coverage (lines, statements, branches, functions) | 100% each |
| SimulationTypes.ts executable validation coverage | 100% each |
| Combined regression line coverage | 89.34% |

The configuration and lifecycle files are type-only contracts, so runtime
coverage is not a meaningful measure of their correctness. The combined
regression uses the prior supplied rendering source and previously
delivered integration test, with the current commit's engine and locked
dependencies. The full application, production build, Playwright E2E tests,
Docker and GitHub CI have not been rerun in this environment.

## Local validation in the complete RPTS repository

```bash
npx vitest run tests/unit/engine/core/SimulationClock.test.ts
npx tsc --noEmit --ignoreConfig --strict --target es2022 \
  --module esnext --moduleResolution bundler --lib es2022 \
  --skipLibCheck engine/core/index.ts tests/unit/engine/core/SimulationClock.test.ts
npm run test
npm run typecheck
npm run build
git diff --check
```

Commit only the new checkpoint files after reviewing local validation.
The next activity is runtime simulation configuration validation and
default configuration; event contracts and the deterministic priority
queue follow.
