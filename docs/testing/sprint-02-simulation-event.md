# RPTS — Sprint 02, Checkpoint 03: Simulation Event

## Scope

Activity 02.04 implements the authoritative event envelope, serializable
payload contract, initial event vocabulary and deterministic ordering
comparator. References:

- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md), sections 12–15.
- [Simulation Engine](../simulation/simulation-engine.md), sections 13–17.
- [Development Standards](../architecture/06-development-standards.md), DS-006.

The existing clock, configuration, spatial code, application and dependency
manifests are unchanged.

## Files

| File | Responsibility |
| --- | --- |
| `engine/events/EventPayload.ts` | JSON data types, runtime validation, detached recursively frozen copies |
| `engine/events/SimulationEvent.ts` | Generic event envelope, scheduler input type, factory, validator, ordering |
| `engine/events/EventCatalog.ts` | Initial 56 names in 13 immutable categories |
| `engine/events/index.ts` | Public event module exports |
| `tests/unit/engine/events/SimulationEvent.test.ts` | Unit tests |
| This document | Validation evidence and implementation decisions |

## Design

- The event envelope conforms to the documented fields: id, type,
  simulationTimeMs, priority, sequence, optional sourceId and correlationId,
  and payload.
- IDs, type names and optional trace identifiers must be nonempty strings
  without surrounding whitespace. Absent or explicitly undefined optional
  identifiers are omitted from the resulting event.
- Event timestamps and sequences use nonnegative safe integers. Signed safe
  integer priorities are allowed so lower numerical values always execute
  first. Sequence uniqueness, monotonic assignment and ID generation belong
  to the future event scheduler.
- A factory accepts typed payload input; the runtime validator accepts
  unknown imported values. Both return independent frozen event envelopes.
- Payloads must be plain JSON data: null, booleans, strings, finite numbers,
  dense arrays, or plain records with string keys. They are cloned and
  frozen recursively. Unsupported values, circular references, hidden
  properties, accessors and malformed arrays are rejected rather than
  silently losing data during serialization. Repeated but non-circular
  references are cloned separately. Nesting is limited to 64 levels to
  bound recursive validation; this is an initial implementation policy.
- Negative zero is canonicalized in numeric fields.
- The catalog begins with the canonical ADR-005 categories and adds
  distinct yard, generic movement, transportation, maintenance, metrics
  and scenario examples from the Simulation Engine document. Where
  terminology overlaps, the more specific ADR vocabulary is preferred
  (for example TRUCK_ARRIVED_AT_GATE). Custom event names remain accepted;
  scheduling and handlers will define which types can execute.
- Event comparison follows timestamp, numerical priority, then sequence.
  Equal tuples compare equal rather than introducing an undocumented
  tie-breaker based on ID or payload. The next queue/scheduler activities
  must maintain deterministic uniqueness and ordering.

## Example

```ts
import {
  createSimulationEvent,
  compareSimulationEvents
} from './engine/events'

const vesselArrival = createSimulationEvent({
  id: 'event-1',
  type: 'VESSEL_ARRIVED',
  simulationTimeMs: 120_000,
  priority: 10,
  sequence: 1,
  sourceId: 'VESSEL-01',
  payload: { vesselId: 'VESSEL-01', berthId: 'BERTH-01' }
})

const equipmentAvailable = createSimulationEvent({
  id: 'event-2',
  type: 'EQUIPMENT_AVAILABLE',
  simulationTimeMs: 120_000,
  priority: 5,
  sequence: 2,
  payload: { equipmentId: 'STS-01' }
})

const ordered = [vesselArrival, equipmentAvailable]
  .sort(compareSimulationEvents)
// Equipment availability sorts first: timestamp is equal, priority 5 < 10.
```

This example constructs and orders event data only. It does not execute
equipment, berth a vessel, mutate entities, or advance the simulation clock.

## Acceptance evidence

| Criterion | Current evidence |
| --- | --- |
| SE-AC-001 (partial) | Pure TypeScript event module runs without rendering |
| SE-AC-003 (partial) | Comparator reproduces documented four-event sequence; queue/scheduler pending |
| SE-AC-004 (partial) | Event timestamp validation; clock-relative scheduling checks pending |
| FR-SIM-014 (partial) | Documented event priority and sequence semantics |

## Validation

Node.js v24.24.0, TypeScript 6.0.3, Vitest 5.1.2, lockfile dependencies.
Strict type checking with the ES2022 library and no DOM types passed.

| Metric | Result |
| --- | --- |
| New event tests | 73 passed |
| Engine tests (including clock, config, and spatial utilities) | 255 passed |
| Combined Vitest regression | 938 passed / 26 files |
| EventPayload.ts lines, statements, functions, branches | 100% |
| SimulationEvent.ts lines, statements, functions, branches | 100% |
| EventCatalog.ts lines, statements, functions, branches | 100% |
| Combined line coverage | 89.80% |
| Combined branch coverage | 82.26% |

The combined regression uses the previously supplied rendering export,
current engine export and Sprint 02 checkpoints. Full application build,
Nuxt typecheck, Playwright E2E, Docker and CI are pending local validation
in the complete repository.

## Run locally

```bash
npx vitest run tests/unit/engine/events/SimulationEvent.test.ts
npx tsc --noEmit --ignoreConfig --strict --target es2022 \
  --module esnext --moduleResolution bundler --lib es2022 \
  --skipLibCheck engine/events/index.ts tests/unit/engine/events/SimulationEvent.test.ts
npm run test:coverage
npm run typecheck
npm run build
git status --short
```

Next activity: 02.05 — deterministic priority event queue (binary min-heap).
