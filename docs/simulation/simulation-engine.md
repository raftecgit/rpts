# RAFTEC Port Terminal Simulator

## Simulation Engine Architecture

| Attribute | Description |
|---|---|
| Document ID | RPTS-SIM-001 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Simulation Engine Architecture |
| Version | 1.0 |
| Application Version | 0.1.0 |
| Status | Draft |
| Implementation Status | Planned |
| Classification | Proprietary |

## 1. Introduction

The RPTS Simulation Engine is the central computational component of the RAFTEC Port Terminal Simulator.

The engine shall reproduce container terminal operational behavior through configurable entities, discrete events, operational state machines, resource allocation, movement models and stochastic processes.

The Simulation Engine shall remain independent of graphical rendering, user interface frameworks, external integrations and infrastructure services.

## 2. Purpose

This document defines:

- Simulation architecture.
- Execution methodology.
- Core engine components.
- Simulation lifecycle.
- Event processing contracts.
- Entity management.
- Resource management.
- Operational state machines.
- Movement modeling.
- Random number generation.
- Scenario execution.
- Metrics collection.
- State persistence.
- Deterministic execution.
- Rendering integration.
- Virtual TOS integration.
- Verification strategy.
- Implementation roadmap.

## 3. Architectural Objectives

| ID | Objective |
|---|---|
| SEO-001 | Maintain independent simulation execution. |
| SEO-002 | Support deterministic operational scenarios. |
| SEO-003 | Support configurable stochastic behavior. |
| SEO-004 | Support modular equipment behavior. |
| SEO-005 | Maintain authoritative operational state. |
| SEO-006 | Support accelerated simulation execution. |
| SEO-007 | Support headless scenario processing. |
| SEO-008 | Support scalable entity management. |
| SEO-009 | Support operational performance measurement. |
| SEO-010 | Support future scenario experimentation. |
| SEO-011 | Maintain rendering-independent operational behavior. |
| SEO-012 | Support future external system integration. |

## 4. Simulation Methodology

The engine shall adopt a hybrid simulation architecture.

| Methodology | Responsibility |
|---|---|
| Discrete-Event Simulation | Authoritative event processing |
| Agent-Based Modeling | Individual entity behavior |
| Finite State Machines | Controlled operational transitions |
| Kinematic Modeling | Spatial movement representation |
| Stochastic Modeling | Configurable operational variability |
| Resource-Based Modeling | Shared resource allocation |
| Queueing Models | Waiting and service behavior |
| Deterministic Replay | Reproducible execution |
| Monte Carlo Simulation | Future statistical experimentation |
| Optimization Modeling | Future strategy evaluation |

Discrete-event processing shall remain the primary execution methodology.

Continuous graphical movement shall be represented through trajectories and state interpolation rather than requiring authoritative state updates for every rendered frame.

## 5. Architectural Independence

The simulation core shall be implemented using TypeScript.

The core shall not directly depend on:

- Nuxt.
- Vue.
- Pinia.
- Three.js.
- Browser DOM.
- WebGL.
- MQTT clients.
- ActiveMQ clients.
- Database drivers.
- External TOS implementations.
- Infrastructure-specific services.

Platform-specific functionality shall be introduced through adapters.

## 6. Logical Architecture

```mermaid
flowchart TD
    APP[Application Controller]
    TOS[Virtual TOS]
    CMD[Command Interface]
    ENG[Simulation Engine]
    CLK[Simulation Clock]
    SCH[Event Scheduler]
    QUE[Priority Event Queue]
    DSP[Event Dispatcher]
    ENT[Entity Manager]
    RES[Resource Manager]
    FSM[State Machines]
    MOV[Movement Engine]
    RNG[Random Generator]
    RUL[Operational Rules]
    MET[Metrics Collector]
    SNP[Snapshot Manager]
    PRJ[State Projection]
    GFX[Three.js Renderer]

    APP --> CMD
    TOS --> CMD
    CMD --> ENG
    ENG --> CLK
    ENG --> SCH
    SCH --> QUE
    ENG --> DSP
    DSP --> ENT
    DSP --> RES
    DSP --> FSM
    DSP --> MOV
    DSP --> RNG
    DSP --> RUL
    ENG --> MET
    ENG --> SNP
    ENG --> PRJ
    PRJ --> GFX
```

