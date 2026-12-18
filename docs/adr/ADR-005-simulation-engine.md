# RAFTEC Port Terminal Simulator

## ADR-005 — Simulation Engine

| Attribute | Description |
|---|---|
| Decision ID | ADR-005 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Simulation Engine Architecture |
| Status | Accepted |
| Decision Version | 1.0 |
| Application Version | 0.1.0 |
| Category | Core Simulation Architecture |
| Classification | Proprietary |
| Implementation Status | Planned |
| Supersedes | None |
| Superseded By | None |

## 1. Context

The RAFTEC Port Terminal Simulator requires an operational simulation engine capable of representing the behavior of container terminals, vessels, terminal infrastructure, equipment, containers and operational workflows.

Container terminal operations involve concurrent activities, resource dependencies, equipment movements, operational queues, stochastic variability and complex scheduling decisions.

The simulation engine must support interactive visualization, accelerated simulation, operational analysis, scenario experimentation and future headless execution.

The operational simulation architecture shall remain independent of graphical rendering technologies and user interface frameworks.

## 2. Decision Drivers

The following criteria drive the simulation engine architecture:

- Operational accuracy.
- Deterministic execution.
- Simulation reproducibility.
- Independent graphical visualization.
- Concurrent equipment operations.
- Resource allocation.
- Event scheduling.
- Operational queue management.
- Configurable equipment behavior.
- Stochastic variability.
- Accelerated simulation.
- Headless execution.
- Automated testing.
- Scenario experimentation.
- Performance measurement.
- Virtual TOS integration.
- Future optimization capabilities.
- Future digital twin integration.
- Architectural extensibility.

## 3. Alternatives Considered

### 3.1 Alternative A — Time-Step Simulation

The simulation advances through fixed or variable time intervals.

Advantages:

- Straightforward implementation of continuous movement.
- Suitable for graphical animation.
- Predictable update cycles.
- Convenient integration with numerical models.

Disadvantages:

- Computational effort may be required even when no operational activity occurs.
- Simulation accuracy may depend on time-step resolution.
- Accelerated execution may become inefficient.
- Operational event ordering requires additional coordination.

### 3.2 Alternative B — Discrete Event Simulation

The simulation advances between scheduled operational events.

Advantages:

- Efficient processing of operational activities.
- Natural representation of queues and resources.
- Explicit event ordering.
- Suitable for terminal productivity analysis.
- Suitable for accelerated and headless execution.
- Supports deterministic scenario experimentation.

Disadvantages:

- Continuous movement requires complementary models.
- Graphical interpolation requires additional implementation.
- Complex event dependencies require careful management.

### 3.3 Alternative C — Agent-Based Simulation

Individual entities operate according to autonomous behavioral rules.

Advantages:

- Flexible equipment behavior.
- Representation of decentralized decisions.
- Support for interacting operational entities.
- Potential representation of emergent system behavior.

Disadvantages:

- Additional coordination complexity.
- Increased behavioral validation requirements.
- Potential challenges in maintaining deterministic execution.
- Resource conflicts require explicit resolution mechanisms.

### 3.4 Alternative D — Continuous Simulation

The simulation represents system behavior through continuous mathematical models.

Advantages:

- Suitable for physical and kinematic modeling.
- Supports detailed movement representation.
- Supports continuous system dynamics.

Disadvantages:

- Less suitable as the primary coordination mechanism for discrete terminal operations.
- Potentially increased computational requirements.
- Requires complementary operational scheduling mechanisms.

### 3.5 Alternative E — Hybrid Simulation

The simulation combines discrete event coordination, equipment state machines, kinematic models and stochastic behavior.

Advantages:

- Combines operational and movement modeling.
- Supports equipment-specific behavior.
- Supports deterministic event coordination.
- Supports interactive and headless execution.
- Supports future model refinement.
- Allows different levels of simulation fidelity.

Disadvantages:

- Requires clearly defined architectural boundaries.
- Increased implementation complexity compared with a single simulation methodology.
- Requires explicit synchronization between operational events and movement models.
- Requires comprehensive validation.

## 4. Qualitative Decision Matrix

| Criterion | Time-Step | DES | Agent-Based | Continuous | Hybrid |
|---|---|---|---|---|---|
| Operational Event Modeling | Medium | High | High | Low | High |
| Resource Management | Medium | High | Medium | Low | High |
| Continuous Movement | High | Low | Medium | High | High |
| Accelerated Execution | Medium | High | Medium | Medium | High |
| Deterministic Execution Potential | High | High | Medium | High | High |
| Equipment Behavior | Medium | High | High | Medium | High |
| Headless Execution | High | High | High | High | High |
| Implementation Simplicity | High | Medium | Medium | Medium | Low |
| Container Terminal Alignment | Medium | High | High | Medium | High |

