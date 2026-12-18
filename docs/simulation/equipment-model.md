# RAFTEC Port Terminal Simulator

## Equipment Model Architecture

| Attribute | Description |
|---|---|
| Document ID | RPTS-SIM-003 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Equipment Model Architecture |
| Version | 1.0 |
| Application Version | 0.1.0 |
| Status | Draft |
| Implementation Status | Planned |
| Classification | Proprietary |

## 1. Introduction

The Equipment Model defines the common architecture for representing container terminal equipment within the RAFTEC Port Terminal Simulator.

The model shall support configurable equipment entities, operational behavior, state machines, movement abstractions, resource allocation, job execution, performance measurement and graphical representation.

Equipment behavior shall remain independent of graphical rendering and external equipment control systems.

## 2. Purpose

This document establishes the architectural foundation for:

- Common equipment contracts.
- Equipment configuration.
- Equipment runtime state.
- Equipment capabilities.
- Operational state machines.
- Equipment movement abstractions.
- Job execution.
- Container handling.
- Resource allocation.
- Availability and maintenance.
- Performance measurement.
- Graphical representation.
- Virtual TOS integration.
- Future telemetry integration.
- Future digital twin capabilities.

## 3. Architectural Objectives

| ID | Objective |
|---|---|
| EMO-001 | Establish reusable equipment contracts. |
| EMO-002 | Maintain rendering-independent equipment behavior. |
| EMO-003 | Support configurable equipment characteristics. |
| EMO-004 | Support multiple equipment types. |
| EMO-005 | Maintain authoritative operational state. |
| EMO-006 | Support deterministic equipment behavior. |
| EMO-007 | Support configurable operational variability. |
| EMO-008 | Maintain container ownership consistency. |
| EMO-009 | Support equipment productivity measurement. |
| EMO-010 | Support equipment availability modeling. |
| EMO-011 | Support graphical and headless execution. |
| EMO-012 | Support future telemetry integration. |
| EMO-013 | Support future equipment automation studies. |
| EMO-014 | Support modular equipment extensions. |

## 4. Equipment Classification

| Code | Equipment Type | Implementation Priority |
|---|---|---|
| STS | Ship-to-Shore Crane | Initial |
| RTG | Rubber-Tyred Gantry Crane | Initial |
| TT | Terminal Truck | Initial |
| ET | External Truck | Planned |
| RMG | Rail-Mounted Gantry Crane | Future |
| ASC | Automated Stacking Crane | Future |
| AGV | Automated Guided Vehicle | Future |
| RS | Reach Stacker | Future |
| ECH | Empty Container Handler | Future |
| SC | Straddle Carrier | Future |

Equipment classifications shall use stable internal identifiers.

Additional equipment types shall be introduced without requiring changes to unrelated equipment modules.

## 5. Logical Architecture

```mermaid
flowchart TD
    CFG[Equipment Configuration]
    FAC[Equipment Factory]
    REG[Equipment Registry]
    ENT[Equipment Entity]
    FSM[Equipment State Machine]
    BEH[Equipment Behavior]
    MOV[Movement Model]
    JOB[Job Manager]
    RES[Resource Manager]
    ENG[Simulation Engine]
    MET[Metrics Collector]
    PRJ[State Projection]
    GFX[Equipment Renderer]
    TOS[Virtual TOS]

    CFG --> FAC
    FAC --> ENT
    ENT --> REG
    ENT --> FSM
    ENT --> BEH
    BEH --> MOV
    BEH --> JOB
    BEH --> RES
    FSM --> ENG
    BEH --> ENG
    TOS --> ENG
    ENG --> MET
    ENG --> PRJ
    PRJ --> GFX
```

## 6. Equipment Architectural Layers

| Layer | Responsibility |
|---|---|
| Configuration | Static equipment characteristics |
| Domain | Identity and authoritative equipment state |
| Behavior | Operational state transitions |
| Movement | Simulated spatial trajectories |
| Resource | Reservations and compatibility |
| Metrics | Operational performance measurement |
| Presentation | Graphical representation |
| Integration | External data adapters |

Each layer shall maintain explicit responsibilities and dependency boundaries.

## 7. Equipment Identity

Every equipment instance shall have a stable internal identifier.

Illustrative equipment identifiers:

```text
STS-001
STS-002
RTG-001
RTG-002
TT-001
TT-002
RMG-001
AGV-001
```

Internal identifiers shall remain independent of manufacturer serial numbers and external system identifiers.

External identifiers may be maintained through integration mappings.

## 8. Common Equipment Types

```typescript
export type EquipmentType =
  | 'STS'
  | 'RTG'
  | 'RMG'
  | 'ASC'
  | 'TERMINAL_TRUCK'
  | 'EXTERNAL_TRUCK'
  | 'AGV'
  | 'REACH_STACKER'
  | 'EMPTY_CONTAINER_HANDLER'
  | 'STRADDLE_CARRIER'
```

Equipment type extensions shall follow documented compatibility and versioning policies.

## 9. Equipment Configuration

