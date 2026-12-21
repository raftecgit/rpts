# RPTS — Sprint 02, Checkpoint 08: Resource Manager

## Scope

Activity 02.09 introduces a deterministic in-memory capacity and
reservation ledger for the virtual terminal simulation. References:

- [Simulation Engine](../simulation/simulation-engine.md), sections 23–25.
- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md), sections 20–21.
- [Entity Manager](./sprint-02-entity-manager.md).
- [Event Bus & Event Dispatcher](./sprint-02-event-dispatcher.md).

The package adds only simulation source, tests and this documentation.
No external packages, rendering/UI changes, or CI changes are required.

## Files

| File | Responsibility |
| --- | --- |
| `engine/resources/ResourceTypes.ts` | Resource vocabulary, immutable data contracts, conflict diagnostics |
| `engine/resources/ResourceValidation.ts` | Registration and request input validation |
| `engine/resources/ResourceManager.ts` | Capacity ledger, reservation lifecycle, read-only projections |
| `engine/resources/index.ts` | Public exports |
| `tests/unit/engine/resources/ResourceManager.test.ts` | 56 unit tests |
| `tests/integration/simulation/ResourceManagerIntegration.test.ts` | Four integrated tests |

## Public API

| Operation | Meaning |
| --- | --- |
| new ResourceManager(clock) | Bind initialized simulation clock |
| register(input) | Register enabled resource with fixed positive integer capacity |
| getById(id) | Retrieve immutable current resource snapshot, or undefined |
| getAll() | Frozen list in original registration order |
| size() | Count live resources |
| canReserve(id, quantity) | Current eligibility for a quantity; does not reserve |
| reserve(request) | Hold units and return new RESERVED reservation snapshot |
| allocate(id) | RESERVED to OCCUPIED |
| cancel(id) | RESERVED to CANCELLED; return units |
| release(id) | OCCUPIED to RELEASED; return units |
| getReservation(id) | Current active reservation or undefined |
| getReservations(resourceId?) | Frozen list of active reservations, globally or by resource |
| setEnabled(id, enabled) | Disable only an idle resource, or enable it |
| remove(id) | Remove idle resource, retaining retired ID; false if absent |
| reset() | Clear ledger and reset reservation sequence at scenario origin |

## Reservation lifecycle

```text
reserve(request)
       |
       v
    RESERVED ---- cancel ----> CANCELLED
       |
    allocate
       |
       v
    OCCUPIED ---- release ---> RELEASED
```

Only RESERVED and OCCUPIED are active ledger records.
CANCELLED and RELEASED are terminal outcomes returned to the caller; the
manager does not retain them as history. Repeated or illegal transitions
throw rather than silently succeeding. Future event-history components
may retain outcomes separately under an explicit retention policy.

## Capacity invariant and status

For every enabled resource:

```text
availableCapacity = capacity - reservedCapacity - occupiedCapacity
0 <= reservedCapacity + occupiedCapacity <= capacity
```

All quantities and fixed capacities are positive safe integers. A
reservation is accepted only if its entire requested quantity fits.
No partial grants or fractional capacity are implemented.

| Aggregate resource status | Meaning |
| --- | --- |
| AVAILABLE | Enabled, no active holds or occupancy |
| RESERVED | Some positive reserved capacity, no occupied units |
| OCCUPIED | Some positive occupied capacity, no reserved units |
| MIXED | Both reserved and occupied units |
| UNAVAILABLE | Disabled and idle; reported availableCapacity is zero |

A capacity-based resource may remain eligible for another request while
its aggregate status is RESERVED, OCCUPIED or MIXED. Eligibility is
determined by availableCapacity and enabled, not by aggregate status
alone. Disabled resources report zero available units even though their
fixed capacity is unchanged.

## Design decisions and limits

- The manager registers abstract resource categories (BERTH, YARD_SLOT,
  EQUIPMENT, TRANSFER_POSITION, GATE_LANE, TRAFFIC_SEGMENT, SERVICE_POINT,
  MAINTENANCE_LOCATION and CHARGING_STATION). Other non-empty type
  identifiers are supported. The catalog does not implement operational
  rules, equipment safeguards or physical behavior.
- Registration requires exactly id, resourceType and capacity. The
  manager stores a detached, immutable definition. Resource IDs are
  unique and case-sensitive within an execution; removed IDs remain
  retired until reset. Fixed capacity cannot be edited after registration.
- Requests contain resourceId, requestingEntityId, quantity and optional
  jobId. These are validated stable string references; their existence in
  EntityManager/JobManager is not enforced by this low-level ledger.
  Repeated requests create independent reservations, not idempotent
  retries. The future controller must validate ownership, references,
  and request identity before submitting commands.
- Each accepted request receives a deterministic reservation-N ID;
  rejected requests do not consume a sequence number. IDs are scoped to
  one scenario execution. All-or-nothing validation occurs before
  changing counters, snapshots or sequence.
- Conflict policy is immediate rejection: RESOURCE_DISABLED or
  INSUFFICIENT_CAPACITY through ResourceUnavailableError, with resource
  ID, requested capacity and current available capacity. The caller
  decides whether to reject a job or schedule a later retry. No waiting
  queue, timeout, priority policy beyond scheduler processing order,
  deadlock resolution, multi-resource atomic acquisition, or automatic
  retry is implemented. These remain separate engine activities.