## 7. Core Components

| Component | Responsibility |
|---|---|
| SimulationEngine | Coordinate authoritative execution |
| SimulationController | Manage execution lifecycle |
| SimulationClock | Maintain simulation time |
| EventScheduler | Schedule and cancel events |
| PriorityEventQueue | Maintain deterministic event ordering |
| EventDispatcher | Route events to registered handlers |
| EntityManager | Maintain authoritative entity state |
| ResourceManager | Manage reservations and resource availability |
| StateMachine | Validate operational transitions |
| MovementEngine | Calculate movement trajectories and durations |
| OperationalRules | Evaluate simulation constraints |
| RandomGenerator | Produce deterministic random sequences |
| DistributionFactory | Generate configured statistical samples |
| MetricsCollector | Collect operational and execution metrics |
| SnapshotManager | Serialize and restore compatible state |
| ReplayEngine | Reproduce compatible recorded inputs |
| ScenarioManager | Validate and initialize scenarios |
| StateProjection | Expose read-only state representations |

## 8. Simulation Time Model

The engine shall distinguish three time domains.

| Time Domain | Description |
|---|---|
| Wall-Clock Time | Actual elapsed execution time |
| Simulation Time | Authoritative modeled operational time |
| Rendering Time | Graphical frame progression |

Simulation time shall use non-negative safe integer milliseconds.

```typescript
export type SimulationTimeMs = number
```

The Simulation Clock shall enforce:

- Monotonic advancement during normal execution.
- Explicit initialization.
- Controlled reset.
- Deterministic advancement.
- Independence from rendering frequency.
- Independence from system clock adjustments.

Simulation time shall only move backward through explicit reset or compatible snapshot restoration.

Calendar dates may be derived from a configured scenario epoch.

## 9. Simulation Lifecycle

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
    COMPLETED --> INITIALIZING: Reset
    STOPPED --> INITIALIZING: Reset
    FAILED --> INITIALIZING: Reset
