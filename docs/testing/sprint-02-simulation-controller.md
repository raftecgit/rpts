# RPTS — Sprint 02, Checkpoint 10: Simulation Controller

## Scope

Activity 02.11 integrates the discrete-event simulation foundation into
a synchronous, bounded scenario controller independent of Three.js,
Vue, Nuxt, a browser, timers and real-time equipment systems.

References:

- [Simulation Engine](../simulation/simulation-engine.md), sections 9–11,
  19–25, 27 and 35.
- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md),
  sections 9–10, 20–21 and 30.
- [Event Scheduler](./sprint-02-event-scheduler.md).
- [Event Bus & Event Dispatcher](./sprint-02-event-dispatcher.md).
- [Entity Manager](./sprint-02-entity-manager.md).
- [Resource Manager](./sprint-02-resource-manager.md).
- [Job Manager](./sprint-02-job-manager.md).

The package adds only controller basis, public contracts, runtime
assembly, tests and documentation. No existing application or rendering
code is overwritten, and no additional dependencies are required.

## Architecture

```text
SimulationController
  |-- Validated immutable SimulationConfig
  |-- Controller notification bus
  |
  +-- Current scenario runtime
      |-- SimulationClock
      |-- EventScheduler -> PriorityEventQueue
      |-- EventDispatcher -> internal event bus
      |-- EntityManager
      |-- ResourceManager
      +-- JobManager

Scenario setup/handlers -> bounded synchronous context
Presentation -> immutable summaries/projections and notifications
```

The controller creates a fresh clock, scheduler, dispatcher, and
three managers for each execution. It owns the sole event-consumption
loop. Setup supplies initial entities, resources, jobs, events and
scenario-specific handlers. Runtime components are not exposed as
mutable public references.

## Files

| File | Responsibility |
| --- | --- |
| `engine/simulation/SimulationControllerTypes.ts` | Context, notification, lifecycle and projection contracts |
| `engine/simulation/SimulationRuntime.ts` | Runtime construction and scoped callback ports |
| `engine/simulation/SimulationController.ts` | Lifecycle, bounded execution, completion and diagnostics |
| `engine/simulation/index.ts` | Public exports |
| `tests/unit/engine/simulation/SimulationController.test.ts` | 42 unit tests |
| `tests/integration/simulation/SimulationControllerIntegration.test.ts` | Four integrated tests |

## Public API

| Operation | Meaning |
| --- | --- |
| new SimulationController(config, setup?, maxEventsPerTimestamp?) | Validate and retain configuration; start in CREATED |
| getState() | Current engine lifecycle |
| getConfiguration() | Validated immutable scenario configuration |
| initialize() | Construct new runtime, run setup, READY or FAILED |
| start() | READY to RUNNING, no implicit event processing |
| pause() | RUNNING to PAUSED |
| resume() | PAUSED to RUNNING |
| step() | Process at most one event from READY, RUNNING or PAUSED |
| runBatch(maxEvents?) | Process a bounded number from RUNNING |
| stop() | RUNNING/PAUSED to STOPPED; preserve state for inspection |
| reset() | STOPPED/COMPLETED/FAILED to INITIALIZING, rebuild same scenario |
| getSummary() | Immutable counts, logical time, lifecycle and outcomes |
| getProjection() | Immutable complete current entity/resource/job/event projections |
| subscribe(topic, listener) | Register a controller observer and return unsubscribe |

Configuration is validated when constructing the controller, before
it is observable as CREATED. Invalid calls or malformed batch limits
throw without changing simulation state. Setup, scheduler and handler
failures are represented by FAILED lifecycle and diagnostic results
rather than leaving the execution running.

## Lifecycle and processing

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> INITIALIZING
    INITIALIZING --> READY
    INITIALIZING --> FAILED
    READY --> RUNNING
    RUNNING --> PAUSED
    PAUSED --> RUNNING
    RUNNING --> COMPLETED
    RUNNING --> STOPPED
    PAUSED --> STOPPED
    RUNNING --> FAILED
    STOPPED --> INITIALIZING
    COMPLETED --> INITIALIZING
    FAILED --> INITIALIZING