The classifications represent qualitative architectural assessments rather than measured simulation benchmarks.

## 5. Decision

RPTS shall adopt a hybrid simulation architecture based on Discrete Event Simulation as the primary operational coordination mechanism.

The simulation engine shall combine:

- Discrete Event Simulation.
- Equipment state machines.
- Kinematic movement models.
- Deterministic stochastic models.
- Operational resource management.
- Configurable planning and dispatching strategies.

The simulation engine shall be implemented using framework-independent TypeScript.

The engine shall remain independent of:

- Nuxt.
- Vue.
- Pinia.
- Three.js.
- Browser-specific APIs.
- Graphical rendering loops.
- External messaging infrastructure.
- External database infrastructure.

The initial simulation engine shall operate without requiring external services.

## 6. Simulation Engine Responsibilities

The simulation engine shall be responsible for:

- Simulation lifecycle management.
- Simulation time management.
- Event scheduling.
- Event execution.
- Domain entity management.
- Equipment operational behavior.
- Container inventory consistency.
- Resource allocation.
- Operational queue management.
- Movement coordination.
- Operational rule enforcement.
- Stochastic behavior.
- Scenario execution.
- Operational metrics.
- Simulation state validation.
- State snapshots.
- Deterministic execution.

Graphical rendering shall remain outside the responsibilities of the simulation engine.

## 7. Logical Architecture

```mermaid
flowchart TD
    CONTROLLER[Simulation Controller]
    CLOCK[Simulation Clock]
    SCHEDULER[Event Scheduler]
    QUEUE[Priority Event Queue]
    DISPATCHER[Event Dispatcher]
    DOMAIN[Domain Entities]
    RESOURCES[Resource Manager]
    BEHAVIOR[Equipment State Machines]
    MOVEMENT[Kinematic Models]
    RANDOM[Seeded Random Generator]
    METRICS[Metrics Collector]
    TOS[Virtual TOS]
    STATE[Simulation State]
    PROJECTION[State Projection]

    CONTROLLER --> CLOCK
    CONTROLLER --> SCHEDULER
    SCHEDULER --> QUEUE
    QUEUE --> DISPATCHER
    DISPATCHER --> DOMAIN
    DISPATCHER --> BEHAVIOR
    DISPATCHER --> RESOURCES
    BEHAVIOR --> MOVEMENT
    BEHAVIOR --> RANDOM
    TOS --> SCHEDULER
    DOMAIN --> STATE
    RESOURCES --> STATE
    BEHAVIOR --> STATE
    DISPATCHER --> METRICS
    STATE --> PROJECTION
```

## 8. Simulation Time Architecture

The platform shall distinguish three independent time concepts.

| Time Concept | Responsibility |
|---|---|
| Wall Clock Time | Actual elapsed real-world time |
| Simulation Time | Operational time within the simulated scenario |
| Rendering Time | Graphical frame execution and interpolation |

Simulation time shall be the authoritative temporal reference for operational decisions.

The simulation engine shall not depend directly on graphical frame rates.

Changes in rendering performance shall not modify the logical outcome of deterministic scenarios.

### 8.1 Simulation Time Unit

The standard internal simulation time unit shall be milliseconds.

Simulation timestamps shall use non-negative safe integer values.

The simulation time origin shall normally be zero.

An optional scenario start date may associate simulation time with calendar timestamps.

### 8.2 Simulation Clock

The simulation clock shall provide:

- Current simulation timestamp.
- Clock initialization.
- Controlled time advancement.
- Clock reset.
- Temporal consistency validation.

The simulation clock shall not move backward during normal scenario execution.

Restoring a previously recorded snapshot shall be treated as an explicit lifecycle operation.

## 9. Simulation Lifecycle

The simulation controller shall manage the simulation lifecycle.

Proposed lifecycle states:

| State | Description |
|---|---|
| CREATED | Simulation instance created |
| INITIALIZING | Scenario and resources being initialized |
| READY | Simulation prepared for execution |
| RUNNING | Simulation actively executing |
| PAUSED | Simulation temporarily suspended |
| STOPPED | Simulation stopped by an authorized command |
| COMPLETED | Scenario execution completed |
| FAILED | Simulation terminated because of an unrecoverable error |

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
    PAUSED --> FAILED
    STOPPED --> INITIALIZING
    COMPLETED --> INITIALIZING
    FAILED --> INITIALIZING