```

| State | Description |
|---|---|
| CREATED | Engine instance created |
| INITIALIZING | Scenario validation and initialization |
| READY | Engine initialized and available |
| RUNNING | Event processing enabled |
| PAUSED | Authoritative time advancement suspended |
| STOPPED | Execution terminated by an authorized command |
| COMPLETED | Defined completion condition reached |
| FAILED | Execution terminated by an unrecoverable error |

Invalid lifecycle transitions shall be rejected.

## 10. Execution Modes

| Mode | Description |
|---|---|
| Interactive | User-controlled graphical simulation |
| Real-Time | Execution paced against wall-clock time |
| Accelerated | Execution using a configurable speed multiplier |
| Step | Process the next eligible event |
| Headless | Execute without graphical rendering |
| Batch | Execute multiple independent scenarios |
| Replay | Reproduce compatible recorded inputs |

The initial implementation shall prioritize interactive, step and headless execution.

Batch and replay capabilities shall be introduced progressively.

## 11. Simulation Speed

Proposed execution speed settings:

- 0.25x
- 0.5x
- 1x
- 2x
- 5x
- 10x
- 20x
- 50x
- 100x
- Maximum throughput

Speed multipliers shall affect execution pacing only.

They shall not change:

- Operational movement durations.
- Resource allocation rules.
- Event priorities.
- Random number sequences.
- Authoritative operational results.

Actual execution speed shall depend on workload and available computational resources.

## 12. Simulation Configuration

```typescript
export interface SimulationConfig {
  readonly scenarioId: string
  readonly schemaVersion: string
  readonly randomSeed: number
  readonly startTimeMs: number
  readonly durationMs: number
  readonly warmupDurationMs: number
  readonly executionMode: SimulationExecutionMode
  readonly speedMultiplier: number
  readonly collectMetrics: boolean
  readonly recordEventHistory: boolean
}
```

Configuration shall be validated before scenario initialization.

The engine shall reject unsupported schema versions and invalid configuration values.

Execution settings shall be separated from operational scenario parameters.

## 13. Event Model

Every scheduled simulation event shall contain an identifiable event envelope.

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

Event payloads shall be serializable.

The event catalog shall progressively introduce strongly typed payload contracts for supported event categories.

Event handlers shall not rely on graphical objects or browser-specific references.

## 14. Event Categories

| Category | Example Events |
|---|---|
| Simulation | SIMULATION_STARTED, SIMULATION_COMPLETED |
| Vessel | VESSEL_ARRIVED, VESSEL_DEPARTED |
| Container | CONTAINER_ACQUIRED, CONTAINER_TRANSFERRED |
| Yard | SLOT_RESERVED, CONTAINER_STACKED |
| Equipment | EQUIPMENT_ASSIGNED, EQUIPMENT_AVAILABLE |
| Movement | MOVEMENT_STARTED, MOVEMENT_COMPLETED |
| Transportation | TRANSPORT_STARTED, TRANSPORT_COMPLETED |
| Job | JOB_CREATED, JOB_ASSIGNED, JOB_COMPLETED |
| Resource | RESOURCE_REQUESTED, RESOURCE_RELEASED |
| Gate | TRUCK_ARRIVED, GATE_TRANSACTION_COMPLETED |
| Maintenance | MAINTENANCE_STARTED, MAINTENANCE_COMPLETED |
| Metrics | METRICS_SAMPLE_RECORDED |
| Scenario | SCENARIO_INITIALIZED, SCENARIO_COMPLETED |

The event catalog shall be maintained as a version-controlled contract.

## 15. Event Ordering

Events shall be ordered using the following deterministic keys:

1. Simulation timestamp.
2. Numerical priority.
3. Monotonically increasing sequence number.

Lower numerical priority values shall be processed first when timestamps are equal.

Sequence numbers shall resolve events with identical timestamps and priorities.

Events scheduled during handler execution shall be inserted into the pending queue using the same ordering rules.

Already processed events shall not be retroactively reordered.

## 16. Event Priority Queue

The initial priority queue implementation should use a binary min-heap or an equivalent validated structure.

Expected operations:

| Operation | Expected Complexity |
|---|---|
| Insert event | O(log n) |
| Retrieve next event | O(log n) |
| Inspect next event | O(1) |
| Inspect queue size | O(1) |

Efficient arbitrary event cancellation may require an auxiliary index or lazy cancellation strategy.

The final implementation shall be selected through correctness tests and representative benchmarks.

## 17. Event Scheduler

The Event Scheduler shall provide operations for:

- Scheduling an event.
- Scheduling an event after a delay.
- Cancelling a pending event.
- Inspecting the next event.
- Inspecting queue size.
- Clearing pending events during controlled reset.
- Validating event timestamps.
- Assigning deterministic sequence numbers.

Illustrative interface:

```typescript
export interface EventScheduler {
  schedule(event: ScheduledEventInput): string
  cancel(eventId: string): boolean
  peek(): SimulationEvent | undefined
  next(): SimulationEvent | undefined
  size(): number
  clear(): void
}
```

Events shall not be scheduled before the current authoritative simulation time.

The scheduler shall detect or limit uncontrolled same-timestamp event generation.

## 18. Event Dispatcher

The Event Dispatcher shall associate event types with registered handlers.

Event handlers shall:

- Validate applicable event payloads.
- Evaluate entity state.
- Evaluate operational constraints.
- Apply controlled state transitions.
- Schedule subsequent events.
- Update applicable metrics.
- Generate traceable operational notifications.

Authoritative state changes shall be performed through controlled engine operations.

Unexpected handler failures shall not silently continue with inconsistent state.

## 19. Simulation Execution Loop

The conceptual execution sequence shall be:

```text
INITIALIZE SCENARIO
        |
        v
VALIDATE INITIAL STATE
        |
        v
LOAD INITIAL EVENTS
        |
        v
INSPECT NEXT EVENT
        |
        v
ADVANCE SIMULATION CLOCK
        |
        v
DISPATCH EVENT
        |
        v
APPLY STATE TRANSITIONS
        |
        v
UPDATE METRICS
        |
        v
PUBLISH STATE PROJECTION
        |
        v
EVALUATE COMPLETION CONDITIONS
        |
        +------ Continue execution
        |
        +------ Complete or terminate