```typescript
export interface EquipmentConfig {
  readonly id: string
  readonly type: EquipmentType
  readonly name: string
  readonly manufacturer?: string
  readonly model?: string
  readonly operatingAreaIds: readonly string[]
  readonly capabilities: EquipmentCapabilities
  readonly initialPosition: Position3D
  readonly initialRotationYRad: number
}
```

Configuration shall remain separate from mutable operational state.

Equipment configuration shall be validated before scenario initialization.

## 10. Equipment Capabilities

```typescript
export interface EquipmentCapabilities {
  readonly supportedContainerTypeIds: readonly string[]
  readonly supportedJobTypes: readonly string[]
  readonly modeledCapacityKg?: number
  readonly supportsContainerHandling: boolean
  readonly supportsContainerTransportation: boolean
}
```

Capabilities shall support simulation compatibility checks.

Configured capabilities shall represent modeled characteristics rather than certified equipment operating limits.

## 11. Equipment Dimensions

```typescript
export interface EquipmentDimensions {
  readonly lengthM: number
  readonly widthM: number
  readonly heightM: number
}
```

Graphical dimensions may be derived from manufacturer reference data or synthetic demonstration configurations.

Operational envelopes shall be defined separately from visual geometry.

## 12. Equipment Runtime State

```typescript
export interface EquipmentState {
  readonly equipmentId: string
  readonly operationalState: EquipmentOperationalState
  readonly position: Position3D
  readonly rotationYRad: number
  readonly assignedJobId?: string
  readonly carriedContainerIds: readonly string[]
  readonly lastTransitionTimeMs: number
}
```

Runtime state shall be maintained by the Simulation Engine.

Presentation components shall consume read-only projections.

## 13. Equipment Operational States

```typescript
export type EquipmentOperationalState =
  | 'OFFLINE'
  | 'AVAILABLE'
  | 'IDLE'
  | 'ASSIGNED'
  | 'MOVING'
  | 'WAITING'
  | 'OPERATING'
  | 'BLOCKED'
  | 'FAULT'
  | 'MAINTENANCE'
```

Equipment-specific behavior may introduce additional internal substates.

Common operational states shall remain suitable for consolidated dashboards.

## 14. Equipment State Machine

```mermaid
stateDiagram-v2
    [*] --> OFFLINE
    OFFLINE --> AVAILABLE
    AVAILABLE --> IDLE
    IDLE --> ASSIGNED
    ASSIGNED --> MOVING
    ASSIGNED --> OPERATING
    MOVING --> OPERATING
    MOVING --> WAITING
    WAITING --> MOVING
    WAITING --> OPERATING
    OPERATING --> IDLE: Job completed
    OPERATING --> WAITING
    OPERATING --> BLOCKED
    BLOCKED --> WAITING
    IDLE --> MAINTENANCE
    MAINTENANCE --> AVAILABLE
    OPERATING --> FAULT
    MOVING --> FAULT
    FAULT --> MAINTENANCE
    AVAILABLE --> OFFLINE
```

This diagram represents a common conceptual lifecycle.

Equipment-specific state machines shall define their supported transitions and recovery behavior.

## 15. Equipment State Transition Contract

```typescript
export interface EquipmentStateTransition {
  readonly equipmentId: string
  readonly previousState: EquipmentOperationalState
  readonly nextState: EquipmentOperationalState
  readonly simulationTimeMs: number
  readonly eventId: string
  readonly reason?: string
}
```

State transitions shall be traceable to authoritative simulation events.

Invalid transitions shall be rejected.

## 16. Equipment Factory

The Equipment Factory shall create equipment instances from validated configuration.

Factory responsibilities shall include:

- Equipment type resolution.
- Configuration validation.
- Initial state creation.
- Behavior registration.
- Capability registration.
- Resource association.
- Metrics initialization.

Graphical model creation shall remain the responsibility of a separate rendering factory.

## 17. Equipment Registry

The Equipment Registry shall maintain indexed references to registered equipment entities.

Illustrative interface:

```typescript
export interface EquipmentRegistry {
  register(equipment: EquipmentEntity): void
  getById(id: string): EquipmentEntity | undefined
  getByType(type: EquipmentType): readonly EquipmentEntity[]
  getAll(): readonly EquipmentEntity[]
  remove(id: string): boolean
}
```

Equipment registration shall prevent duplicate identifiers.

Equipment removal shall respect active jobs, resource reservations and container ownership.

## 18. Equipment Behavior

Equipment behavior shall define the operational logic associated with each equipment type.

Illustrative contract:

```typescript
export interface EquipmentBehavior {
  readonly equipmentType: EquipmentType

  canAcceptJob(
    state: EquipmentState,
    job: EquipmentJob
  ): boolean

  handleEvent(
    event: SimulationEvent,
    context: EquipmentExecutionContext
  ): void
}
```

Behavior implementations shall use controlled Simulation Engine operations.

Equipment behavior shall not directly manipulate graphical objects.

## 19. Equipment Job Model

