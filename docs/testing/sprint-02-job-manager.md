# RPTS — Sprint 02, Checkpoint 09: Job Manager

## Scope

Activity 02.10 implements the in-memory job lifecycle and queue selection
foundation for one modeled scenario.

References:

- [Simulation Engine](../simulation/simulation-engine.md), sections 25–27.
- [Equipment Model](../simulation/equipment-model.md), sections 19–22.
- [Resource Manager](./sprint-02-resource-manager.md).
- [Entity Manager](./sprint-02-entity-manager.md).
- [Event Bus & Event Dispatcher](./sprint-02-event-dispatcher.md).

No external dependencies, application/UI, Docker configuration or CI
workflows are changed.

## Modules

| File | Responsibility |
| --- | --- |
| `engine/jobs/JobTypes.ts` | Job catalog, lifecycle status and immutable contracts |
| `engine/jobs/JobValidation.ts` | Runtime validation of input records, identities and priority |
| `engine/jobs/JobManager.ts` | Job registry, deterministic queue selection, lifecycle and assignment index |
| `engine/jobs/index.ts` | Public exports |
| `tests/unit/engine/jobs/JobManager.test.ts` | 49 unit tests |
| `tests/integration/simulation/JobManagerIntegration.test.ts` | Four integrated tests |

## Public API

| Operation | Meaning |
| --- | --- |
| new JobManager(clock) | Bind to initialized simulation clock |
| create(registration) | Create immutable CREATED snapshot |
| getById(id) | Current job snapshot or undefined |
| getAll() | Frozen list in original creation order |
| getByStatus(status) | Frozen list filtered by lifecycle status |
| size() | Number of registered jobs including terminal jobs |
| getQueuedJobs(policy?) | Frozen queue projection (PRIORITY by default or FIFO) |
| peekNext(policy?) | Inspect next eligible queue entry, without assignment |
| setPriority(id, priority) | Explicit priority change before assignment |
| enqueue(id) | CREATED to QUEUED, assign deterministic enqueue sequence |
| assign(id, equipmentId) | QUEUED to ASSIGNED, register exclusive job assignment |
| getActiveJobForEquipment(equipmentId) | Current assigned/executing/waiting job, or undefined |
| start(id) | ASSIGNED to EXECUTING |
| wait(id, reason) | EXECUTING to WAITING |
| resume(id) | WAITING to EXECUTING |
| complete(id) | EXECUTING to COMPLETED |
| fail(id, reason) | EXECUTING or WAITING to FAILED |
| cancel(id, reason) | CREATED, QUEUED or ASSIGNED to CANCELLED |
| reset() | Clear registry, queue and assignments at clock origin |

## Lifecycle

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> QUEUED
    QUEUED --> ASSIGNED
    ASSIGNED --> EXECUTING
    EXECUTING --> WAITING
    WAITING --> EXECUTING
    EXECUTING --> COMPLETED
    EXECUTING --> FAILED
    WAITING --> FAILED
    CREATED --> CANCELLED
    QUEUED --> CANCELLED
    ASSIGNED --> CANCELLED
```

The documented equipment job lifecycle is followed, with an explicit
WAITING to FAILED transition added so a permanently unsuccessful wait
can terminate without a fictitious resume. Active jobs cannot be
cancelled through this initial cancellation API. Reassignment,
preemption, automatic failure recovery and retries are not implemented.
Terminal statuses are immutable; a new execution needs a distinct job
ID until full scenario reset.

## Design decisions and invariants

- The common registration contract uses id, jobType and priority, plus
  optional containerId, sourceLocationId and destinationLocationId as
  stable references. The manager assigns logical timestamps and the
  assignee through lifecycle commands. Initial catalog values correspond
  to the ten documented job types; custom strings are accepted for
  future synthetic/domain extensions. The catalog does not establish
  actual equipment behavior or compatibility.
- IDs are case-sensitive non-empty strings without surrounding whitespace.
  The registry validates the precise registration envelope, rejects
  unsupported fields (including caller-supplied status/timestamps),
  inherited non-plain objects, and accessor/non-enumerable properties.
  All fields in a snapshot are primitives and are deeply immutable by
  construction. Previous snapshot versions remain unchanged.
- Priority is a signed safe integer, matching the event scheduler's
  smaller-number-first convention. Negative zero is canonicalized.
  PRIORITY sorts by ascending priority, then monotonic enqueue sequence.
  FIFO uses enqueue insertion order, independent of creation order,
  priorities and wall-clock time. Every enqueue gets a unique
  sequence; rejected operations do not consume sequence numbers.
- Priority changes are allowed through setPriority only before
  assignment and do not alter enqueue sequence or queue-entry timestamp.
  Repeating the existing priority is a no-op.
- The initial job queue uses a set of queued IDs alongside a map of
  current snapshots. FIFO listings require a linear traversal; priority
  listings sort a detached list in O(q log q), where q is queue length.
  peekNext uses the same listing until an optimized queue is warranted.
  No benchmark-based scale claim is made. The future engine may choose
  among compatible jobs explicitly rather than always assigning the
  absolute head. getByStatus scans current jobs.
- A separate active-assignment index enforces at most one ASSIGNED,
  EXECUTING or WAITING job per equipment ID in this manager. The index is
  removed when the job terminates. The terminal snapshot retains its
  assignee for traceability. Waiting does not relinquish assignment.
  Assignment does not create reservations in ResourceManager and does
  not validate equipment existence, capabilities or compatibility.
- Creation, queue, assignment, first execution, terminal and latest
  update timestamps use the shared logical clock. Resume preserves the
  first start timestamp. Optional lifecycle timestamps/queue sequence
  are null until reached. Wait, failure and cancellation reasons are
  explicit non-empty strings; the waiting reason is cleared on resume
  or termination.
- Completion is a lifecycle operation only. A caller must first
  validate successful authoritative domain outcomes (including
  resource and inventory consistency). The registry does not
  independently validate or execute such transitions. There are no
  cross-manager transactions or automatic cleanup of resources;
  the future controller must coordinate state and handle failures.
- Map registration order is preserved when the job snapshot is replaced.
  Terminal jobs remain in the registry until reset, so memory usage
  grows with total job count. Caller-controlled event history/retention
  is a future activity.
- Mutations reject a clock time behind the last successful mutation;
  this guard cannot detect all externally reset clocks after time
  catches up. Reset requires the clock at its scenario origin, clears
  all job identities, queue positions and active assignments, and
  restarts deterministic sequence. It does not reset external
  scheduling, entity or resource state.
- The manager is a low-level state authority, not an access-control
  system or physical equipment controller. Only authoritative
  engine handlers should invoke mutations. Presentation should consume
  immutable job projections.

## Example

```ts
import { SimulationClock } from './engine/core'
import { JobManager } from './engine/jobs'