```

Headless execution shall avoid unnecessary graphical state publication.

Interactive execution shall publish state projections at controlled intervals.

The engine shall check execution limits before processing events beyond the configured simulation horizon.

## 20. Entity Management

The Entity Manager shall maintain authoritative simulation entities.

| Entity | Responsibility |
|---|---|
| Terminal | Terminal definition and operational areas |
| Berth | Vessel service location |
| Vessel | Vessel configuration and inventory |
| Container | Cargo attributes and ownership |
| YardBlock | Yard storage organization |
| YardSlot | Individual logical storage position |
| Equipment | Common equipment state |
| STS | Vessel handling equipment |
| RTG | Yard handling equipment |
| RMG | Future rail-mounted equipment |
| Truck | Internal or external transportation |
| AGV | Future automated transportation |
| Gate | Gate service resources |
| Job | Operational work definition |
| Resource | Reservable operational capacity |

Every entity shall have a unique internal identifier.

Entity relationships shall use stable identifiers rather than graphical object references.

## 21. Common Entity Contract

```typescript
export interface SimulationEntity {
  readonly id: string
  readonly entityType: string
  readonly createdAtSimulationTimeMs: number
}
```

Entity-specific configuration and runtime state shall be represented through separate contracts.

Configuration shall remain immutable during execution unless a documented command explicitly supports a change.

## 22. Authoritative State

The engine shall maintain a single authoritative operational state.

```text
Simulation State
├── Lifecycle State
├── Simulation Clock
├── Terminal State
├── Vessel State
├── Container Inventory
├── Equipment State
├── Resource Reservations
├── Operational Jobs
├── Pending Events
├── Random Generator State
└── Metrics State
```

The presentation layer shall receive read-only projections.

External adapters shall submit validated commands rather than directly modifying engine state.

## 23. Resource Management

The Resource Manager shall coordinate shared operational resources.

Examples include:

- Berths.
- Yard slots.
- Equipment availability.
- Truck transfer positions.
- Gate lanes.
- Traffic route segments.
- Maintenance locations.
- Future charging stations.

Resource capacity shall be configurable.

Reservations shall identify:

- Resource identifier.
- Requesting entity.
- Associated job.
- Requested capacity.
- Reservation status.
- Applicable simulation timestamp.

Conflicting reservations shall be rejected or queued according to documented policies.

## 24. Resource Lifecycle

```mermaid
stateDiagram-v2
    [*] --> AVAILABLE
    AVAILABLE --> RESERVED
    RESERVED --> OCCUPIED
    RESERVED --> AVAILABLE: Cancel
    OCCUPIED --> AVAILABLE: Release
    AVAILABLE --> UNAVAILABLE
    UNAVAILABLE --> AVAILABLE