```

Invalid lifecycle transitions shall be rejected.

## 10. Simulation Execution Modes

### 10.1 Real-Time Simulation

Simulation time progresses approximately at the same rate as wall clock time.

This mode shall support interactive visualization and operational demonstrations.

### 10.2 Accelerated Simulation

Simulation time progresses faster than wall clock time.

This mode shall support operational analysis and scenario experimentation.

### 10.3 Slow-Motion Simulation

Simulation time progresses more slowly than wall clock time.

This mode may support detailed visualization and operational training.

### 10.4 Step-by-Step Simulation

The simulation advances through individual events or explicitly defined simulation time intervals.

This mode shall support diagnostics and behavioral validation.

### 10.5 Headless Simulation

The simulation executes without graphical visualization.

This mode shall support:

- Automated testing.
- Batch scenario execution.
- Performance benchmarking.
- Operational analysis.
- Statistical experimentation.
- Future optimization algorithms.

## 11. Simulation Speed Control

The application may provide configurable simulation speed multipliers.

Illustrative values:

| Multiplier | Execution Mode |
|---|---|
| 0.25x | Slow motion |
| 0.5x | Slow motion |
| 1x | Real time |
| 2x | Accelerated |
| 5x | Accelerated |
| 10x | Accelerated |
| 25x | Accelerated |
| 50x | Accelerated |
| 100x | Accelerated |

Headless execution may process events as quickly as available computational resources permit.

The simulation speed multiplier shall influence execution pacing rather than operational rules.

The listed multipliers are proposed configuration values and do not represent validated performance guarantees.

## 12. Event Architecture

The simulation shall use explicit operational events.

Proposed event contract:

```typescript
export interface SimulationEvent<TPayload = unknown> {
  readonly id: string
  readonly type: string
  readonly simulationTimeMs: number
  readonly priority: number
  readonly sequence: number
  readonly sourceId?: string
  readonly correlationId?: string
  readonly payload: TPayload
}
```

Events shall contain sufficient information to support deterministic processing, diagnostics and operational traceability.

Event payloads shall use serializable data contracts.

Events shall not contain graphical objects or framework-specific references.

## 13. Event Categories

### 13.1 Simulation Events

- SIMULATION_INITIALIZED
- SIMULATION_STARTED
- SIMULATION_PAUSED
- SIMULATION_RESUMED
- SIMULATION_STOPPED
- SIMULATION_COMPLETED
- SIMULATION_FAILED

### 13.2 Vessel Events

- VESSEL_ARRIVED
- VESSEL_BERTHED
- VESSEL_OPERATION_STARTED
- VESSEL_OPERATION_COMPLETED
- VESSEL_DEPARTED

### 13.3 Container Events

- CONTAINER_CREATED
- CONTAINER_PICKED_UP
- CONTAINER_TRANSFERRED
- CONTAINER_LANDED
- CONTAINER_STACKED
- CONTAINER_RELOCATED
- CONTAINER_DELIVERED

### 13.4 Equipment Events

- EQUIPMENT_INITIALIZED
- EQUIPMENT_AVAILABLE
- EQUIPMENT_ASSIGNED
- EQUIPMENT_MOVEMENT_STARTED
- EQUIPMENT_MOVEMENT_COMPLETED
- EQUIPMENT_OPERATION_STARTED
- EQUIPMENT_OPERATION_COMPLETED
- EQUIPMENT_UNAVAILABLE
- EQUIPMENT_BREAKDOWN
- EQUIPMENT_RECOVERED

### 13.5 Job Events

- JOB_CREATED
- JOB_QUEUED
- JOB_ASSIGNED
- JOB_STARTED
- JOB_COMPLETED
- JOB_FAILED
- JOB_CANCELLED

### 13.6 Resource Events

- RESOURCE_REQUESTED
- RESOURCE_RESERVED
- RESOURCE_ALLOCATED
- RESOURCE_RELEASED
- RESOURCE_UNAVAILABLE

### 13.7 Gate Events

- TRUCK_ARRIVED_AT_GATE
- GATE_PROCESSING_STARTED
- GATE_PROCESSING_COMPLETED
- TRUCK_ENTERED_TERMINAL
- TRUCK_EXITED_TERMINAL

The event catalog shall evolve according to operational requirements.

## 14. Priority Event Queue

Scheduled events shall be maintained in a priority event queue.

The initial implementation should evaluate a binary min-heap data structure.

Event ordering shall follow:

1. Simulation timestamp.
2. Event priority.
3. Monotonically increasing sequence number.

Lower numerical priority values shall represent higher execution priority.

The sequence number shall provide deterministic ordering for events sharing the same timestamp and priority.

Illustrative ordering:

| Event | Timestamp | Priority | Sequence |
|---|---:|---:|---:|
| EVENT_A | 1000 | 1 | 1 |
| EVENT_B | 1000 | 1 | 2 |
| EVENT_C | 1000 | 5 | 3 |
| EVENT_D | 2000 | 1 | 4 |

Expected execution order:

EVENT_A, EVENT_B, EVENT_C, EVENT_D.

The scheduler shall reject events scheduled before the current simulation timestamp.

Events generated during execution shall be inserted into the queue according to the same ordering policy.

The scheduler shall detect excessive same-timestamp event generation to prevent uncontrolled zero-time execution loops.

## 15. Event Scheduler

The event scheduler shall provide controlled event management capabilities.

Proposed responsibilities:

- Schedule future events.
- Retrieve the next eligible event.
- Cancel scheduled events.
- Inspect pending events.
- Validate event timestamps.
- Maintain event sequence identifiers.
- Advance execution according to scenario limits.

The scheduler shall maintain deterministic execution order.

Cancelled events shall not modify operational state.

## 16. Event Dispatcher

The event dispatcher shall coordinate the execution of scheduled events.

Responsibilities:

- Identify applicable event handlers.
- Execute operational state transitions.
- Validate event processing.
- Schedule resulting events.
- Record execution outcomes.
- Notify applicable simulation observers.

Authoritative state changes shall occur through controlled event handlers or explicitly defined simulation commands.

Presentation observers shall not independently modify operational state.

## 17. Simulation State Management

The simulation engine shall maintain authoritative operational state.

State categories may include:

- Terminal configuration.
- Simulation lifecycle.
- Simulation timestamp.
- Vessel state.
- Berth occupancy.
- Container inventory.
- Equipment state.
- Operational jobs.
- Resource reservations.
- Operational queues.
- Movement trajectories.
- Operational metrics.

State transitions shall preserve domain consistency.

The engine shall expose controlled state projections to external consumers.

## 18. Domain Entities

The simulation engine shall progressively support the following entities:

| Entity | Responsibility |
|---|---|
| Terminal | Overall terminal configuration |
| Berth | Vessel berthing resources |
| Vessel | Vessel characteristics and cargo |
| Container | Container identity and operational state |
| Yard | Container storage infrastructure |
| YardBlock | Configurable storage block |
| YardSlot | Individual storage position |
| Equipment | Common equipment abstraction |
| STS | Ship-to-shore operations |
| RTG | Yard handling operations |
| RMG | Rail-mounted yard operations |
| TerminalTruck | Internal container transportation |
| AGV | Automated transportation |
| Gate | Terminal access processing |
| Job | Operational work instruction |
| Resource | Allocatable operational capability |

Domain entities shall remain independent of graphical representation.

## 19. Equipment Behavior Architecture

Equipment behavior shall be represented using explicit state machines.

Common equipment states may include:

- IDLE
- RESERVED
- ASSIGNED
- MOVING
- WAITING
- PICKING
- CARRYING
- LANDING
- COMPLETING
- UNAVAILABLE
- MAINTENANCE

Equipment-specific state machines shall define valid transitions according to operational responsibilities.

### 19.1 STS Operational Behavior

An STS discharge operation may include:

1. Wait for an assigned discharge job.
2. Validate container availability.
3. Position the trolley and spreader.
4. Engage the container.
5. Execute the lifting operation.
6. Transfer the container toward the landside position.
7. Wait for the assigned transport resource.
8. Complete the container transfer.
9. Release the transport resource.
10. Complete the discharge job.

### 19.2 RTG Operational Behavior

An RTG stacking operation may include:

1. Receive a stacking job.
2. Reserve the required yard position.
3. Validate the transport resource.
4. Position the equipment.
5. Engage the container.
6. Lift the container.
7. Move toward the destination position.
8. Complete the landing operation.
9. Update container inventory.
10. Complete the stacking job.

### 19.3 Terminal Truck Behavior

A terminal truck operation may include:

1. Wait for an assigned transportation job.
2. Travel toward the pickup location.
3. Wait for the handling equipment.
4. Receive the container.
5. Travel toward the destination.
6. Wait for unloading authorization.
7. Complete the container transfer.
8. Become available for another job.

These sequences represent simplified operational simulation models and are not physical equipment control procedures.

## 20. Resource Management

The simulation engine shall provide explicit operational resource management.

Resource categories may include:

- Equipment.
- Berths.
- Yard positions.
- Transfer positions.
- Traffic segments.
- Gate lanes.
- Operational service points.

Resource management shall support:

- Resource availability.
- Resource requests.
- Resource reservations.
- Resource allocation.
- Resource release.
- Capacity constraints.
- Waiting queues.
- Allocation policies.

Resources shall not be allocated beyond their configured capacity.

Reservation ownership shall remain traceable to the corresponding operational job or entity.

The resource manager shall support detection and diagnosis of unresolved resource dependencies.

## 21. Operational Queue Management

Operational queues shall represent entities waiting for resources or operational authorization.

Examples:

- Vessel berthing queue.
- STS transportation queue.
- RTG service queue.
- Gate processing queue.
- Equipment job queue.
- Yard transfer queue.

Supported queue policies may include:

- First In, First Out.
- Explicit job priority.
- Scheduled appointment priority.
- Equipment proximity.
- Operational dispatching strategy.

Queue policies shall be configurable where required.

Deterministic tie-breaking rules shall be defined for equivalent queue priorities.

## 22. Kinematic Movement Architecture

Equipment movement shall be represented using configurable kinematic models.

Movement parameters may include:

- Initial position.
- Destination position.
- Travel distance.
- Maximum velocity.
- Acceleration.
- Deceleration.
- Movement duration.
- Trajectory.
- Movement start timestamp.
- Movement completion timestamp.

The movement engine shall calculate operational movement duration independently of graphical frame execution.

The initial implementation may use simplified constant-speed models.

More detailed acceleration and deceleration profiles may be introduced when required.

Movement trajectories shall support graphical interpolation without requiring continuous operational state changes at every rendering frame.

## 23. Coordinate and Measurement Standards

The simulation shall use standardized engineering units.

| Quantity | Standard Unit |
|---|---|
| Distance | Meter |
| Position | Meter |
| Mass | Kilogram |
| Time | Millisecond |
| Velocity | Meter per second |
| Acceleration | Meter per second squared |
| Rotation | Radian |
| Angular velocity | Radian per second |
| Productivity | Moves per hour |
| Capacity | TEU |
| Temperature | Degree Celsius |

The coordinate system shall use a right-handed Y-up convention.

- X and Z represent horizontal coordinates.
- Y represents vertical elevation.

Equipment-specific coordinate conventions shall be explicitly documented.

## 24. Operational Constraint Modeling

The simulation shall represent configurable operational constraints.

Examples:

- Equipment availability.
- Yard capacity.
- Container stacking rules.
- Transfer position availability.
- Equipment operating ranges.
- Traffic capacity.
- Job dependencies.
- Resource conflicts.
- Equipment compatibility.
- Container type compatibility.

The initial implementation shall prioritize operational consistency rather than detailed physical collision simulation.

Geometric collision detection and more detailed physical models may be evaluated in later phases.

The simulation engine shall not be considered a certified physical equipment safety or control system.

## 25. Deterministic Random Number Generation

Stochastic behavior shall use a controlled pseudo-random number generator.

The simulation configuration shall support an explicit random seed.

Identical simulation inputs, engine versions, random seeds and execution policies shall produce equivalent deterministic results within the defined execution environment.

Uncontrolled use of Math.random shall be avoided in operational simulation logic.

Random generator state shall be included in resumable simulation snapshots when required.

## 26. Stochastic Modeling

The simulation shall progressively support configurable probability distributions.

Potential distributions:

- Uniform distribution.
- Normal distribution.
- Log-normal distribution.
- Exponential distribution.
- Triangular distribution.
- Empirical distribution.

Potential applications:

- Vessel arrival variability.
- External truck arrival patterns.
- Equipment service duration.
- Equipment availability.
- Operational delays.
- Maintenance events.
- Transportation duration.

Distribution parameters shall be validated against their intended operational meaning.

Negative or otherwise invalid sampled durations shall be prevented through appropriate distribution selection or explicit validation.

Operational probability distributions shall be calibrated using representative data when available.

## 27. Virtual TOS Architecture

The Virtual TOS shall represent operational planning and dispatching intelligence.

Responsibilities may include:

- Job generation.
- Equipment assignment.
- Container destination selection.
- Yard allocation.
- Transportation dispatching.
- Job prioritization.
- Operational planning.
- Work queue management.
- Strategy evaluation.

The Virtual TOS shall communicate with the simulation engine through explicit commands, events and state queries.

The Virtual TOS shall not directly manipulate internal simulation state.

The simulation engine shall validate requested operational actions.

Planning and dispatching strategies shall be replaceable to support comparative experimentation.

## 28. Container Inventory Consistency

Container inventory shall remain an authoritative domain responsibility.

Each active container shall have one valid operational location at any given simulation timestamp.

Possible location categories:

- Vessel position.
- STS spreader.
- Terminal truck.
- RTG spreader.
- Yard position.
- Gate processing area.
- External terminal boundary.

Container transfers shall update source and destination ownership consistently.

The simulation shall prevent duplicate container ownership.

Invalid inventory transitions shall be rejected and recorded.

## 29. Scenario Architecture

A simulation scenario shall define the operational environment and execution conditions.

Scenario configuration may include:

- Terminal layout.
- Vessel schedules.
- Initial container inventory.
- Equipment fleet.
- Equipment specifications.
- Yard configuration.
- Gate configuration.
- Operational rules.
- Job generation policies.
- Probability distributions.
- Random seed.
- Simulation duration.
- Warm-up period.
- Metrics configuration.
- Termination conditions.

Scenario definitions shall remain independent of graphical rendering.

Scenario configuration shall be validated before initialization.

## 30. Simulation Termination Conditions

Simulation execution may terminate when:

- The configured simulation duration is reached.
- All required operational jobs are completed.
- A configured event count is reached.
- A scenario-specific completion condition is satisfied.
- An authorized stop command is received.
- An unrecoverable simulation error occurs.

An empty event queue shall be evaluated against scenario completion criteria.

An empty event queue with unfinished operational jobs may indicate a stalled scenario rather than successful completion.

## 31. Simulation Metrics

The simulation engine shall collect operational metrics independently of presentation components.

Potential metrics:

| Metric | Description |
|---|---|
| Gross STS Productivity | Container moves per defined gross operating hour |
| Net STS Productivity | Container moves per defined net operating hour |
| RTG Productivity | Yard handling moves per operating hour |
| Truck Cycle Time | Duration of a defined transportation cycle |
| Equipment Utilization | Active equipment time relative to defined available time |
| Equipment Waiting Time | Time spent waiting for operational conditions |
| Yard Occupancy | Occupied capacity relative to configured capacity |
| Gate Throughput | Gate transactions per defined period |
| Vessel Turnaround Time | Duration between defined vessel arrival and departure milestones |
| Job Completion Rate | Completed jobs relative to defined job population |
| Queue Length | Number of waiting entities |
| Resource Availability | Available resource capacity over time |

Metric definitions shall explicitly identify:

- Measurement units.
- Observation intervals.
- Numerators and denominators.
- Included operational states.
- Excluded operational states.
- Warm-up treatment.
- Aggregation rules.

Operational metrics shall be validated before being used for comparative performance conclusions.

## 32. Event History and Observability

The simulation engine shall support operational event history.

Event records may include:

- Event identifier.
- Event type.
- Simulation timestamp.
- Sequence number.
- Source entity.
- Related job.
- Execution result.
- Correlation identifier.

Event history shall support:

- Operational diagnostics.
- Scenario analysis.
- Regression testing.
- Traceability.
- Future simulation replay.

Event retention shall be configurable to avoid uncontrolled memory consumption during large scenarios.

Complete replay capabilities shall require additional implementation and validation.

## 33. Simulation Snapshots

The simulation architecture shall support future state snapshot capabilities.

A resumable snapshot may contain:

- Engine version.
- Scenario configuration version.
- Simulation timestamp.
- Lifecycle state.
- Domain entity state.
- Resource reservations.
- Operational queues.
- Pending events.
- Event sequence state.
- Random generator state.
- Active movement trajectories.
- Metric accumulators.

Snapshots shall use serializable data contracts.

Snapshot compatibility shall be explicitly managed.

Restored execution shall be validated against uninterrupted execution.

## 34. Rendering Integration

The graphical rendering layer shall consume simulation state projections.

```mermaid
flowchart LR
    USER[User Controls]
    APP[Application Controller]
    ENGINE[Simulation Engine]
    STATE[State Projection]
    RENDER[Three.js Renderer]
    DASHBOARD[Operational Dashboard]

    USER --> APP
    APP -->|Commands| ENGINE
    ENGINE --> STATE
    STATE --> RENDER
    STATE --> DASHBOARD
