# RPTS — Sprint 02, Checkpoint 04: Priority Event Queue

## Scope

Activity 02.05 implements a deterministic binary min-heap for validated
simulation events. It follows:

- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md), sections 14–15.
- [Simulation Engine](../simulation/simulation-engine.md), sections 15–17.
- Checkpoint 03: [Simulation Event](./sprint-02-simulation-event.md).

Existing clock, configuration, event contract, rendering, dependencies,
and CI configuration are unchanged.

## Files

- `engine/scheduler/PriorityEventQueue.ts`
- `engine/scheduler/index.ts`
- `tests/unit/engine/scheduler/PriorityEventQueue.test.ts`
- This document.

## Design and API

The root of the min-heap is the pending event with the smallest tuple
(simulationTimeMs, priority, sequence). Lower numerical priority wins
among equal timestamps; sequence resolves remaining ties.

| Method | Behavior | Complexity |
| --- | --- | --- |
| enqueue(event) | Validate, detach, freeze, insert and return event | O(log n) heap work plus payload validation/copy |
| peek() | Inspect next event without consuming it | O(1) |
| dequeue() | Remove and return next event; undefined for empty queue | O(log n) |
| remove(id) | Remove indexed pending event; undefined if absent | Expected O(log n) including map lookup |
| has(id) | Test pending event membership | Expected O(1) |
| size() | Number of pending events | O(1) |
| isEmpty() | Test queue emptiness | O(1) |
| getPendingEvents() | Sorted frozen inspection array | O(n log n) |
| clear() | Release pending events and indexes | Reset operation |

An auxiliary Map stores event IDs and heap positions. A Set tracks pending
sequence numbers. Every swap updates the ID index. Removing an arbitrary
node replaces it with the final node and restores heap order in the
required direction. Duplicate pending IDs or sequences and invalid event
envelopes are rejected before mutation.

The queue owns recursively frozen event copies. A sorted observation
cannot reorder the underlying heap or mutate event fields. The queue is
independent of the clock; it does not execute events. Global ID and sequence
generation, clock-relative checks, scenario horizons, cancellation policy
and controlled resets will be implemented in the EventScheduler. Pending
IDs/sequences may be reused after removal because historical uniqueness is
not a responsibility of the heap.

Complexity refers to heap operations. Input payload validation/copy incurs
additional cost proportional to the expanded data size; map/set lookup
complexities are expected, not strict runtime guarantees.

## Example

```ts
import { PriorityEventQueue } from './engine/scheduler'

const queue = new PriorityEventQueue()

queue.enqueue({
  id: 'event-1',
  type: 'VESSEL_ARRIVED',
  simulationTimeMs: 2000,
  priority: 1,
  sequence: 1,
  payload: { vesselId: 'VESSEL-01' }
})

queue.enqueue({
  id: 'event-2',
  type: 'EQUIPMENT_AVAILABLE',
  simulationTimeMs: 1000,
  priority: 5,
  sequence: 2,
  payload: { equipmentId: 'STS-01' }
})

queue.peek()?.id // event-2
queue.remove('event-1') // Remove pending vessel arrival.
queue.dequeue()?.id // event-2
queue.size() // 0
```

## Validation

Node.js v24.24.0, TypeScript 6.0.3, Vitest 5.1.2, dependencies from the
supplied lockfile. Strict TypeScript validation used the ES2022 library
without DOM types.

| Metric | Result |
| --- | --- |
| New queue tests | 25 passed |
| Engine unit tests | 280 passed |
| Combined Vitest regression | 963 passed / 27 files |
| PriorityEventQueue.ts lines/statements/branches/functions | 100% each |
| Combined line coverage | 90.00% |
| Combined branch coverage | 82.48% |

Correctness stress tests include 10,000 events with mixed timestamps and
priorities, removal of every seventh event by sequence (1,428 removals),
and verification of all remaining events against an independent sorted
reference. A second test exercises 2,000 seeded mixed operations against
a reference map and sorted array. Tests verify ordering, heap repairs,
index consistency, duplicate rejection, immutability and reset. These
tests are correctness evidence, not a latency or throughput guarantee;
representative performance benchmarks remain future work.

The combined regression uses previous rendering sources, the current engine
export and Checkpoints 01–04. Full Nuxt build, E2E, Docker and GitHub CI have
not been rerun in this partial repository environment.

## Local validation

```bash
npx vitest run tests/unit/engine/scheduler/PriorityEventQueue.test.ts
npx tsc --noEmit --ignoreConfig --strict --target es2022 \
  --module esnext --moduleResolution bundler --lib es2022 \
  --skipLibCheck engine/scheduler/index.ts \
  tests/unit/engine/scheduler/PriorityEventQueue.test.ts
npm run test:coverage
npm run typecheck
npm run build
git status --short
```

Next: Activity 02.06 — EventScheduler.