```

This simplified lifecycle applies to exclusive resources.

Capacity-based resources may support multiple simultaneous reservations.

Resource availability shall be derived from configured capacity and active reservations.

## 25. Queue Management

The engine shall support configurable queue policies.

| Policy | Description |
|---|---|
| FIFO | First request processed first |
| Priority | Requests ordered by configured priority |
| Appointment | Requests evaluated using appointment windows |
| Compatibility | Requests filtered by resource compatibility |
| Proximity | Requests evaluated using modeled distance |
| Composite | Multiple documented criteria combined |

Every queue policy shall define deterministic tie-breaking behavior.

The initial implementation shall prioritize FIFO and explicit priority queues.

## 26. Equipment State Machines

Equipment behavior shall be represented using finite state machines.

Common operational states may include:

- OFFLINE
- AVAILABLE
- IDLE
- ASSIGNED
- MOVING
- WAITING
- OPERATING
- BLOCKED
- FAULT
- MAINTENANCE

Equipment-specific state machines shall extend common contracts.

State transitions shall identify:

- Current state.
- Triggering event.
- Applicable conditions.
- Next state.
- Resulting actions.
- Metric implications.

Invalid transitions shall be rejected.

## 27. Operational Jobs

Jobs shall represent identifiable operational work.

```typescript
export interface SimulationJob {
  readonly id: string
  readonly jobType: string
  readonly priority: number
  readonly containerId?: string
  readonly sourceLocationId?: string
  readonly destinationLocationId?: string
  readonly assignedEquipmentId?: string
  readonly createdAtSimulationTimeMs: number
}
```

Job lifecycle state shall be maintained separately or through an explicit immutable state representation.

Job completion shall require successful authoritative operational transitions.

## 28. Container Ownership

Every active container shall have exactly one authoritative ownership or location state.

Supported location categories may include:

- Vessel position.
- Yard position.
- Equipment ownership.
- Truck ownership.
- External terminal boundary.
- Configured transfer position.

Container transfers shall be implemented as controlled logical transactions.

A failed transfer shall not create duplicate container ownership.

Inventory consistency shall be verified through invariant tests.

## 29. Movement Model

The Movement Engine shall represent spatial movement independently of graphical rendering.

Initial coordinate conventions:

| Attribute | Convention |
|---|---|
| Coordinate System | Right-handed |
| Vertical Axis | Y |
| Horizontal Plane | X/Z |
| Distance | Meters |
| Time | Milliseconds |
| Speed | Meters per second |
| Acceleration | Meters per second squared |
| Rotation | Radians |
| Weight | Kilograms |

Initial movement models may use constant-speed trajectories.

More advanced acceleration and deceleration profiles may be introduced after the basic movement contracts have been validated.

## 30. Trajectory Contract

```typescript
export interface Position3D {
  readonly x: number
  readonly y: number
  readonly z: number
}