- Allocation converts an existing held quantity to occupancy; it never
  consumes additional capacity. Cancellation and release free their
  respective quantities. Disable and removal reject when reservations
  remain active rather than implicitly revoking ownership.
- The primary maps index live resources and active reservations. The
  resource record maintains a set of its active reservation IDs and
  reserved/occupied totals. Lookup, reservation updates, and counts use
  these indexes without scanning all reservations. Listings allocate
  detached arrays. The retired resource-ID set grows with registered
  resources until reset; terminal reservation records are not retained
  in the manager itself.
- A resource snapshot and reservation snapshot are immutable and
  detached from mutable internal records. All fields are primitives.
  Old snapshots remain unchanged. The future engine passes only
  projections to presentation code; the manager is not an access
  control boundary.
- The clock stamps resource creation, updates and reservation lifecycle.
  Neither reads nor mutations advance time. A successful mutation
  cannot occur behind the last mutation timestamp. As with EntityManager,
  this guard cannot detect every external rewind/reset when time later
  equals or exceeds that timestamp. Only the engine should coordinate
  the clock and manager reset.
- Reset requires the clock at its original scenario timestamp. It
  clears resources, reservations, retired IDs and sequence without
  resetting the clock, queue, entity registry or history. The future
  controller must coordinate reset of the entire scenario.
- The ledger does not implement real equipment control, terminal
  safety systems, calibrated operational capacity, or rollback across
  multiple managers. If a handler mutates one manager and then fails in
  a different manager, the engine must handle the partial outcome
  explicitly; the dispatcher does not provide transactions.

## Example

```ts
import { SimulationClock } from './engine/core'
import { ResourceManager } from './engine/resources'

const clock = new SimulationClock()
clock.initialize(0)
const resources = new ResourceManager(clock)

resources.register({
  id: 'POOL-A',
  resourceType: 'SERVICE_POINT',
  capacity: 3
})

const reservation = resources.reserve({
  resourceId: 'POOL-A',
  requestingEntityId: 'DEMO-ENTITY',
  jobId: 'DEMO-JOB',
  quantity: 2
})

console.log(resources.getById('POOL-A')?.availableCapacity) // 1

// Illustrative logical events in a synthetic scenario:
clock.advanceTo(10)
resources.allocate(reservation.id)
clock.advanceTo(20)
resources.release(reservation.id)
console.log(resources.getById('POOL-A')?.availableCapacity) // 3
```

## Validation evidence

Environment: Node.js v24.24.0, TypeScript 6.0.3 and Vitest 5.1.2,
using the supplied package-lock.json. Strict standalone ES2022 TypeScript
validation of the public resource, entity, event and scheduler packages
and new test files passed.

| Metric | Result |
| --- | --- |
| New unit tests | 56 passed |
| New integrated tests | 4 passed |
| Global Vitest regression | 1,206 passed / 36 files |
| ResourceManager.ts coverage (lines, statements, branches, functions) | 100% each |
| ResourceTypes.ts coverage (lines, statements, branches, functions) | 100% each |
| ResourceValidation.ts coverage (lines, statements, branches, functions) | 100% each |
| Global line coverage | 91.19% |
| Global statement coverage | 90.28% |
| Global branch coverage | 84.61% |
| Global function coverage | 90.54% |

Unit tests cover validation, exclusive/shared capacity, illegal
transitions, conflicts, sequence and safe integer limits, status and
count invariants, resource enable/disable/removal, immutability and
coordinated reset. One deterministic test performs 500 successive
mixed ledger operations and checks conservation after each operation.
The reservation sequence limit is tested by injecting the otherwise
impractical numeric boundary.

Integration uses the actual scheduler, clock, dispatcher, event bus,
entity registry and resource manager. Test-only handlers exercise
competing synthetic requests, priority/sequence ordering, rejected
requests, release and subsequent reuse, coordinated reset, replay across
configured pacing modes, failure propagation, and immutable observer
projections. They neither implement real scheduling policies beyond
the fixture nor reproduce physical terminal operations.

This validates the capacity/reservation foundation, not complete engine
acceptance. The regression uses the available rendering source and
Checkpoints 01–08; complete Nuxt build, browser E2E, Docker and CI
remain local verification steps.

## Run locally

```bash
npx vitest run tests/unit/engine/resources/ResourceManager.test.ts \
  tests/integration/simulation/ResourceManagerIntegration.test.ts

npx tsc --noEmit --ignoreConfig --strict --target es2022 \
  --module esnext --moduleResolution bundler --lib es2022 --skipLibCheck \
  engine/resources/index.ts engine/entities/index.ts engine/events/index.ts \
  engine/scheduler/index.ts tests/unit/engine/resources/ResourceManager.test.ts \
  tests/integration/simulation/ResourceManagerIntegration.test.ts

npm run test:coverage
npm run typecheck
npm run build
git status --short
```

Next: Activity 02.10 — Job Manager (job definitions, status and lifecycle foundation).