```typescript
export interface EquipmentJob {
  readonly id: string
  readonly jobType: string
  readonly priority: number
  readonly containerIds: readonly string[]
  readonly sourceLocationId: string
  readonly destinationLocationId: string
  readonly assignedEquipmentId?: string
  readonly createdAtSimulationTimeMs: number
}
```

Job configuration and runtime execution state shall be represented through explicit contracts.

## 20. Job Lifecycle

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
    CREATED --> CANCELLED
    QUEUED --> CANCELLED
    ASSIGNED --> CANCELLED
```

Job cancellation and reassignment shall preserve inventory consistency and resource ownership.

## 21. Job Categories

| Category | Description |
|---|---|
| VESSEL_DISCHARGE | Simulated vessel-to-terminal handling |
| VESSEL_LOAD | Simulated terminal-to-vessel handling |
| YARD_STACK | Placement into yard inventory |
| YARD_RETRIEVE | Retrieval from yard inventory |
| YARD_RELOCATE | Movement between yard positions |
| INTERNAL_TRANSPORT | Transportation between terminal locations |
| EXTERNAL_RECEIVE | Receipt of external container inventory |
| EXTERNAL_DELIVER | Delivery of container inventory |
| EQUIPMENT_REPOSITION | Modeled equipment repositioning |
| MAINTENANCE_SERVICE | Modeled maintenance activity |

Equipment compatibility shall be determined from configured capabilities.

## 22. Equipment Assignment

Equipment assignment shall consider:

- Equipment type.
- Operational availability.
- Job compatibility.
- Operating area.
- Resource availability.
- Configured priority.
- Modeled travel cost.
- Existing assignments.

The Virtual TOS may propose equipment assignments.

The Simulation Engine shall validate and apply authoritative assignments.

## 23. Movement Architecture

Equipment movement shall use framework-independent spatial contracts.

The model shall support:

- Linear trajectories.
- Route-based trajectories.
- Configurable movement durations.
- Abstract acceleration profiles.
- Position interpolation.
- Movement completion events.
- Independent graphical animation.

Movement parameters shall represent simulation inputs.

The initial implementation shall prioritize simple, validated kinematic abstractions.

## 24. Movement Components

| Component | Simulation Representation |
|---|---|
| Gantry | Longitudinal equipment movement |
| Trolley | Transverse handling movement |
| Hoist | Vertical handling movement |
| Boom | Configurable graphical and operational state |
| Spreader | Abstract container ownership interface |
| Vehicle | Route-based transportation |
| Steering | Graphical orientation representation |

Component states shall be modeled only to the level required by the simulation objectives.

## 25. Container Ownership

A container shall have exactly one authoritative ownership or location state.

Equipment may temporarily become the authoritative owner of a container during a modeled handling operation.

Container ownership transfers shall:

- Validate the source location.
- Validate destination compatibility.
- Validate equipment capability.
- Maintain inventory consistency.
- Update authoritative ownership.
- Generate traceable simulation events.

Graphical attachment shall follow authoritative ownership changes.

Graphical attachment shall not independently modify inventory.

## 26. STS Equipment Model

The Ship-to-Shore Crane model shall represent vessel handling operations.

Primary responsibilities:

- Vessel service assignment.
- Container handling job execution.
- Quay transfer coordination.
- Resource waiting.
- Operational productivity measurement.

The initial STS model shall use simplified operational service phases and configurable handling durations.

## 27. STS Component Hierarchy

```text
STS
├── Main Structure
├── Gantry
├── Landside Legs
├── Waterside Legs
├── Boom
├── Trolley
├── Hoist
├── Spreader
├── Operator Cabin
└── Container Attachment
```

The graphical hierarchy shall support independent visual transformations.

The component hierarchy shall not represent a certified mechanical control model.

## 28. STS Configuration

```typescript
export interface STSConfig extends EquipmentConfig {
  readonly quayId: string
  readonly berthIds: readonly string[]
  readonly dimensions: EquipmentDimensions
  readonly serviceTimeProfileId: string
  readonly graphicalModelId: string
}
```

Additional configuration may represent synthetic equipment geometry and calibrated service-time profiles.

## 29. STS Operational Abstraction

```mermaid
flowchart TD
    A[Job Assigned]
    B[Resource Availability Check]
    C[Modeled Container Acquisition]
    D[Modeled Transfer]
    E[Destination Ownership Update]
    F[Job Completed]
    G[Metrics Updated]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