export interface MovementTrajectory {
  readonly id: string
  readonly entityId: string
  readonly startPosition: Position3D
  readonly endPosition: Position3D
  readonly startTimeMs: number
  readonly endTimeMs: number
  readonly movementModel: string
}
```

Trajectory calculations shall validate positions, durations and supported movement parameters.

The engine shall schedule authoritative movement completion events.

The renderer may calculate intermediate graphical positions from trajectory information.

## 31. Operational Rules

Operational rules shall represent configurable simulation constraints.

Examples include:

- Equipment compatibility.
- Yard slot compatibility.
- Container size compatibility.
- Storage capacity.
- Resource availability.
- Operational area restrictions.
- Job dependencies.
- Abstract equipment interference.
- Configured traffic capacity.
- Inventory consistency.

These rules shall represent simulation assumptions.

They shall not be treated as certified physical equipment safety or control systems.

## 32. Random Number Generation

The engine shall use an explicit seeded random number generator.

```typescript
export interface RandomGenerator {
  next(): number
  nextInt(min: number, max: number): number
  getState(): unknown
  restoreState(state: unknown): void
}
```

The selected algorithm shall have an identifiable version.

Authoritative simulation logic shall not directly use uncontrolled random number generation.

Random generator state shall be included in compatible simulation snapshots.

Independent random streams may be introduced for operational domains to improve scenario experimentation.

## 33. Probability Distributions

The engine shall progressively support:

| Distribution | Example Simulation Application |
|---|---|
| Constant | Fixed service duration |
| Uniform | Bounded operational variability |
| Normal | Calibrated operational measurements |
| Lognormal | Positive asymmetric service durations |
| Exponential | Arrival interval modeling |
| Triangular | Minimum, most likely and maximum estimates |
| Empirical | Observed operational datasets |

Distribution selection shall be based on documented assumptions or calibrated operational data.

Generated durations shall satisfy applicable non-negative and finite-value constraints.

Invalid distribution parameters shall be rejected.

## 34. Scenario Management

A scenario shall define the initial operational environment.

```text
Scenario Definition
├── Scenario Metadata
├── Terminal Configuration
├── Vessel Configuration
├── Initial Container Inventory
├── Equipment Configuration
├── Operational Demand
├── Resource Configuration
├── Operational Strategies
├── Probability Distributions
├── Random Seed
├── Simulation Duration
└── Metrics Configuration
```

Scenario definitions shall be versioned and validated.

Execution results shall identify the scenario version, engine version and random seed.

## 35. Simulation Completion Conditions

Supported completion conditions may include:

- Configured simulation duration reached.
- Defined operational workload completed.
- Configured number of jobs completed.
- Explicit stop command.
- Unrecoverable execution failure.

An empty event queue shall not automatically imply successful operational completion.

Unfinished jobs with no eligible future events shall be evaluated as potential stalled execution.

Completion reasons shall be recorded in the result summary.

## 36. Metrics Collection

The Metrics Collector shall calculate operational indicators from authoritative state transitions and events.

| Metric | Description |
|---|---|
| Completed Moves | Valid completed handling operations |
| Gross Productivity | Moves per defined gross operating hour |
| Net Productivity | Moves per defined net operating hour |
| Equipment Utilization | Productive duration ratio |
| Equipment Availability | Available duration ratio |
| Waiting Time | Recorded resource waiting duration |
| Queue Length | Number of pending resource requests |
| Yard Occupancy | Occupied capacity ratio |
| Truck Cycle Time | Duration between defined cycle events |
| Vessel Turnaround | Duration between defined vessel events |
| Event Throughput | Processed events per wall-clock second |
| Simulation Acceleration | Simulated time divided by wall-clock time |

Metric definitions shall identify applicable denominators, observation intervals and incomplete observations.

Time-weighted metrics shall be calculated from authoritative state durations rather than graphical frame counts.

## 37. Warm-Up Period

Scenarios may define an initial warm-up period.

The warm-up period shall allow applicable operational conditions to stabilize before selected performance measurements begin.

The engine shall distinguish:

- Total simulation duration.
- Warm-up duration.
- Measurement duration.
- Operational state at measurement start.

Warm-up completion shall not reset authoritative operational state.

Metric accumulators may be reset or segmented according to documented measurement policies.

## 38. Event History

The engine shall support configurable event history recording.

Recorded events may include:

- Event identifier.
- Event type.
- Simulation timestamp.
- Sequence number.
- Entity identifier.
- Correlation identifier.
- Processing result.
- Relevant state transition information.

Event history retention shall be configurable to control memory consumption.

History recording shall not alter authoritative simulation results.

## 39. Snapshot Management

A compatible simulation snapshot shall include:

- Snapshot schema version.
- Engine version.
- Scenario identifier and configuration reference.
- Simulation timestamp.
- Lifecycle information.
- Authoritative entity state.
- Resource reservations.
- Pending event queue.
- Event sequence counter.
- Random generator state.
- Active trajectories.
- Job state.
- Metrics accumulators.

Snapshots shall use serializable data contracts.

Graphical objects shall not be included.

Snapshot restoration shall validate compatibility before execution resumes.

## 40. Deterministic Replay

Replay shall reproduce supported execution using:

- Compatible engine version.
- Initial scenario configuration.
- Initial authoritative state.
- Random generator algorithm and seed.
- Ordered external inputs.
- Applicable recorded commands.

Replay verification shall compare canonical operational results.

External live telemetry shall require controlled recording before deterministic replay can be supported.

## 41. Rendering Integration

The graphical renderer shall consume simulation state projections.

```mermaid
flowchart LR
    ENG[Simulation Engine]
    STATE[Authoritative State]
    PROJ[State Projection]
    INT[Visual Interpolation]
    THREE[Three.js Renderer]
    VIEW[3D Viewport]

    ENG --> STATE
    STATE --> PROJ
    PROJ --> INT
    INT --> THREE
    THREE --> VIEW
```

Rendering responsibilities include:

- Visual entity creation.
- Graphical transformation.
- Movement interpolation.
- Camera management.
- Object selection.
- Equipment animation.
- Visual status indication.

The renderer shall not independently complete jobs, transfer containers or allocate resources.

## 42. Virtual TOS Integration

The Virtual TOS shall provide operational planning and dispatching capabilities.

```mermaid
flowchart LR
    TOS[Virtual TOS]
    CMD[Validated Commands]
    ENG[Simulation Engine]
    EVT[Operational Events]
    INV[Inventory Projection]

    TOS --> CMD
    CMD --> ENG
    ENG --> EVT
    EVT --> TOS
    ENG --> INV
    INV --> TOS
