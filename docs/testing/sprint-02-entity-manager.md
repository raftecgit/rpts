# RPTS — Sprint 02, Checkpoint 07: Entity Manager

## Scope

Activity 02.08 establishes the authoritative in-memory entity registry
for a scenario, using the existing SDK-free simulation clock and event
processing components.

References:

- [Simulation Engine](../simulation/simulation-engine.md), sections 20–22.
- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md), section 17.
- [Terminal Model](../simulation/terminal-model.md), section 49.
- [Equipment Model](../simulation/equipment-model.md), sections 7 and 16–17.
- [Event Bus & Event Dispatcher](./sprint-02-event-dispatcher.md).

No runtime dependencies, rendering components, UI, Docker or CI
configuration are changed.

## Modules

| File | Responsibility |
| --- | --- |
| `engine/entities/EntityTypes.ts` | Identity, registration, immutable snapshot, known type catalog |
| `engine/entities/EntityValidation.ts` | Runtime validation of envelope, ID, type and nested data |
| `engine/entities/EntityManager.ts` | Registration, lookup, indexed filtering, state versions, removal and reset |
| `engine/entities/index.ts` | Public package exports |
| `tests/unit/engine/entities/EntityManager.test.ts` | 69 unit tests |
| `tests/integration/simulation/EntityManagerIntegration.test.ts` | Four integrated tests |

## Public API

| Operation | Result |
| --- | --- |
| new EntityManager(clock) | Bind to an initialized logical clock |
| register(registration) | Create and return an immutable revision-zero entity |
| getById(id) | Current immutable snapshot or undefined |
| has(id) | Live membership |
| getAll() | Frozen array of current versions in registration order |
| getByType(entityType) | Frozen array of current matching versions in registration order |
| size(entityType?) | Total or type-specific live entry count |
| replaceState(id, state, expectedRevision?) | Replace full runtime state and return new revision |
| remove(id) | Remove live entry; false if absent |
| reset() | Clear registry and release used IDs at the clock origin |

## Entity contract

Each snapshot contains the documented identity fields id, entityType and
createdAtSimulationTimeMs. Configuration and state are separate JSON
records. The registry adds updatedAtSimulationTimeMs and revision to
identify state versions.

The registry assigns logical timestamps; registration callers do not
supply them. Both time fields use non-negative safe integer milliseconds.
The creation timestamp and configuration cannot change through state
replacement. Every successful replacement increments revision, including
replacements at the same simulation timestamp.

The optional expectedRevision is a stale-write guard, not a distributed
transaction or a synchronization protocol across scenario resets.

The initial catalog includes TERMINAL, BERTH, VESSEL, CONTAINER,
YARD_BLOCK, YARD_SLOT, EQUIPMENT, STS, RTG, RMG, TRUCK, AGV, GATE, JOB and
RESOURCE. Custom non-empty string types are permitted to support future
domain extensions. Internal/external trucks can later be distinguished
by a validated domain configuration. These names are vocabulary only; no
specific domain behaviors, state machines or configuration schemas are
implemented here.

## Invariants and design decisions

- The engine, not a graphical object, owns the authoritative state.
  Stable domain IDs are strings, case-sensitive, non-empty and without
  surrounding whitespace. Relationships use IDs in domain records, not
  Three.js references or live entity references.
- Map-based primary and secondary type indexes support efficient
  lookups, counts and removal. Updating a record does not change its
  registration order. Listing allocates a new array of immutable snapshots.
- All configuration and state data is detached and recursively frozen.
  It uses the existing event payload JSON validator, including finite
  numbers, dense arrays, plain data records, maximum nesting depth 64,
  rejection of cycles, getters and unsupported objects/values. The root
  of each entity configuration and state is a record. Registration
  requires exactly id, entityType, configuration and state.
- State replacement is a full replacement, not a shallow/deep merge.
  No partial update occurs when input validation or a stale revision
  check fails. Older snapshots remain read-only and unchanged. The
  registry itself stores only the current version of a live entity;
  callers retaining historical snapshots own that retention.
- An entity ID cannot be reused anywhere in the same scenario execution,
  even after removal. The used-ID set grows with the number of distinct
  registered entities until reset. This avoids stale pending events
  inadvertently resolving to a different entity. It does not cancel
  pending events or validate cross-entity relationships.
