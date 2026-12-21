# RPTS — Sprint 02, Checkpoint 06: Event Bus & Event Dispatcher

## Scope

Activity 02.07 introduces the synchronous execution and notification
boundary for discrete simulation events. It complements the event
contract and scheduler defined in:

- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md).
- [Simulation Engine](../simulation/simulation-engine.md).
- [Simulation Event](./sprint-02-simulation-event.md).
- [Event Scheduler](./sprint-02-event-scheduler.md).

No external dependencies, UI components, rendering modules or CI
workflows are changed.

## Responsibilities and flow

```text
EventScheduler.next()
    → SimulationClock advances and queue consumes event
    → EventDispatcher.dispatch(event, context)
        → validate immutable event envelope
        → execute one registered handler
        → EventBus.publish(EVENT_PROCESSED or EVENT_FAILED)
        → return result or throw EventDispatchError
```

| Component | Responsibility |
| --- | --- |
| EventRuntime | Internal validation and synchronous callback/error utilities |
| EventBus | Typed, ordered in-memory notifications and observer diagnostics |
| EventDispatcher | Exactly one authoritative handler for each registered event type |
| EventDispatchError | Operational failure, event identity, cause and observer diagnostics |

The future engine coordinates scheduler, entity state, resources and
dispatcher. The dispatcher itself does not advance time or execute a
continuous simulation loop.

## Public API

### EventBus

- subscribe(topic, listener): register a listener and return an independent,
  idempotent unsubscribe function.
- publish(topic, payload): execute the current listener snapshot and return
  immutable counts and failure diagnostics.
- listenerCount(topic?): count listeners for a topic or the entire bus.
- clear(topic?): remove listeners for a topic or the entire bus.
- isPublishing(): inspect publication state.

### EventDispatcher

- register(type, handler): register a synchronous handler; duplicate types
  are rejected.
- unregister(type): remove a handler if present.
- hasHandler(type), size(), getRegisteredTypes(): inspect registry.
- clear(): remove handlers.
- dispatch(event, context): validate and execute one event.
- getEventBus(): access the typed notification bus.
- isDispatching(): inspect dispatch state.

## Design decisions and invariants

- Handlers are authoritative state transitions. EventBus listeners are
  notifications, not additional operational handlers. The bus never
  receives the mutable operational context through dispatcher notices.
- Observer execution order is registration order, using a snapshot of
  subscriptions at the beginning of each publication. Changes during an
  active publication affect subsequent publications only. Multiple
  registrations of the same function remain independent.
- A failed observer does not cancel remaining listeners or convert a
  successful operational outcome into a handler failure. Publication
  diagnostics contain attempted, delivered and failed counts and
  one-based listener indices with error messages.
- Dispatcher notices contain the validated deeply immutable event and
  an immutable notice object. Generic EventBus payloads are not cloned or
  frozen automatically; their ownership belongs to the caller.
- An unregistered handler or thrown handler error publishes EVENT_FAILED
  and throws EventDispatchError with HANDLER_NOT_FOUND or HANDLER_FAILED.
  An invalid event envelope is rejected before notification.
- Dispatch and publication are synchronous. Nested dispatch/publication
  and handler registry changes during execution/publication are rejected.
  Callback Promise/thenable returns are treated as failures. This
  detects a contract violation; it does not cancel work already begun
  by an asynchronous callback. Application handlers must remain synchronous.
- No automatic retry, rollback or transactional semantics are provided.
  If the handler mutates state and then fails, those mutations cannot
  automatically be undone. The engine must halt or enter an explicit
  failure state and coordinate recovery; it must not blindly replay a
  consumed event.
- Deterministic replay requires deterministic handlers, controlled
  context and coordinated reset. Observers must not perform authoritative
  state changes, and the engine must not use observer outcomes for
  deterministic scheduling.

## Example

```ts
import { EventBus, EventDispatcher, type SimulationEventNotifications } from './engine/events'

type JobContext = { completed: number }

const bus = new EventBus<SimulationEventNotifications>()
const dispatcher = new EventDispatcher<JobContext>(bus)
const context = { completed: 0 }

dispatcher.register('JOB_COMPLETED', (_event, state) => {
  state.completed++
})

const unsubscribe = bus.subscribe('EVENT_PROCESSED', notice => {
  console.log(notice.event.id, notice.status)
})

// The future simulation engine:
// const event = scheduler.next()
// if (event) dispatcher.dispatch(event, context)

// When the presentation observer is no longer needed:
unsubscribe()
```

This is a synthetic domain example, not an implementation of real
equipment control or calibrated terminal operations.

## Validation evidence

Environment: Node.js v24.24.0, TypeScript 6.0.3, Vitest 5.1.2.
Dependencies from the supplied package-lock.json. Strict ES2022
TypeScript validation without DOM libraries passed.

| Metric | Result |
| --- | --- |
| New EventBus and EventDispatcher unit tests | 38 passed |
| New dispatch integration tests | 3 passed |
| Global Vitest regression | 1,073 passed / 32 files |
| EventBus.ts coverage (lines, statements, branches, functions) | 100% each |
| EventDispatcher.ts coverage (lines, statements, branches, functions) | 100% each |
| EventRuntime.ts coverage (lines, statements, branches, functions) | 100% each |
| Global statement coverage | 89.61% |
| Global line coverage | 90.60% |
| Global branch coverage | 83.50% |
| Global function coverage | 90.01% |

Integration tests use the actual SimulationClock, SimulationConfig,
event contract, EventScheduler, EventBus and EventDispatcher. Synthetic
handlers demonstrate event chaining, cancellation, logical time,
deterministic replay across pacing settings and coordinated reset,
observer failure isolation, and propagation of handler failure without
consuming the following pending event.

These tests validate the dispatch and notification boundary. They do
not validate calibrated terminal behavior, actual time pacing, full
engine lifecycle or recovery. The regression combines the prior
rendering source and engine Checkpoints 01–06. Full Nuxt compilation,
browser E2E, Docker and CI need verification in the complete repository.

## Run locally

```bash
npx vitest run tests/unit/engine/events/EventBus.test.ts \
  tests/unit/engine/events/EventDispatcher.test.ts \
  tests/integration/simulation/EventDispatchIntegration.test.ts

npx tsc --noEmit --ignoreConfig --strict --target es2022 \
  --module esnext --moduleResolution bundler --lib es2022 --skipLibCheck \
  engine/events/index.ts tests/unit/engine/events/EventBus.test.ts \
  tests/unit/engine/events/EventDispatcher.test.ts \
  tests/integration/simulation/EventDispatchIntegration.test.ts

npm run test:coverage
npm run typecheck
npm run build
git status --short
```

Next: Activity 02.08 — Entity Manager.