```

The Virtual TOS may:

- Generate operational jobs.
- Request equipment assignment.
- Request resource allocation.
- Apply configurable dispatching strategies.
- Evaluate inventory projections.
- Receive job completion notifications.

The Simulation Engine shall retain authority over operational execution and physical-state abstractions.

## 43. External Integration

External systems shall communicate through adapter interfaces.

Potential integrations include:

- External TOS.
- Equipment Control Systems.
- MQTT telemetry.
- Enterprise messaging.
- REST APIs.
- WebSocket streams.
- Operational datasets.

External integration shall not be required for standalone simulation execution.

Initial digital twin integration shall prioritize authorized read-only monitoring and visualization.

## 44. Execution Environments

| Environment | Intended Responsibility |
|---|---|
| Browser Main Thread | Initial interactive execution |
| Browser Web Worker | Isolated simulation processing |
| Node.js | Headless execution |
| Node.js Worker Threads | Future parallel independent scenarios |
| Distributed Workers | Future large-scale experimentation |

The initial engine shall maintain a single authoritative event processing sequence per simulation instance.

Parallel independent scenarios shall be preferred before considering parallel event processing within a single scenario.

## 45. Performance Architecture

The engine shall progressively evaluate:

- Efficient event queue structures.
- Indexed entity lookup.
- Controlled event history retention.
- Incremental metric calculation.
- Compact state projections.
- Configurable projection frequency.
- Efficient resource indexing.
- Reduced unnecessary object allocation.
- Worker-based execution.
- Independent scenario parallelism.

Optimization shall preserve deterministic behavior and operational correctness.

Performance decisions shall be validated through representative benchmarks.

## 46. Proposed Repository Structure

```text
engine/
├── core/
│   ├── SimulationClock.ts
│   ├── SimulationConfig.ts
│   ├── SimulationController.ts
│   └── SimulationState.ts
│
├── entities/
│   ├── container/
│   ├── equipment/
│   ├── terminal/
│   ├── vessel/
│   └── yard/
│
├── events/
│   ├── SimulationEvent.ts
│   ├── EventCatalog.ts
│   ├── EventDispatcher.ts
│   └── EventBus.ts
│
├── scheduler/
│   ├── EventScheduler.ts
│   └── PriorityEventQueue.ts
│
├── physics/
│   ├── Position3D.ts
│   ├── MovementModel.ts
│   └── Trajectory.ts
│
├── resources/
│   ├── Resource.ts
│   ├── ResourceManager.ts
│   └── ResourceReservation.ts
│
├── random/
│   ├── RandomGenerator.ts
│   └── DistributionFactory.ts
│
├── metrics/
│   ├── MetricsCollector.ts
│   └── SimulationMetrics.ts
│
├── scenarios/
│   ├── ScenarioDefinition.ts
│   ├── ScenarioManager.ts
│   └── ScenarioValidator.ts
│
├── snapshots/
│   ├── SimulationSnapshot.ts
│   └── SnapshotManager.ts
│
├── replay/
│   └── ReplayEngine.ts
│
├── validation/
│   ├── EntityValidator.ts
│   └── StateValidator.ts
│
└── simulation/
    ├── SimulationEngine.ts
    └── SimulationRunner.ts
```

This structure represents the proposed implementation target.

Directories and source files shall be introduced incrementally according to development requirements.

## 47. Testing Architecture

```text
tests/
├── unit/
│   └── engine/
│       ├── core/
│       ├── events/
│       ├── scheduler/
│       ├── entities/
│       ├── resources/
│       ├── physics/
│       ├── random/
│       └── metrics/
│
├── integration/
│   ├── simulation/
│   ├── equipment/
│   ├── workflows/
│   └── virtual-tos/
│
└── e2e/
    ├── visualization/
    ├── scenarios/
    └── application/