- On successful mutations, the registry observes the bound logical
  clock, never a system timestamp or frame count. It rejects mutations
  when the clock is behind the last successful mutation. It cannot
  reliably detect an external reset at an equal timestamp or a rewind
  followed by advance past the recorded timestamp; the future controller
  must be the exclusive coordinator of clock and entity lifecycle.
- Reset is permitted only at the clock origin. It clears live indexes
  and all used IDs, but does not reset the clock, scheduler, dispatcher
  or other state. For a full scenario restart, reset the scheduler/clock
  first, reset the manager, rebuild the initial entities and schedule.
  The engine must also coordinate resources and other future components.
- Removal is a low-level registry operation. The future domain and
  resource managers must ensure that active jobs, cargo ownership,
  references, and pending events are resolved before removal. No
  referential integrity, entity-specific constraints, rollback, resource
  reservation, actual terminal movement, or automatic notification is
  implemented in this checkpoint.
- Only the operational handler/controller should receive the manager.
  Presentation consumers receive immutable projections. Holding a
  manager reference still grants mutation access; this module is not an
  access control boundary.

## Example

```ts
import { SimulationClock } from './engine/core'
import { EntityManager } from './engine/entities'

const clock = new SimulationClock()
clock.initialize(0)
const entities = new EntityManager(clock)

const entity = entities.register({
  id: 'CONTAINER-01',
  entityType: 'CONTAINER',
  configuration: { size: '40FT' },
  state: { status: 'REGISTERED', locationId: 'AREA-A' }
})

// Normally executed after the scheduler advances the simulation clock.
clock.advanceTo(1000)
const next = entities.replaceState(entity.id, {
  status: 'INVENTORY',
  locationId: 'AREA-B'
}, entity.revision)

console.log(next.revision) // 1
console.log(entities.getByType('CONTAINER'))
```

This example uses synthetic inventory identities and statuses, not real
terminal equipment instructions or a calibrated operational model.

## Validation evidence

Environment: Node.js 24.24.0, TypeScript 6.0.3, Vitest 5.1.2.
Dependencies from the supplied package-lock.json. Strict standalone
TypeScript validation, including the existing event and scheduler
packages and new tests, passed.

| Metric | Result |
| --- | --- |
| New unit tests | 69 passed |
| New integration tests | 4 passed |
| Global Vitest regression | 1,146 passed / 34 files |
| EntityTypes.ts coverage (lines, statements, branches, functions) | 100% each |
| EntityValidation.ts coverage (lines, statements, branches, functions) | 100% each |
| EntityManager.ts coverage (lines, statements, branches, functions) | 100% each |
| Global line coverage | 90.84% |
| Global statement coverage | 89.88% |
| Global branch coverage | 83.97% |
| Global function coverage | 90.20% |

Integration uses the real clock, configuration, scheduler, dispatcher,
event bus and entity manager. Synthetic event handlers demonstrate
registry updates before notification, stable historical snapshots,
deterministic reset and repeatability across configured pacing modes,
stale-revision failure propagation without consuming the following
event, and observer isolation when an observer attempts to modify a
frozen projection. Revision exhaustion is tested by injecting the
otherwise impractical numeric boundary.

Coverage evidence applies to the available source and tests; it does
not establish correctness of all future domain behaviors. The partial
repository export combines prior rendering source and engine Checkpoints
01–07. Full Nuxt compilation, browser E2E, Docker and GitHub CI remain
local validations on the complete repository.

## Run locally

```bash
npx vitest run tests/unit/engine/entities/EntityManager.test.ts \
  tests/integration/simulation/EntityManagerIntegration.test.ts

npx tsc --noEmit --ignoreConfig --strict --target es2022 \
  --module esnext --moduleResolution bundler --lib es2022 --skipLibCheck \
  engine/entities/index.ts engine/events/index.ts engine/scheduler/index.ts \
  tests/unit/engine/entities/EntityManager.test.ts \
  tests/integration/simulation/EntityManagerIntegration.test.ts

npm run test:coverage
npm run typecheck
npm run build
git status --short
```

Next: Activity 02.09 — Resource Manager (capacity and reservation foundation).