```

Operational phases shall generate simulation events.

The model shall represent abstract service behavior rather than physical crane control instructions.

## 30. RTG Equipment Model

The Rubber-Tyred Gantry Crane model shall represent yard handling operations.

Primary responsibilities:

- Yard block assignment.
- Container stacking.
- Container retrieval.
- Container relocation.
- Transfer resource coordination.
- Yard handling productivity measurement.

RTG behavior shall support configurable yard layouts and operational strategies.

## 31. RTG Component Hierarchy

```text
RTG
├── Main Structure
├── Gantry
├── Legs
├── Wheel Assemblies
├── Trolley
├── Hoist
├── Spreader
├── Operator Cabin
└── Container Attachment
```

The graphical model shall support independently animated components.

Operational state shall remain independent of the graphical hierarchy.

## 32. RTG Configuration

```typescript
export interface RTGConfig extends EquipmentConfig {
  readonly supportedBlockIds: readonly string[]
  readonly dimensions: EquipmentDimensions
  readonly serviceTimeProfileId: string
  readonly supportsBlockReassignment: boolean
  readonly graphicalModelId: string
}
```

Block compatibility shall be validated against terminal configuration.

## 33. RTG Operational Abstraction

The initial RTG model shall represent:

- Job assignment.
- Resource availability.
- Modeled handling duration.
- Inventory ownership transfer.
- Waiting conditions.
- Job completion.
- Operational metrics.

Future implementations may introduce more detailed component-level movement models after validation of the common Equipment Framework.

## 34. Multiple RTGs per Block

The terminal configuration may support multiple RTG instances associated with a common yard block.

The simulation shall evaluate:

- Resource allocation.
- Modeled interference.
- Job dependencies.
- Equipment waiting.
- Block availability.
- Configurable assignment policies.

The initial model shall use abstract resource constraints.

Detailed physical coordination and certified collision prevention shall remain outside the simulation scope.

## 35. RMG Equipment Model

The Rail-Mounted Gantry Crane model shall reuse common gantry equipment contracts.

RMG-specific configuration may include:

- Associated rail infrastructure.
- Supported yard areas.
- Transfer locations.
- Configured service-time profiles.
- Graphical model definitions.

RMG implementation shall follow validation of the initial STS and RTG modules.

## 36. ASC Equipment Model

The Automated Stacking Crane model may extend common gantry crane behavior.

Potential simulation capabilities include:

- Automated job assignment.
- Yard-side and landside service abstractions.
- Transfer resource coordination.
- Multiple crane resource contention.
- Configurable scheduling strategies.

Automation behavior shall remain within the virtual simulation environment.

## 37. Terminal Truck Model

Terminal trucks shall represent internal container transportation resources.

Primary responsibilities:

- Transportation job assignment.
- Route selection.
- Modeled travel duration.
- Transfer resource waiting.
- Container ownership during transportation.
- Transportation cycle measurement.

Terminal trucks shall consume the traffic network defined by the Terminal Model.

## 38. Terminal Truck Configuration

```typescript
export interface TerminalTruckConfig
  extends EquipmentConfig {
  readonly dimensions: EquipmentDimensions
  readonly supportedContainerCount: number
  readonly travelTimeProfileId: string
  readonly graphicalModelId: string
}
```

Transportation capacity shall be validated against configured container compatibility.

## 39. Terminal Truck Lifecycle

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> ASSIGNED
    ASSIGNED --> TRAVEL_TO_SOURCE
    TRAVEL_TO_SOURCE --> WAITING_AT_SOURCE
    WAITING_AT_SOURCE --> TRANSPORTING
    TRANSPORTING --> WAITING_AT_DESTINATION
    WAITING_AT_DESTINATION --> JOB_COMPLETED
    JOB_COMPLETED --> IDLE
```

These states represent abstract simulation phases.

The common equipment state projection shall map detailed transportation phases to consolidated operational states.

## 40. External Truck Model

External trucks shall represent modeled terminal demand and external transportation entities.

Potential behavior includes:

- Configurable arrival patterns.
- Gate service.
- Terminal transportation.
- Yard service waiting.
- Transaction completion.
- Terminal departure.

External truck cycle time shall be measured using documented observation boundaries.

## 41. AGV Equipment Model

The Automated Guided Vehicle model may reuse transportation contracts.

Future simulation capabilities may include:

- Configurable route selection.
- Automated dispatching.
- Transportation resource allocation.
- Charging resource abstractions.
- Energy consumption estimation.
- Fleet availability.

The model shall not directly control physical autonomous vehicles.

## 42. Additional Equipment Models

Future equipment modules may include:

- Reach Stackers.
- Empty Container Handlers.
- Straddle Carriers.
- Automated Terminal Trucks.
- Inspection transportation resources.

Additional equipment shall implement common identity, configuration, state, capability and behavior contracts.

## 43. Equipment Operational Modes

| Mode | Description |
|---|---|
| MANUAL_SIMULATION | User-directed virtual operation |
| AUTOMATIC_SIMULATION | Engine-directed virtual operation |
| SCENARIO_CONTROLLED | Scenario-defined behavior |
| OBSERVATION | Future read-only telemetry representation |

Operational modes shall describe simulation behavior.

They shall not constitute authorization to control physical equipment.

## 44. Equipment Availability

Equipment availability shall be represented independently from productive utilization.

The model shall distinguish:

- Scheduled operating time.
- Available time.
- Productive time.
- Idle time.
- Waiting time.
- Blocked time.
- Planned maintenance time.
- Unplanned unavailable time.

Measurement definitions shall prevent overlapping time categories from being counted incorrectly.

## 45. Maintenance Model

The initial maintenance model may support:

- Planned maintenance intervals.
- Configurable maintenance duration.
- Synthetic equipment fault events.
- Configurable recovery duration.
- Maintenance resource availability.
- Equipment return-to-service events.