```

- step from READY or PAUSED temporarily enters RUNNING, processes at
  most one scheduled event, and returns to PAUSED if still active.
  step from RUNNING leaves it running unless it terminates. A processed
  event can lead to a FAILED engine state if the completion check
  detects a stall afterward. Its individual outcome remains PROCESSED.
- runBatch is synchronous and capped at 10,000 events per call;
  its default limit is 1,000. It stops earlier on completion or
  failure. There is no unbounded runUntilComplete loop. A future
  asynchronous runner must invoke bounded batches and yield to the
  application. Pause/stop commands are accepted between calls only.
- The scheduler is the only clock advancement mechanism. It consumes
  the next event in timestamp/priority/sequence order and enforces
  the inclusive configured horizon. Its same-timestamp guard defaults
  to 10,000 consecutive events and may be configured by the constructor.
- The dispatcher executes the single registered synchronous handler.
  Handler-created events enter the same scheduler; cancelled pending
  events are removed. A handler cannot consume an event, dispatch
  another handler or advance/reset the clock through the context.
- Successful dispatch increments processedEvents. A dispatch failure
  increments failedEvents and halts the controller without consuming
  further events. A scheduler failure halts without consuming the
  offending pending event. A setup failure discards the partially
  constructed runtime.
- Stop preserves all current state and pending events for diagnostics;
  it does not release reservations or imply successful completion.
- Reset reconstructs the runtime atomically from the same setup and
  validated configuration; pending events and manager identities,
  queue sequences, counts and assignments are rebuilt from the origin.
  Controller subscriptions survive reset; previous snapshots remain
  immutable and unchanged.

## Scoped context and trusted callbacks

Scenario setup receives configuration, getTimeMs, schedule,
scheduleAfter, cancelEvent, registerHandler and scoped entity,
resource and job ports. A handler receives the same ports except
registerHandler. The ports omit manager reset methods and do not
expose raw managers, scheduler or clock.

Each setup/handler scope is revoked when its synchronous callback
returns or throws, before any controller observer notification. Any
subsequent invocation through the retained context/port throws.
Promise/thenable results are rejected by the existing synchronous
contract. This does not undo work already started by an asynchronous
callback or sandbox arbitrary trusted JavaScript. Callback closures
must not perform external side effects or mutate controller state by
other means. Per-event facade creation is an initial correctness-first
implementation, not a measured throughput optimization.

## Completion conditions

After each processed event, or when no event is available, evaluate
remaining events and logical time:

| Condition | Result |
| --- | --- |
| Pending events remain | Continue RUNNING |
| Queue drained at inclusive horizon | COMPLETED / HORIZON_REACHED |
| Queue exhausted before horizon, unfinished jobs or active reservations | FAILED / STALLED |
| Queue exhausted before horizon, no unfinished jobs or active reservations | COMPLETED / QUEUE_DRAINED |
| Authorized stop | STOPPED |
| Setup, scheduling, dispatch error | FAILED with explicit code and message |

At the inclusive horizon, same-time events are all processed before
completion unless a safety guard or failure stops the execution. A
horizon completion may contain unfinished jobs or reservations: it
means the configured time boundary was reached, not that the workload
succeeded. Early queue-drained completion distinguishes completed,
failed and cancelled jobs and does not invent a future time advance.
It does not prove that every expected job was generated or that
operational goals were achieved. Stalled is a conservative diagnostic
of unresolved work; full dependency/deadlock analysis is deferred.

These are explicit initial completion policies. Scenario-specific
workload, job-count and metric-based stopping criteria are future work.

## Notifications and failure semantics

- STATE_CHANGED carries previous/current lifecycle and a frozen summary.
- EVENT_PROCESSED is published by the controller after its successful
  event counter is updated, before evaluating completion. Its step
  result includes immutable observer publication diagnostics.
- EVENT_FAILED is published for EventDispatchError after setting
  FAILED; other internal failures are described in the state summary.
- Observer failures are isolated and counted without overwriting the
  operational outcome or blocking remaining observers. A notification's
  own publication failures are only reflected in summaries retrieved
  after publication completes.
- All controller mutation commands reject reentrant calls during setup,
  callbacks or observer publication. Querying immutable projections
  and subscribing/unsubscribing remain permitted.
- Failure codes: INITIALIZATION_FAILED, SCHEDULER_FAILED,
  DISPATCH_FAILED, STALLED. Diagnostics include a message, event
  identity when applicable and current logical time when runtime was
  installed. They do not expose a mutable error/cause object.
- A dispatch failure after partial domain mutation preserves that
  partial state for diagnosis. There is no cross-manager transaction,
  rollback or automatic retry. Reset is a fresh scenario execution.

## Minimal synthetic example

```ts
import { createSimulationConfig } from './engine/core'
import { SimulationController } from './engine/simulation'