```

The rendering layer may interpolate positions between simulation events.

The rendering layer shall not determine operational job completion.

Graphical frame rate shall not become the authoritative simulation clock.

The simulation engine shall remain executable without Three.js.

## 35. Headless Execution Architecture

The simulation engine shall support execution in a Node.js environment without browser dependencies.

Headless execution may support:

- Automated scenario validation.
- Operational benchmarking.
- Statistical analysis.
- Multiple scenario comparisons.
- Monte Carlo experimentation.
- Optimization algorithms.
- Future enterprise simulation services.

The same operational engine shall be used for interactive and headless execution.

Differences in execution pacing shall not intentionally alter operational behavior.

## 36. Parallel Execution Strategy

The initial simulation engine shall use a single authoritative event execution sequence.

Future parallel execution may include:

- Browser Web Workers.
- Node.js Worker Threads.
- Independent scenario workers.
- Distributed scenario execution.
- Batch processing services.

Independent scenario parallelism shall be preferred before introducing parallel processing of events within a single scenario.

Concurrent event processing shall require explicit deterministic synchronization and resource consistency mechanisms.

## 37. Digital Twin Evolution

Future digital twin capabilities may introduce external operational data.

Potential data sources:

- Terminal Operating Systems.
- Equipment Control Systems.
- Equipment telemetry.
- Operational event streams.
- Container inventory.
- Vessel schedules.
- Equipment availability.

External data shall enter through dedicated integration adapters.

Live operational state and hypothetical simulation state shall remain distinguishable.

Historical replay, predictive simulation and live visualization shall use explicitly defined synchronization policies.

## 38. Proposed Repository Structure

The simulation engine shall evolve within the existing engine directory.

```text
engine/
├── core/
│   ├── SimulationClock.ts
│   ├── SimulationController.ts
│   ├── SimulationConfig.ts
│   └── SimulationState.ts
├── entities/
│   ├── container/
│   ├── equipment/
│   ├── terminal/
│   ├── vessel/
│   └── yard/
├── events/
│   ├── SimulationEvent.ts
│   ├── EventDispatcher.ts
│   └── EventBus.ts
├── scheduler/
│   ├── EventScheduler.ts
│   └── PriorityEventQueue.ts
├── physics/
│   ├── Position3D.ts
│   ├── MovementModel.ts
│   └── Trajectory.ts
├── simulation/
│   ├── SimulationEngine.ts
│   └── SimulationRunner.ts
├── resources/
├── random/
├── metrics/
├── scenarios/
└── validation/
```

The existing directory structure shall be preserved where applicable.

Additional directories and files represent proposed future implementations.

## 39. Testing Strategy

The simulation engine shall be validated through automated tests.

Testing categories:

- Simulation clock tests.
- Event ordering tests.
- Event cancellation tests.
- Lifecycle transition tests.
- Resource allocation tests.
- Queue management tests.
- Equipment state machine tests.
- Movement duration tests.
- Inventory consistency tests.
- Random generator reproducibility tests.
- Scenario execution tests.
- Snapshot restoration tests.
- Headless execution tests.
- Operational regression tests.
- Performance benchmarks.

Tests shall distinguish functional correctness from statistical model calibration.

## 40. Deterministic Scenario Validation

A deterministic regression scenario shall define:

- Fixed scenario configuration.
- Fixed initial operational state.
- Fixed random seed.
- Fixed simulation engine version.
- Fixed event ordering policy.
- Expected operational outcomes.

Repeated executions shall be compared using appropriate state and metric assertions.

Rendering performance and execution pacing shall not change the expected operational results.

## 41. Implementation Strategy

### Phase 1 — Core Contracts

- Simulation configuration.
- Domain identifiers.
- Engineering units.
- Simulation lifecycle contracts.
- Event contracts.

### Phase 2 — Simulation Core

- Simulation clock.
- Priority event queue.
- Event scheduler.
- Event dispatcher.
- Simulation controller.

### Phase 3 — Operational Resources

- Resource manager.
- Reservation management.
- Operational queues.
- Capacity constraints.

### Phase 4 — Equipment Behavior

- Equipment state machines.
- Movement models.
- Operational job execution.
- Equipment-specific behavior.

### Phase 5 — Operational Workflows

- Vessel discharge.
- Vessel loading.
- Yard transportation.
- Yard stacking.
- Container relocation.
- Gate receiving.
- Gate delivery.

### Phase 6 — Operational Intelligence

- Virtual TOS.
- Dispatching strategies.
- Planning strategies.
- Operational metrics.

### Phase 7 — Advanced Simulation

- Stochastic scenarios.
- Headless execution.
- Scenario comparison.
- Snapshot restoration.
- Parallel scenario execution.
- Optimization.

Implementation phases may overlap with graphical development sprints.

Core contracts should be introduced early enough to prevent graphical models from becoming authoritative operational entities.

## 42. Consequences

### 42.1 Positive Consequences

- Independent operational simulation architecture.
- Deterministic scenario execution.
- Efficient event-driven coordination.
- Flexible equipment behavior.
- Configurable operational rules.
- Independent graphical visualization.
- Accelerated simulation capabilities.
- Headless execution capabilities.
- Automated operational validation.
- Support for future optimization.
- Support for future digital twin integration.

### 42.2 Negative Consequences

- Custom simulation engine development effort.
- Increased architectural complexity.
- Equipment behavior validation requirements.
- Explicit event synchronization requirements.
- Operational model calibration requirements.
- Additional testing and benchmarking effort.
- Potential memory consumption from event history and snapshots.

### 42.3 Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Non-deterministic execution | Explicit event ordering and seeded randomness |
| Rendering and simulation coupling | Framework-independent engine |
| Resource allocation conflicts | Central resource management |
| Invalid inventory state | Domain invariants and controlled transfers |
| Zero-time execution loops | Event execution safeguards |
| Scenario deadlock | Progress monitoring and dependency diagnostics |
| Excessive memory consumption | Configurable history retention |
| Unrealistic operational results | Model calibration and scenario validation |
| Performance limitations | Representative benchmarks |
| Excessive model complexity | Incremental fidelity improvements |
| Inconsistent metrics | Explicit metric definitions |

## 43. Acceptance Criteria

| ID | Acceptance Criterion | Initial Status |
|---|---|---|
| AC-001 | Framework-independent engine contracts defined | Pending |
| AC-002 | Simulation clock implemented | Pending |
| AC-003 | Priority event queue implemented | Pending |
| AC-004 | Deterministic event ordering validated | Pending |
| AC-005 | Event scheduler implemented | Pending |
| AC-006 | Simulation lifecycle validated | Pending |
| AC-007 | Resource allocation validated | Pending |
| AC-008 | Equipment state machines validated | Pending |
| AC-009 | Movement duration models validated | Pending |
| AC-010 | Container inventory consistency validated | Pending |
| AC-011 | Seeded randomness validated | Pending |
| AC-012 | Simulation speed control validated | Pending |
| AC-013 | Headless execution validated | Pending |
| AC-014 | Rendering independence validated | Pending |
| AC-015 | Operational scenario execution validated | Pending |
| AC-016 | Operational metrics validated | Pending |
| AC-017 | Virtual TOS integration validated | Pending |
| AC-018 | Snapshot restoration validated | Pending |
| AC-019 | Simulation performance benchmarks established | Pending |
| AC-020 | Deterministic regression scenarios validated | Pending |

Acceptance status shall be updated according to implementation and testing evidence.

## 44. Architecture Review Triggers

This decision shall be reviewed if:

- Operational simulation requirements cannot be represented adequately.
- Simulation performance fails validated requirements.
- Deterministic execution cannot be maintained.
- Resource management becomes excessively complex.
- Equipment behavior requires a different modeling approach.
- Physical simulation requirements increase significantly.
- Distributed execution becomes mandatory.
- External simulation frameworks provide demonstrable benefits.
- Digital twin integration introduces incompatible requirements.
- Model calibration identifies significant architectural limitations.

Significant changes to the primary simulation methodology shall require a new Architecture Decision Record.

## 45. Related Documents

- [Project Overview](../architecture/01-project-overview.md)
- [Software Architecture](../architecture/02-software-architecture.md)
- [Architecture Principles](../architecture/03-architecture-principles.md)
- [Repository Structure](../architecture/04-repository-structure.md)
- [Technology Stack](../architecture/05-technology-stack.md)
- [Development Standards](../architecture/06-development-standards.md)
- [ADR-001 — Technology Stack](ADR-001-technology-stack.md)
- [ADR-006 — 3D Rendering Engine](ADR-006-3d-rendering-engine.md)
- [Simulation Engine](../simulation/simulation-engine.md)
- [Terminal Model](../simulation/terminal-model.md)
- [Equipment Model](../simulation/equipment-model.md)

## 46. Decision Summary

RPTS shall adopt a hybrid simulation architecture combining Discrete Event Simulation, equipment state machines, kinematic movement models, deterministic stochastic behavior and operational resource management.

The simulation engine shall remain independent of graphical rendering and application frameworks.

This architectural decision establishes the operational foundation for container terminal simulation, training, planning, productivity analysis, scenario experimentation, optimization and future digital twin capabilities.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Architecture Decision Record — ADR-005