Maintenance behavior shall represent statistical and operational abstractions.

Physical maintenance and repair procedures shall remain outside the simulation scope.

## 46. Reliability Modeling

Future reliability profiles may define:

- Failure interval distributions.
- Recovery duration distributions.
- Operating-hour-based maintenance.
- Move-count-based maintenance.
- Configurable availability assumptions.

Reliability profiles shall be calibrated using suitable operational datasets when available.

Synthetic profiles shall be explicitly identified.

## 47. Equipment Performance Metrics

| Metric | Description |
|---|---|
| Completed Moves | Valid completed handling operations |
| Gross MPH | Moves per defined gross operating hour |
| Net MPH | Moves per defined net operating hour |
| Utilization | Productive time divided by reference time |
| Availability | Available time divided by scheduled time |
| Idle Time | Recorded idle duration |
| Waiting Time | Recorded resource waiting duration |
| Blocked Time | Recorded blocked duration |
| Cycle Time | Duration between defined cycle boundaries |
| MTBF | Mean time between modeled failures |
| MTTR | Mean time to modeled restoration |
| MMBF | Mean moves between modeled failures |
| Energy Consumption | Future modeled energy usage |

All metrics shall identify their measurement interval, denominator and treatment of incomplete observations.

## 48. Productivity Calculation

Gross productivity:

Gross MPH = Completed Moves / Gross Operating Hours

Net productivity:

Net MPH = Completed Moves / Net Operating Hours

Gross and net operating hours shall be defined through explicit measurement policies.

Metrics with a zero denominator shall be represented as unavailable rather than producing invalid numerical values.

## 49. Equipment Utilization

A proposed utilization definition is:

Utilization (%) = Productive Time / Available Time × 100

The platform may also report utilization relative to scheduled time.

Different utilization definitions shall be explicitly identified to prevent incorrect comparisons.

## 50. Energy Consumption

Future equipment models may support configurable energy profiles.

Potential metrics include:

- Energy per completed move.
- Energy per operating hour.
- Energy per transportation cycle.
- Total scenario energy consumption.
- Fleet-level energy consumption.

Energy calculations shall be identified as modeled estimates unless calibrated and validated against suitable measurements.

## 51. Equipment Events

| Event | Description |
|---|---|
| EQUIPMENT_REGISTERED | Equipment initialized |
| EQUIPMENT_AVAILABLE | Equipment available for assignment |
| EQUIPMENT_ASSIGNED | Equipment assigned to a job |
| EQUIPMENT_STATE_CHANGED | Operational state transition |
| EQUIPMENT_MOVEMENT_STARTED | Modeled movement initiated |
| EQUIPMENT_MOVEMENT_COMPLETED | Modeled movement completed |
| EQUIPMENT_WAITING | Equipment entered a waiting state |
| EQUIPMENT_BLOCKED | Modeled resource constraint encountered |
| CONTAINER_ACQUIRED | Authoritative ownership acquired |
| CONTAINER_TRANSFERRED | Authoritative ownership transferred |
| EQUIPMENT_JOB_COMPLETED | Assigned work completed |
| EQUIPMENT_FAULT | Synthetic fault event |
| MAINTENANCE_STARTED | Modeled maintenance initiated |
| MAINTENANCE_COMPLETED | Modeled maintenance completed |

Event payloads shall follow the Simulation Engine event contracts.

## 52. Equipment State Projection

```typescript
export interface EquipmentStateProjection {
  readonly equipmentId: string
  readonly equipmentType: EquipmentType
  readonly operationalState: EquipmentOperationalState
  readonly position: Position3D
  readonly rotationYRad: number
  readonly assignedJobId?: string
  readonly carriedContainerIds: readonly string[]
  readonly simulationTimeMs: number
}
```

Equipment-specific graphical projections may extend the common contract.

Projection frequency shall be configurable and independent of authoritative event processing.

## 53. Graphical Model Architecture

```mermaid
flowchart LR
    ENG[Simulation Engine]
    PRJ[Equipment Projection]
    REG[Graphical Model Registry]
    MOD[Equipment Model]
    ANI[Animation Controller]
    SCN[Three.js Scene]

    ENG --> PRJ
    PRJ --> REG
    REG --> MOD
    PRJ --> ANI
    ANI --> MOD
    MOD --> SCN
```

Graphical equipment models shall remain replaceable without modifying authoritative operational behavior.

## 54. Graphical Equipment Contracts

The rendering layer may define a common graphical interface.

```typescript
export interface EquipmentVisual {
  readonly equipmentId: string

  update(
    projection: EquipmentStateProjection
  ): void

  setSelected(selected: boolean): void

  setVisible(visible: boolean): void

  dispose(): void
}
```

Three.js-specific implementations shall remain outside the Simulation Engine.

## 55. Graphical Model Sources

| Source | Application |
|---|---|
| Procedural Geometry | Initial development and testing |
| GLTF / GLB | Detailed equipment visualization |
| Shared Geometry | Rendering optimization |
| Shared Materials | Visual consistency |
| Level of Detail | Large-scale terminal visualization |