const clock = new SimulationClock()
clock.initialize(0)
const jobs = new JobManager(clock)

jobs.create({ id: 'DEMO-A', jobType: 'DEMO_TASK', priority: 10 })
jobs.create({ id: 'DEMO-B', jobType: 'DEMO_TASK', priority: 1 })
jobs.enqueue('DEMO-A')
jobs.enqueue('DEMO-B')

console.log(jobs.peekNext()?.id) // DEMO-B under PRIORITY
console.log(jobs.peekNext('FIFO')?.id) // DEMO-A under FIFO
```

This example illustrates an abstract software queue, not operational
instructions for actual terminal equipment.

## Validation evidence

Environment: Node.js v24.24.0, TypeScript 6.0.3, Vitest 5.1.2.
Dependencies from the supplied package-lock.json. Strict standalone
ES2022 TypeScript validation of public job, resource, entity, scheduler
and event packages and the new tests passed.

| Metric | Result |
| --- | --- |
| New unit tests | 49 passed |
| New integration tests | 4 passed |
| Global Vitest regression | 1,259 passed / 38 files |
| JobManager.ts coverage (lines, statements, branches, functions) | 100% each |
| JobTypes.ts coverage (lines, statements, branches, functions) | 100% each |
| JobValidation.ts coverage (lines, statements, branches, functions) | 100% each |
| Global line coverage | 91.48% |
| Global statement coverage | 90.61% |
| Global branch coverage | 85.07% |
| Global function coverage | 90.87% |

Unit tests cover registration and validation, FIFO and priority
selection, stable tie order, explicit priority changes, full lifecycle,
exclusive active assignment, reasons, timestamps, immutable projections,
illegal transitions, sequence exhaustion, and coordinated reset.
Sequence exhaustion uses an injected otherwise impractical boundary.

Integration uses the real clock, scheduler, dispatcher, bus, job
manager, entity manager and resource manager. Synthetic handlers model
two abstract jobs competing for one abstract service pool, with priority
selection, wait/resume and terminal outcomes. Tests verify consistent
projections after each event, deterministic replay across pacing
settings/reset, invalid lifecycle command propagation without consuming
the next queued event, and isolation of an observer attempting to edit
a frozen job projection. These test fixtures are not domain handlers or
actual terminal operations.

This validates the job registry foundation, not complete engine
acceptance or physical operational behavior. The regression combines
available rendering source and Checkpoints 01–09. Full Nuxt build,
browser E2E, Docker and CI remain to be verified on the complete local
repository.

## Run locally

```bash
npx vitest run tests/unit/engine/jobs/JobManager.test.ts \
  tests/integration/simulation/JobManagerIntegration.test.ts

npx tsc --noEmit --ignoreConfig --strict --target es2022 \
  --module esnext --moduleResolution bundler --lib es2022 --skipLibCheck \
  engine/jobs/index.ts engine/resources/index.ts engine/entities/index.ts \
  engine/events/index.ts engine/scheduler/index.ts \
  tests/unit/engine/jobs/JobManager.test.ts \
  tests/integration/simulation/JobManagerIntegration.test.ts

npm run test:coverage
npm run typecheck
npm run build
git status --short
```

Next: Activity 02.11 — Simulation Controller (coordinated lifecycle and
discrete-event execution foundation).
