# RPTS — Sprint 02, Checkpoint 05: Event Scheduler

## Scope

Activity 02.06 connects the SimulationClock, validated SimulationConfig,
SimulationEvent and PriorityEventQueue into the scheduling boundary for a
single modeled scenario. References:

- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md), sections 8, 14–16.
- [Simulation Engine](../simulation/simulation-engine.md), sections 15–19.
- [Priority Event Queue](./sprint-02-priority-event-queue.md).

No dependencies, rendering modules, application code or CI workflows are
changed.

## Files

| File | Responsibility |
| --- | --- |
| `engine/scheduler/EventScheduler.ts` | Scheduling, cancellation, clock-relative and horizon validation, sequencing, same-timestamp guard, reset |
| `engine/scheduler/index.ts` | Updated public exports |
| `config/simulation/default-event-scheduler.ts` | Default per-timestamp safety limit |
| `tests/unit/engine/scheduler/EventScheduler.test.ts` | 66 unit tests |
| `tests/integration/simulation/EventSchedulerIntegration.test.ts` | Three integrated scenario trace tests |
| This document | Design and evidence |

## API

| Operation | Responsibility |
| --- | --- |
| schedule(input) | Schedule at an absolute simulation timestamp; return generated ID |
| scheduleAfter(delayMs, input) | Schedule at current logical time plus nonnegative delay |
| cancel(eventId) | Remove a pending event; return false if absent |
| has(eventId) | Pending membership |
| peek() | Inspect next event without advancing time |
| next() | Advance to and consume the next event, without executing its handler |
| size() | Pending event count |
| getPendingEvents() | Sorted immutable pending snapshot |
| getState() | Detached timing and sequencing observation |
| clear() | Clear pending events only |
| reset() | Explicitly reset the clock, pending queue, sequences and guard counters |

## Design decisions

- The bound clock must be initialized and have the same startTimeMs as the
  validated configuration. The scenario horizon is the safe absolute sum
  startTimeMs + durationMs.
- Events may be scheduled at the current timestamp or at the inclusive
  end timestamp, but never before now or beyond the horizon. Delay
  calculation rejects overflow before addition. Scheduling does not advance
  time.
- next() inspects the heap root, validates eligibility and the safety
  limit, advances the authoritative clock to the event and dequeues it.
  The future engine will dispatch it afterward; handlers are not run by
  the scheduler. An empty next() returns undefined without advancing
  automatically to the end.
- Event IDs are deterministic ("event-1", "event-2", ...) and sequences
  increase from 1. The caller does not supply either field. Rejected
  scheduling does not consume a sequence; canceled/consumed IDs are not
  reused until explicit reset. IDs are scoped to one scenario execution,
  not globally unique across separate runs.
- Ordering is inherited from the binary min-heap: timestamp, priority,
  sequence. A handler may later add another event at the current timestamp
  without retroactively reordering previously consumed events.
- The initial configurable guard permits 10,000 consecutive dequeued
  events at a single simulation timestamp. The next event at that
  timestamp remains pending if the limit is exceeded; the clock and
  counters do not change. The future controller must handle that error
  explicitly. A later timestamp starts a new count. This guards against
  endless zero-time event generation; it is not a throughput limit.
- clear() releases pending work while retaining the sequence and guard
  counters. It cannot bypass the guard. reset() deliberately returns the
  clock to its original origin and resets queue and sequencing.
  The future controller must coordinate this with all entity state,
  resources and other scenario components.
- Externally advancing the clock past a pending event produces an error
  rather than processing stale events. An external backward reset after
  consumption is detected; use coordinated reset.
- Pacing modes and speed multipliers do not determine event timestamps.
  No timer, browser or rendering APIs are used by the scheduling module.

## Example

```ts
import { SimulationClock, createSimulationConfig } from './engine/core'
import { EventScheduler } from './engine/scheduler'

const config = createSimulationConfig({ durationMs: 60_000 })
const clock = new SimulationClock()
clock.initialize(config.startTimeMs)

const scheduler = new EventScheduler(clock, config, {
  maxEventsPerTimestamp: 10_000
})

const arrivalId = scheduler.schedule({
  type: 'VESSEL_ARRIVED',
  simulationTimeMs: 10_000,
  priority: 5,
  payload: { vesselId: 'VESSEL-01' }
})

const arrival = scheduler.next() // event-1; clock moves to 10000

scheduler.scheduleAfter(5000, {
  type: 'JOB_CREATED',
  priority: 1,
  sourceId: 'VESSEL-01',
  payload: { jobId: 'JOB-01' }
})

const job = scheduler.next() // event-2; clock moves to 15000
```

These events demonstrate scheduling only and do not represent actual
operational dispatch, resource allocation or equipment movement.

## Validation evidence

Environment: Node.js v24.24.0, TypeScript 6.0.3, Vitest 5.1.2. Dependencies
from the supplied package-lock.json. Strict ES2022 TypeScript validation
without DOM libraries passed.

| Metric | Result |
| --- | --- |
| New scheduler unit tests | 66 passed |
| New scheduler integration tests | 3 passed |
| Engine unit tests | 346 passed |
| Global Vitest regression | 1,032 passed / 29 files |
| EventScheduler.ts coverage (lines, statements, branches, functions) | 100% each |
| PriorityEventQueue.ts coverage | 100% each |
| Global line coverage | 90.30% |
| Global branch coverage | 83.10% |

The integration tests use the actual config, clock, envelope validator and
heap in a small synthetic event chain. They verify cancellation, scenario
horizon, deterministic replay after reset, and equivalent logical traces
at different configured speeds. No operational event handlers or actual
pacing implementation is included yet. Sequence exhaustion is verified
by injecting the otherwise impractical numeric boundary in a unit test.

This validates scheduler-level contributions to SE-AC-002, SE-AC-003,
SE-AC-004, SE-AC-011, SE-AC-013, SE-AC-015 and SE-AC-019. Full engine-wide
acceptance remains pending.

The global regression combines previous rendering source, current engine
source and Checkpoints 01–05; the incomplete application export does not
allow the full Nuxt build, browser E2E, Docker or CI reproduction here.
Those remain local checks.

## Run locally

```bash
npx vitest run tests/unit/engine/scheduler/EventScheduler.test.ts \
  tests/integration/simulation/EventSchedulerIntegration.test.ts
npx tsc --noEmit --ignoreConfig --strict --target es2022 \
  --module esnext --moduleResolution bundler --lib es2022 --skipLibCheck \
  engine/scheduler/index.ts tests/unit/engine/scheduler/EventScheduler.test.ts \
  tests/integration/simulation/EventSchedulerIntegration.test.ts
npm run test:coverage
npm run typecheck
npm run build
git status --short
```

Next: Activity 02.07 — Event Bus & Event Dispatcher.