External graphical assets shall have suitable licensing and documented source information.

## 56. Equipment Visual States

Proposed visual status indicators:

| State | Suggested Color |
|---|---|
| AVAILABLE | Green |
| IDLE | Blue |
| ASSIGNED | Cyan |
| OPERATING | Green |
| MOVING | Cyan |
| WAITING | Yellow |
| BLOCKED | Orange |
| FAULT | Red |
| MAINTENANCE | Purple |
| OFFLINE | Gray |

Visual indicators shall also support text or icons so that operational status does not depend exclusively on color.

The final visual palette shall be defined by the presentation layer.

## 57. Equipment Selection

The presentation layer shall support equipment selection through stable domain identifiers.

The equipment inspector may display:

- Equipment identifier.
- Equipment type.
- Operational state.
- Assigned job.
- Current modeled location.
- Container ownership.
- Productivity.
- Utilization.
- Availability.
- Waiting duration.
- Simulation timestamp.

Equipment selection shall not directly modify authoritative state.

## 58. Virtual TOS Integration

The Virtual TOS shall interact with equipment through validated simulation commands.

Potential responsibilities include:

- Job creation.
- Equipment selection.
- Assignment requests.
- Job prioritization.
- Operational strategy selection.
- Inventory queries.
- Completion event processing.

The Simulation Engine shall retain authoritative execution control.

## 59. Virtual ECS Integration

A future Virtual Equipment Control System may provide an abstraction between operational planning and equipment behavior.

```mermaid
flowchart TD
    TOS[Virtual TOS]
    ECS[Virtual ECS]
    ENG[Simulation Engine]
    STS[STS Behavior]
    RTG[RTG Behavior]
    TT[Truck Behavior]
    EVT[Operational Events]

    TOS --> ECS
    ECS --> ENG
    ENG --> STS
    ENG --> RTG
    ENG --> TT
    ENG --> EVT
    EVT --> ECS
    EVT --> TOS
```

The Virtual ECS shall be introduced only when operational integration requirements justify the additional architectural layer.

## 60. Equipment Telemetry

Future telemetry projections may include:

- Equipment identifier.
- Equipment type.
- Operational state.
- Modeled position.
- Modeled orientation.
- Assigned job identifier.
- Container identifiers.
- Availability status.
- Simulation timestamp.
- Observation timestamp.
- Data source.
- Schema version.

Simulated telemetry shall be distinguishable from observed physical equipment telemetry.

## 61. Telemetry Contract

```typescript
export interface EquipmentTelemetry {
  readonly schemaVersion: string
  readonly equipmentId: string
  readonly equipmentType: EquipmentType
  readonly source: 'SIMULATED' | 'OBSERVED'
  readonly operationalState: EquipmentOperationalState
  readonly position: Position3D
  readonly simulationTimeMs?: number
  readonly observedAtUtc?: string
  readonly assignedJobId?: string
}
```

Telemetry adapters shall validate external payloads before producing application projections.

## 62. Future MQTT Integration

A proposed simulation telemetry namespace is:

```text
rpts/{scenarioId}/equipment/{equipmentId}/state
rpts/{scenarioId}/equipment/{equipmentId}/position
rpts/{scenarioId}/equipment/{equipmentId}/metrics
rpts/{scenarioId}/equipment/{equipmentId}/events
```

MQTT integration shall remain optional.

Initial telemetry integration shall prioritize simulated data publication and authorized read-only observation.

The standalone Simulation Engine shall not require an MQTT broker.

## 63. Digital Twin Integration

Future digital twin capabilities may support:

- External equipment identifier mapping.
- Observed equipment position.
- Observed operational state.
- Historical telemetry visualization.
- Equipment performance comparison.
- Scenario initialization from authorized operational datasets.
- Comparison between observed and simulated behavior.

Observed physical state shall remain distinguishable from hypothetical simulation state.

External integration shall not automatically authorize physical equipment control.

## 64. Equipment Configuration Example

The following JSON represents a synthetic configuration fragment.

```json
{
  "schemaVersion": "1.0.0",
  "equipment": [
    {
      "id": "STS-001",
      "type": "STS",
      "name": "Demonstration STS 01",
      "quayId": "QUAY-001",
      "berthIds": ["BERTH-001"],
      "operatingAreaIds": ["QUAY-AREA-001"],
      "serviceTimeProfileId": "STS-DEMO-PROFILE",
      "graphicalModelId": "sts-procedural-v1"
    },
    {
      "id": "RTG-001",
      "type": "RTG",
      "name": "Demonstration RTG 01",
      "supportedBlockIds": ["A01"],
      "operatingAreaIds": ["YARD-AREA-A01"],
      "serviceTimeProfileId": "RTG-DEMO-PROFILE",
      "supportsBlockReassignment": false,
      "graphicalModelId": "rtg-procedural-v1"
    },
    {
      "id": "TT-001",
      "type": "TERMINAL_TRUCK",
      "name": "Demonstration Terminal Truck 01",
      "operatingAreaIds": ["INTERNAL-TRAFFIC"],
      "supportedContainerCount": 1,
      "travelTimeProfileId": "TT-DEMO-PROFILE",
      "graphicalModelId": "truck-procedural-v1"
    }
  ]
}
```