```

Testing shall prioritize operational correctness, deterministic execution and authoritative state invariants.

## 48. Core Acceptance Criteria

| ID | Acceptance Criterion |
|---|---|
| SE-AC-001 | Engine executes independently of Nuxt and Three.js. |
| SE-AC-002 | Simulation clock advances monotonically. |
| SE-AC-003 | Events execute in deterministic order. |
| SE-AC-004 | Invalid event timestamps are rejected. |
| SE-AC-005 | Identical seeds reproduce compatible random sequences. |
| SE-AC-006 | Invalid entity identifiers are rejected. |
| SE-AC-007 | Conflicting resource reservations are prevented. |
| SE-AC-008 | Container ownership remains consistent. |
| SE-AC-009 | Invalid equipment state transitions are rejected. |
| SE-AC-010 | Simulation can pause and resume. |
| SE-AC-011 | Simulation supports single-event execution. |
| SE-AC-012 | Simulation supports headless execution. |
| SE-AC-013 | Scenario completion conditions are enforced. |
| SE-AC-014 | Operational metrics are derived from authoritative events. |
| SE-AC-015 | Rendering frequency does not affect simulation outcomes. |
| SE-AC-016 | Compatible snapshots restore authoritative state. |
| SE-AC-017 | Compatible replay produces equivalent canonical results. |
| SE-AC-018 | Invalid scenario configurations are rejected. |
| SE-AC-019 | Independent scenarios maintain isolated state. |
| SE-AC-020 | Defined stalled execution conditions are identifiable. |

All engine-specific acceptance criteria remain pending implementation and verification.

## 49. Implementation Roadmap

| Phase | Components |
|---|---|
| SE-01 | Core contracts and simulation clock |
| SE-02 | Event model and priority queue |
| SE-03 | Event scheduler and dispatcher |
| SE-04 | Simulation lifecycle and execution loop |
| SE-05 | Entity management |
| SE-06 | Resource management |
| SE-07 | Equipment state machines |
| SE-08 | Movement and trajectory models |
| SE-09 | Random generation and distributions |
| SE-10 | Scenario initialization |
| SE-11 | Operational workflow execution |
| SE-12 | Metrics collection |
| SE-13 | Rendering state projections |
| SE-14 | Headless execution and benchmarks |
| SE-15 | Snapshots and restoration |
| SE-16 | Deterministic replay |
| SE-17 | Worker-based execution |
| SE-18 | Batch experimentation |

Foundational contracts may be introduced before the dedicated Simulation Engine sprint.

## 50. Architectural Risks

| Risk | Mitigation |
|---|---|
| Rendering and simulation coupling | Enforce framework-independent engine contracts |
| Non-deterministic event processing | Use explicit ordering and sequence numbers |
| Uncontrolled memory growth | Configure history retention and resource lifecycle |
| Invalid inventory transitions | Implement authoritative ownership invariants |
| Resource deadlocks | Introduce reservation policies and diagnostics |
| Excessive main-thread workload | Evaluate worker-based execution |
| Unrealistic operational parameters | Document assumptions and calibrate models |
| Incompatible snapshots | Maintain versioned serialization contracts |
| Uncontrolled event generation | Validate scheduling and execution limits |
| Misinterpretation of simulation results | Record assumptions and validation limitations |

## 51. Architecture Constraints

The following constraints shall remain mandatory:

- The simulation core shall remain framework-independent.
- Simulation time shall remain authoritative.
- Event ordering shall remain deterministic.
- Operational state shall have a single authoritative owner.
- Rendering shall remain a state consumer.
- External integrations shall use validated contracts.
- Random behavior shall use controlled generators.
- Resource ownership shall remain consistent.
- Metrics shall follow documented definitions.
- Simulation assumptions shall remain identifiable.

## 52. Related Documents

- [Software Architecture](../architecture/02-software-architecture.md)
- [Architecture Principles](../architecture/03-architecture-principles.md)
- [Development Standards](../architecture/06-development-standards.md)
- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md)
- [ADR-006 — 3D Rendering Engine](../adr/ADR-006-3d-rendering-engine.md)
- [Functional Requirements](../requirements/functional-requirements.md)
- [Non-Functional Requirements](../requirements/non-functional-requirements.md)
- [Terminal Model](terminal-model.md)
- [Equipment Model](equipment-model.md)

## 53. Conclusion

The RPTS Simulation Engine establishes the computational foundation for operational terminal simulation, performance analysis, scenario experimentation and future digital twin capabilities.

Its architecture shall prioritize independence, deterministic execution, modularity, operational consistency, extensibility and measurable performance.

The engine shall evolve incrementally through validated operational models, automated testing and controlled architectural decisions.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Simulation Engine Architecture — RPTS-SIM-001