const simulation = new SimulationController(
  createSimulationConfig({ scenarioId: 'DEMO', durationMs: 1000 }),
  setup => {
    setup.registerHandler('DEMO_EVENT', (event, context) => {
      context.entities.register({
        id: event.sourceId!,
        entityType: 'DEMO',
        configuration: {},
        state: { status: 'RECORDED' }
      })
    })
    setup.scheduleAfter(100, {
      type: 'DEMO_EVENT',
      sourceId: 'DEMO-01',
      priority: 1,
      payload: null
    })
  }
)

simulation.initialize()
simulation.step()
console.log(simulation.getSummary())
console.log(simulation.getProjection().entities)
```

No domain equipment-control behavior is implemented by this example.

## Remaining scope

This checkpoint implements manual stepping and bounded headless-style
execution, with configuration pacing settings preserved for the future
runner. It does not implement actual wall-clock speed control, rendering
integration, scenario import, deterministic random number generation,
operational performance metrics, event-history persistence, replay
from recorded inputs, resumable checkpoints, multi-scenario batch
parallelism or realistic domain handlers. The configuration's seed,
metrics/history and pacing fields are retained but do not yet trigger
these capabilities. Deterministic results depend on deterministic
setup and handler logic. This is a simulation foundation, not physical
equipment control or a certified safety system.

## Validation evidence

Environment: Node.js v24.24.0, TypeScript 6.0.3, Vitest 5.1.2.
Dependencies from the supplied package-lock.json. Strict standalone
ES2022 TypeScript validation of controller, all manager/event/scheduler
exports and new tests passed.

| Metric | Result |
| --- | --- |
| New unit tests | 42 passed |
| New integrated tests | 4 passed |
| Global Vitest regression | 1,305 passed / 40 files |
| SimulationController.ts line/statement/function coverage | 100% each |
| SimulationController.ts branch coverage | 97.36% |
| SimulationRuntime.ts line/statement/function/branch coverage | 100% each |
| Global line coverage | 91.83% |
| Global statement coverage | 91.01% |
| Global branch coverage | 85.49% |
| Global function coverage | 91.29% |

SimulationControllerTypes.ts is type-only; no executable coverage
is applicable. Defensive branches in the controller are not all
exercised.

Unit tests validate lifecycle commands, scoped-context revocation,
async callback rejection, bounded stepping/batches, horizon and
stalled completion, failures, observer isolation, and reset.

Integration uses actual components and test-only handlers for two
abstract jobs competing for one virtual service pool. It validates
priority, scheduling, reservations, job lifecycle, entity revisions,
immutable projections, deterministic reset/trace, equality across
different batch sizes and configured pacing modes, and unresolved
workload diagnosis. These fixtures do not implement domain equipment
behavior or an actual terminal workflow.

The full regression combines available rendering/application source
and Checkpoints 01–10. Full Nuxt compilation, browser E2E, Docker and
GitHub CI remain local validations on the complete repository.

## Run locally

```bash
npx vitest run tests/unit/engine/simulation/SimulationController.test.ts \
  tests/integration/simulation/SimulationControllerIntegration.test.ts

npx tsc --noEmit --ignoreConfig --strict --target es2022 \
  --module esnext --moduleResolution bundler --lib es2022 --skipLibCheck \
  engine/simulation/index.ts engine/jobs/index.ts engine/resources/index.ts \
  engine/entities/index.ts engine/events/index.ts engine/scheduler/index.ts \
  tests/unit/engine/simulation/SimulationController.test.ts \
  tests/integration/simulation/SimulationControllerIntegration.test.ts

npm run test:coverage
npm run typecheck
npm run build
git status --short
```

Next: Sprint 02 consolidation, complete-repository validation and
release review before beginning work on domain scenarios and their
connection to the rendering workspace.