The example is incomplete and shall not be treated as an executable configuration.

Complete configuration shall include all mandatory common equipment attributes and valid infrastructure references.

## 65. Configuration Validation

| ID | Validation Rule |
|---|---|
| EMV-001 | Equipment identifiers are unique. |
| EMV-002 | Equipment types are supported. |
| EMV-003 | Equipment configuration is complete. |
| EMV-004 | Spatial coordinates are finite. |
| EMV-005 | Configured dimensions are positive. |
| EMV-006 | Operating area references are valid. |
| EMV-007 | Equipment capabilities are compatible. |
| EMV-008 | Service-time profiles are valid. |
| EMV-009 | Initial equipment state is supported. |
| EMV-010 | Container ownership is consistent. |
| EMV-011 | Job assignments are compatible. |
| EMV-012 | Resource references are valid. |

Validation shall occur before scenario execution.

## 66. Proposed Domain Repository Structure

```text
engine/
└── entities/
    └── equipment/
        ├── core/
        │   ├── EquipmentEntity.ts
        │   ├── EquipmentType.ts
        │   ├── EquipmentConfig.ts
        │   ├── EquipmentState.ts
        │   ├── EquipmentCapabilities.ts
        │   ├── EquipmentBehavior.ts
        │   ├── EquipmentFactory.ts
        │   ├── EquipmentRegistry.ts
        │   └── EquipmentStateMachine.ts
        ├── sts/
        │   ├── STSEntity.ts
        │   ├── STSConfig.ts
        │   ├── STSState.ts
        │   └── STSBehavior.ts
        ├── rtg/
        │   ├── RTGEntity.ts
        │   ├── RTGConfig.ts
        │   ├── RTGState.ts
        │   └── RTGBehavior.ts
        ├── truck/
        │   ├── TruckEntity.ts
        │   ├── TruckConfig.ts
        │   ├── TruckState.ts
        │   └── TruckBehavior.ts
        ├── rmg/
        ├── asc/
        ├── agv/
        ├── reach-stacker/
        ├── empty-handler/
        └── straddle-carrier/
```

Directories shall be introduced incrementally according to implementation requirements.

## 67. Proposed Graphical Repository Structure

```text
models/
├── equipment/
│   ├── EquipmentVisual.ts
│   ├── EquipmentModelFactory.ts
│   └── EquipmentModelRegistry.ts
├── sts/
│   ├── STSModel.ts
│   ├── STSGeometry.ts
│   ├── STSMaterials.ts
│   └── STSAnimation.ts
├── rtg/
│   ├── RTGModel.ts
│   ├── RTGGeometry.ts
│   ├── RTGMaterials.ts
│   └── RTGAnimation.ts
├── truck/
│   ├── TruckModel.ts
│   ├── TruckGeometry.ts
│   ├── TruckMaterials.ts
│   └── TruckAnimation.ts
├── rmg/
├── asc/
└── agv/
```

Graphical models shall depend on read-only domain contracts.

Domain entities shall not depend on graphical implementations.

## 68. Equipment Configuration Repository

```text
config/
└── equipment/
    ├── profiles/
    │   ├── sts-demo.json
    │   ├── rtg-demo.json
    │   └── truck-demo.json
    ├── fleets/
    │   └── demo-terminal-fleet.json
    ├── service-times/
    │   ├── sts-service-times.json
    │   ├── rtg-service-times.json
    │   └── truck-travel-times.json
    └── schemas/
        └── equipment.schema.json
```

Equipment profiles shall be reusable across compatible terminal configurations.

## 69. Testing Strategy

Equipment testing shall include:

- Configuration validation.
- Equipment factory behavior.
- Registry consistency.
- Capability validation.
- State machine transitions.
- Job compatibility.
- Job lifecycle.
- Container ownership.
- Resource allocation.
- Movement duration calculations.
- Deterministic behavior.
- Availability calculations.
- Productivity calculations.
- Maintenance event processing.
- Rendering-independent execution.
- Graphical state projection.

Equipment-specific tests shall extend common framework tests.

## 70. Proposed Testing Structure

```text
tests/
├── unit/
│   └── engine/
│       └── equipment/
│           ├── core/
│           ├── sts/
│           ├── rtg/
│           └── truck/
├── integration/
│   ├── equipment/
│   ├── workflows/
│   └── virtual-tos/
└── e2e/
    └── equipment-visualization/
```

## 71. Acceptance Criteria

| ID | Acceptance Criterion |
|---|---|
| EM-AC-001 | Equipment initializes from valid configuration. |
| EM-AC-002 | Invalid equipment configuration is rejected. |
| EM-AC-003 | Duplicate equipment identifiers are prevented. |
| EM-AC-004 | Equipment capabilities are validated. |
| EM-AC-005 | Invalid state transitions are rejected. |
| EM-AC-006 | Equipment accepts compatible jobs. |
| EM-AC-007 | Incompatible assignments are rejected. |
| EM-AC-008 | Container ownership remains consistent. |
| EM-AC-009 | Resource reservations remain consistent. |
| EM-AC-010 | Equipment behavior executes without Three.js. |
| EM-AC-011 | Equipment behavior is reproducible under compatible inputs. |
| EM-AC-012 | STS handling jobs can be simulated. |
| EM-AC-013 | RTG handling jobs can be simulated. |
| EM-AC-014 | Terminal truck transportation jobs can be simulated. |
| EM-AC-015 | Equipment availability is measurable. |
| EM-AC-016 | Equipment productivity is measurable. |
| EM-AC-017 | Maintenance events affect modeled availability. |
| EM-AC-018 | Graphical models consume state projections. |
| EM-AC-019 | Equipment selection resolves stable identifiers. |
| EM-AC-020 | Simulated telemetry is distinguishable from observed telemetry. |
| EM-AC-021 | New equipment types can extend common contracts. |
| EM-AC-022 | Independent equipment instances maintain isolated state. |

All equipment-specific acceptance criteria remain pending implementation and verification.

## 72. Implementation Roadmap

| Phase | Component |
|---|---|
| EM-01 | Common equipment contracts |
| EM-02 | Equipment configuration validation |
| EM-03 | Equipment factory and registry |
| EM-04 | Common operational state machine |
| EM-05 | Equipment graphical interfaces |
| EM-06 | STS procedural model |
| EM-07 | STS behavior |
| EM-08 | RTG procedural model |
| EM-09 | RTG behavior |
| EM-10 | Terminal truck procedural model |
| EM-11 | Terminal truck behavior |
| EM-12 | Resource and job integration |
| EM-13 | Container ownership integration |
| EM-14 | Equipment metrics |
| EM-15 | Availability and maintenance |
| EM-16 | Virtual TOS integration |
| EM-17 | Additional equipment types |
| EM-18 | Telemetry adapters |
| EM-19 | Advanced graphical models |
| EM-20 | Digital twin integration |

Foundational contracts and graphical prototypes may be introduced before full Simulation Engine implementation.

Authoritative operational behavior shall depend on validated engine contracts.

## 73. Architectural Risks

| Risk | Mitigation |
|---|---|
| Duplicated equipment logic | Common equipment framework |
| Excessive inheritance complexity | Prefer composition and explicit capabilities |
| Rendering and behavior coupling | Independent domain and graphical contracts |
| Invalid state transitions | Explicit state machines |
| Duplicate container ownership | Authoritative inventory invariants |
| Unrealistic service durations | Configurable and calibrated profiles |
| Resource contention | Controlled resource allocation |
| Inconsistent KPI calculations | Documented measurement definitions |
| Excessive graphical complexity | Shared geometry and level of detail |
| Unreliable telemetry | Validation and source identification |
| Premature integration complexity | Optional integration adapters |
| Incorrect operational interpretation | Explicit simulation scope limitations |

## 74. Architectural Constraints

The following constraints shall remain mandatory:

- Equipment behavior shall remain framework-independent.
- The Simulation Engine shall own authoritative operational state.
- Graphical models shall consume state projections.
- Equipment configurations shall be validated.
- Container ownership shall remain consistent.
- Resource allocation shall follow documented policies.
- Equipment behavior shall use controlled simulation time.
- Performance metrics shall use documented definitions.
- External integrations shall remain optional.
- Simulated and observed telemetry shall remain distinguishable.
- Simulation models shall not be represented as certified physical control systems.

## 75. Scope Limitations

The Equipment Model shall not initially provide:

- Certified equipment control.
- Physical PLC control.
- Certified collision avoidance.
- Structural engineering calculations.
- Mechanical stress analysis.
- Certified load handling calculations.
- Autonomous vehicle control.
- Physical maintenance procedures.
- Certified equipment operating envelopes.

The RPTS shall represent operational behavior through documented simulation abstractions.

## 76. Related Documents

- [Project Overview](../architecture/01-project-overview.md)
- [Software Architecture](../architecture/02-software-architecture.md)
- [Architecture Principles](../architecture/03-architecture-principles.md)
- [Repository Structure](../architecture/04-repository-structure.md)
- [Development Standards](../architecture/06-development-standards.md)
- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md)
- [ADR-006 — 3D Rendering Engine](../adr/ADR-006-3d-rendering-engine.md)
- [Functional Requirements](../requirements/functional-requirements.md)
- [Non-Functional Requirements](../requirements/non-functional-requirements.md)
- [Simulation Engine](simulation-engine.md)
- [Terminal Model](terminal-model.md)

## 77. Conclusion

The Equipment Model establishes a modular and extensible foundation for representing container terminal equipment within the RAFTEC Port Terminal Simulator.

Common equipment contracts, independent operational behavior, configurable service profiles, authoritative state management and graphical state projections shall enable consistent equipment development across multiple terminal configurations.

The Equipment Framework shall evolve incrementally through validated implementations, automated testing, operational calibration and controlled architectural decisions.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Equipment Model Architecture — RPTS-SIM-003
