# RAFTEC Port Terminal Simulator

## Terminal Model Architecture

| Attribute | Description |
|---|---|
| Document ID | RPTS-SIM-002 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Terminal Model Architecture |
| Version | 1.0 |
| Application Version | 0.1.0 |
| Status | Draft |
| Implementation Status | Planned |
| Classification | Proprietary |

## 1. Introduction

The Terminal Model defines the logical, spatial and operational representation of container terminal infrastructure within the RAFTEC Port Terminal Simulator.

The model shall support configurable terminal layouts, infrastructure resources, container storage locations, equipment operating areas, transportation networks and operational service locations.

The Terminal Model shall remain independent of graphical rendering technologies.

## 2. Purpose

This document establishes the architectural foundation for:

- Terminal spatial representation.
- Terminal infrastructure configuration.
- Quay and berth modeling.
- Vessel positioning.
- Vessel storage addressing.
- Yard infrastructure modeling.
- Container storage addressing.
- Traffic network representation.
- Equipment operating areas.
- Transfer locations.
- Gate infrastructure.
- Operational resource capacity.
- Terminal configuration validation.
- Graphical representation.
- Future digital twin integration.

## 3. Architectural Objectives

| ID | Objective |
|---|---|
| TMO-001 | Support configuration-driven terminal layouts. |
| TMO-002 | Maintain consistent spatial coordinates. |
| TMO-003 | Support configurable terminal dimensions. |
| TMO-004 | Maintain logical infrastructure independence. |
| TMO-005 | Support multiple terminal configurations. |
| TMO-006 | Maintain unique operational location identifiers. |
| TMO-007 | Support configurable storage capacity. |
| TMO-008 | Support configurable transportation networks. |
| TMO-009 | Support equipment operating area definitions. |
| TMO-010 | Maintain inventory location consistency. |
| TMO-011 | Support graphical and headless execution. |
| TMO-012 | Support future operational data integration. |

## 4. Configuration-Driven Architecture

Terminal infrastructure shall be generated from version-controlled configuration definitions.

The application shall not require source code modifications for every supported terminal layout.

```mermaid
flowchart TD
    CFG[Terminal Configuration]
    VAL[Configuration Validator]
    DOM[Terminal Domain Model]
    SPA[Spatial Model]
    RES[Resource Model]
    SIM[Simulation Engine]
    PROJ[State Projection]
    GFX[Three.js Renderer]

    CFG --> VAL
    VAL --> DOM
    DOM --> SPA
    DOM --> RES
    SPA --> SIM
    RES --> SIM
    SIM --> PROJ
    PROJ --> GFX
```

The same terminal configuration shall support interactive graphical execution and headless simulation execution.

## 5. Terminal Hierarchy

```text
Terminal
├── Infrastructure
│   ├── Boundaries
│   ├── Water Areas
│   ├── Quays
│   ├── Berths
│   └── Buildings
├── Yard Areas
│   ├── Blocks
│   ├── Storage Positions
│   └── Transfer Zones
├── Traffic Network
│   ├── Nodes
│   ├── Segments
│   └── Intersections
├── Gate Complexes
├── Equipment Operating Areas
├── Parking Areas
├── Maintenance Areas
└── Operational Resources
```

Every infrastructure component shall have a stable internal identifier.

## 6. Coordinate System

| Attribute | Convention |
|---|---|
| Coordinate System | Right-handed |
| Horizontal Axes | X and Z |
| Vertical Axis | Y |
| Distance Unit | Meter |
| Rotation Unit | Radian |
| Time Unit | Millisecond |
| Weight Unit | Kilogram |
| Default Ground Reference | Y = 0 |
| Spatial Origin | Configurable terminal reference point |

The coordinate system shall be defined in framework-independent TypeScript contracts.

Three.js objects shall not be used as authoritative spatial data structures.

## 7. Spatial Contracts

```typescript
export interface Position3D {
  readonly x: number
  readonly y: number
  readonly z: number
}

export interface Dimensions3D {
  readonly lengthM: number
  readonly widthM: number
  readonly heightM: number
}

export interface SpatialTransform {
  readonly position: Position3D
  readonly rotationYRad: number
}
```

All spatial values shall be finite.

Dimensions shall satisfy applicable positive-value constraints.

The initial model shall prioritize rotation around the vertical Y axis.

## 8. Local and Global Coordinates

The model shall support:

- Terminal-level coordinates.
- Infrastructure-local coordinates.
- Yard block-local coordinates.
- Vessel-local coordinates.
- Equipment-local coordinates.

Local positions shall be transformed into terminal coordinates using documented transformation rules.

Spatial transformation logic shall remain independent of graphical scene objects.

Future geographic positioning may introduce an explicit transformation between geographic coordinates and the terminal-local Cartesian coordinate system.

Latitude and longitude shall not be treated directly as metric Cartesian coordinates.

## 9. Terminal Definition

```typescript
export interface TerminalDefinition {
  readonly id: string
  readonly name: string
  readonly schemaVersion: string
  readonly dimensions: Dimensions3D
  readonly origin: Position3D
  readonly quays: readonly QuayDefinition[]
  readonly berths: readonly BerthDefinition[]
  readonly yardAreas: readonly YardAreaDefinition[]
  readonly trafficNetwork: TrafficNetworkDefinition
  readonly gates: readonly GateDefinition[]
}
```

Additional infrastructure collections shall be introduced through versioned contracts.

## 10. Terminal Boundaries

Terminal boundaries shall define the modeled operational area.

Supported boundary representations may include:

- Rectangular boundaries.
- Polygonal boundaries.
- Restricted areas.
- Water boundaries.
- Operational zones.

The initial implementation shall prioritize rectangular and simple polygonal areas.

Boundary geometry shall be validated before scenario initialization.

## 11. Water Areas

Water areas shall represent modeled maritime regions.

Configuration may include:

- Area identifier.
- Spatial boundary.
- Water surface elevation.
- Visual appearance.
- Associated quay infrastructure.
- Vessel positioning regions.

Hydrodynamic simulation shall remain outside the initial implementation scope.

## 12. Quay Infrastructure

Quays shall represent maritime infrastructure associated with vessel service.

```typescript
export interface QuayDefinition {
  readonly id: string
  readonly name: string
  readonly transform: SpatialTransform
  readonly lengthM: number
  readonly widthM: number
  readonly elevationM: number
}
```

Quay infrastructure may include:

- Quay surface.
- STS operating areas.
- Crane travel rails.
- Transfer lanes.
- Equipment parking positions.
- Associated berths.

Physical structural engineering calculations shall remain outside the simulation scope.

## 13. Berth Model

Berths shall represent configurable vessel service resources.

```typescript
export interface BerthDefinition {
  readonly id: string
  readonly quayId: string
  readonly name: string
  readonly startOffsetM: number
  readonly lengthM: number
  readonly maxVesselLengthM?: number
  readonly maxDraftM?: number
}
```

Berth positioning shall be relative to the associated quay.

Berth allocation shall consider modeled vessel compatibility and resource availability.

Actual maritime navigation and certified berth suitability assessment shall remain outside the initial scope.

## 14. Berth Lifecycle

| State | Description |
|---|---|
| AVAILABLE | Berth available for allocation |
| RESERVED | Berth assigned to a planned vessel |
| OCCUPIED | Vessel positioned at berth |
| UNAVAILABLE | Berth excluded from allocation |

The Simulation Engine shall maintain authoritative berth reservations and occupancy.

## 15. Vessel Positioning

Vessel positioning shall use:

- Berth identifier.
- Vessel dimensions.
- Longitudinal berth offset.
- Transverse positioning offset.
- Vessel orientation.
- Configured vertical reference.

Vessel position shall be derived from the associated berth transformation.

Initial vessel positioning shall represent simplified operational placement rather than maritime maneuvering.

## 16. Vessel Dimensions

| Attribute | Unit |
|---|---|
| Length Overall | Meter |
| Beam | Meter |
| Draft | Meter |
| Reference Height | Meter |
| Bay Count | Count |
| Row Count | Count |
| Tier Count | Count |

Vessel geometry and storage configuration shall be independently configurable.

Different vessel classes may share graphical components while maintaining separate operational definitions.

## 17. Vessel Storage Addressing

Vessel container positions shall support a Bay, Row and Tier addressing structure.

Example:

```text
VESSEL-001
└── BAY-022
    └── ROW-04
        └── TIER-82
```

An illustrative external address is `0220482`.

Actual vessel bay numbering, row numbering and tier conventions shall be configurable.

The engine shall not assume that every vessel follows an identical addressing scheme.

Above-deck and below-deck storage positions shall be distinguishable.

## 18. Vessel Storage Position Contract

```typescript
export interface VesselSlotDefinition {
  readonly id: string
  readonly vesselId: string
  readonly bayCode: string
  readonly rowCode: string
  readonly tierCode: string
  readonly deckLocation: 'ABOVE_DECK' | 'BELOW_DECK'
  readonly localPosition: Position3D
  readonly supportedContainerSizes: readonly number[]
}
```

Vessel storage positions shall support compatibility and occupancy validation.

Container size values shall reference approved container type definitions.

## 19. Hatch Covers

The model may support configurable hatch cover entities.

Hatch cover configuration may include:

- Hatch identifier.
- Associated vessel bays.
- Covered storage positions.
- Operational state.
- Configured handling duration.

Hatch cover dependencies may influence simulated vessel handling sequences.

Detailed structural and mechanical behavior shall remain outside the initial scope.

## 20. Yard Areas

Yard areas shall represent logical groups of storage blocks.

Potential area categories include:

- Import.
- Export.
- Transshipment.
- Empty containers.
- Reefer containers.
- Inspection.
- Special cargo.
- Temporary storage.

Area categories shall be configurable rather than permanently assigned in source code.

## 21. Yard Area Definition

```typescript
export interface YardAreaDefinition {
  readonly id: string
  readonly name: string
  readonly areaType: string
  readonly blockIds: readonly string[]
}
```

A yard area may contain multiple blocks with different configurations and operational characteristics.

## 22. Yard Block Model

Yard blocks shall represent structured container storage infrastructure.

Each block shall define:

- Unique identifier.
- Associated yard area.
- Spatial origin.
- Orientation.
- Number of bays.
- Number of rows.
- Maximum tiers.
- Longitudinal spacing.
- Transverse spacing.
- Supported container types.
- Associated equipment operating areas.
- Transfer locations.

## 23. Yard Block Definition

```typescript
export interface YardBlockDefinition {
  readonly id: string
  readonly yardAreaId: string
  readonly name: string
  readonly transform: SpatialTransform
  readonly bayCount: number
  readonly rowCount: number
  readonly maxTierCount: number
  readonly bayPitchM: number
  readonly rowPitchM: number
  readonly equipmentTypeIds: readonly string[]
}
```

Bay pitch and row pitch shall represent configurable spatial distances.

Container height and stacking geometry shall be derived from the applicable container dimensions and storage configuration.

## 24. Yard Block Addressing

The internal yard addressing hierarchy shall be:

```text
Yard Area
└── Yard Block
    └── Bay
        └── Row
            └── Tier
```

Illustrative address:

```text
A01-B012-R03-T04
```

| Component | Description |
|---|---|
| A01 | Yard block identifier |
| B012 | Bay identifier |
| R03 | Row identifier |
| T04 | Tier identifier |

External TOS location formats shall be translated through configurable adapters.

Internal storage identifiers shall remain independent of external address formatting.

## 25. Yard Slot Definition

```typescript
export interface YardSlotDefinition {
  readonly id: string
  readonly blockId: string
  readonly bayIndex: number
  readonly rowIndex: number
  readonly tierIndex: number
  readonly localPosition: Position3D
}
```

The initial internal index convention shall use zero-based array-compatible indices.

Operational display codes may use one-based numbering or configurable external conventions.

The conversion between internal indices and displayed addresses shall be explicit.

## 26. Yard Slot Occupancy

Storage occupancy shall be maintained separately from infrastructure configuration.

```typescript
export interface YardSlotState {
  readonly slotId: string
  readonly occupyingContainerId?: string
  readonly reservationId?: string
  readonly operationalStatus: string
}
```

Supported occupancy states shall distinguish:

- Available positions.
- Reserved positions.
- Occupied positions.
- Blocked positions.
- Unavailable positions.

The authoritative inventory model shall prevent conflicting occupancy.

## 27. Container Dimensions

Initial nominal external container dimensions:

| Type | Length (m) | Width (m) | Height (m) |
|---|---:|---:|---:|
| 20-foot Standard | 6.058 | 2.438 | 2.591 |
| 40-foot Standard | 12.192 | 2.438 | 2.591 |
| 40-foot High Cube | 12.192 | 2.438 | 2.896 |
| 45-foot High Cube | 13.716 | 2.438 | 2.896 |

Container dimensions shall be represented through configurable type definitions.

Additional equipment and container variants may require different dimensions and compatibility rules.

Nominal dimensions shall not replace manufacturer-specific specifications.

## 28. Multi-Slot Container Occupancy

The initial yard model shall use configurable 20-foot base positions.

A 40-foot container may occupy two compatible longitudinal base positions.

Both positions shall reference the same authoritative container identifier.

The inventory model shall count the container once.

Allocation shall validate:

- Compatible longitudinal positions.
- Applicable alignment rules.
- Storage availability.
- Vertical support conditions.
- Container type compatibility.
- Configured block restrictions.

The 45-foot container model shall require explicit spatial compatibility rules rather than assuming automatic compatibility with standard 40-foot positions.

## 29. Vertical Stacking

Container stacking shall consider:

- Actual container height.
- Existing supporting containers.
- Configured maximum stack height.
- Maximum permitted tiers.
- Storage position compatibility.
- Modeled accessibility restrictions.

Vertical coordinates shall account for the dimensions of supporting containers.

Mixed standard-height and high-cube stacks shall not assume a uniform tier height.

Stacking rules shall represent configurable simulation abstractions and shall not constitute certified physical stacking guidance.

## 30. Yard Capacity

The model shall distinguish:

| Capacity | Definition |
|---|---|
| Ground Slots | Base storage positions |
| Nominal TEU Capacity | Theoretical configured storage capacity |
| Effective Capacity | Capacity after modeled restrictions |
| Occupied Capacity | Capacity occupied by inventory |
| Reserved Capacity | Capacity allocated to pending operations |
| Available Capacity | Compatible unoccupied and unreserved capacity |

For a uniform block using 20-foot base positions:

Ground Slots = Bay Count × Row Count

Nominal TEU Capacity = Ground Slots × Maximum Tier Count

These formulas represent simplified theoretical capacity.

Effective capacity shall consider applicable operational restrictions.

## 31. Yard Occupancy

The proposed occupancy calculation is:

Yard Occupancy = Occupied TEU Capacity / Effective TEU Capacity × 100

The measurement shall define:

- Applicable storage areas.
- Effective capacity rules.
- Treatment of unavailable positions.
- Treatment of reserved positions.
- Container TEU conversion policy.
- Observation timestamp.

Reserved capacity shall be reported separately from occupied capacity.

## 32. Reefer Areas

Reefer infrastructure may define:

- Reefer storage blocks.
- Configurable connection positions.
- Electrical connection resource capacity.
- Connection status.
- Inspection service locations.
- Configured service durations.

The simulation shall distinguish physical storage capacity from available reefer connection capacity.

Detailed electrical engineering simulation shall remain outside the initial scope.

## 33. Special Cargo Areas

Special cargo areas may represent configurable storage classifications and compatibility restrictions.

Supported abstractions may include:

- Out-of-gauge cargo.
- Oversized containers.
- Inspection inventory.
- Restricted cargo categories.
- Damaged container holding areas.

Special cargo restrictions shall be supplied through approved scenario configuration.

The RPTS shall not independently establish regulatory or certified cargo segregation requirements.

## 34. Traffic Network

The traffic infrastructure shall use a directed graph representation.

```mermaid
flowchart LR
    GATE[Gate Complex]
    J1[Intersection 01]
    J2[Intersection 02]
    QUAY[Quay Transfer Area]
    YARD[Yard Transfer Area]
    PARK[Parking Area]

    GATE --> J1
    J1 --> J2
    J2 --> QUAY
    QUAY --> YARD
    YARD --> J1
    J1 --> PARK
    PARK --> J2
```

Traffic nodes shall represent identifiable spatial locations.

Traffic segments shall represent permitted modeled connections.

## 35. Traffic Node Definition

```typescript
export interface TrafficNodeDefinition {
  readonly id: string
  readonly nodeType: string
  readonly position: Position3D
}
```

Potential node categories include:

- Intersection.
- Gate entry.
- Gate exit.
- Quay transfer.
- Yard transfer.
- Parking.
- Inspection.
- Maintenance.
- Route waypoint.

## 36. Road Segment Definition

```typescript
export interface RoadSegmentDefinition {
  readonly id: string
  readonly fromNodeId: string
  readonly toNodeId: string
  readonly lengthM: number
  readonly widthM: number
  readonly modeledSpeedMps: number
  readonly laneCount: number
  readonly capacity: number
  readonly waypoints?: readonly Position3D[]
}
```

Road segment length shall be validated against its configured geometry.

Bidirectional roads may be represented using separate directed segments.

Road capacities and modeled speeds shall remain configurable simulation parameters.

## 37. Traffic Network Definition

```typescript
export interface TrafficNetworkDefinition {
  readonly nodes: readonly TrafficNodeDefinition[]
  readonly segments: readonly RoadSegmentDefinition[]
}
```

Network validation shall identify:

- Duplicate identifiers.
- Missing node references.
- Invalid segment geometry.
- Invalid capacity values.
- Unreachable operational destinations.
- Unsupported route configurations.

## 38. Route Planning

The initial routing model may use shortest-path algorithms such as Dijkstra.

Future implementations may evaluate A* and configurable cost functions.

Route cost may consider:

- Distance.
- Estimated modeled travel duration.
- Resource availability.
- Configured congestion.
- Equipment compatibility.
- Operational restrictions.

Routing algorithms shall define deterministic tie-breaking behavior.

The routing model shall be used exclusively for simulated movement.

## 39. Traffic Resource Management

Traffic segments and intersections may be represented as capacity-based resources.

The simulation may model:

- Segment occupancy.
- Waiting queues.
- Intersection service.
- Route reservations.
- Configurable traffic delays.
- Abstract congestion.

Traffic behavior shall be progressively refined according to scenario requirements.

The initial traffic model shall not be treated as a real-world autonomous vehicle control system.

## 40. Equipment Operating Areas

Equipment operating areas shall define modeled spatial regions associated with equipment resources.

| Equipment | Operating Area |
|---|---|
| STS | Quay and vessel service region |
| RTG | Configured yard blocks and transfer lanes |
| RMG | Configured rail-mounted yard region |
| Truck | Traffic network and transfer locations |
| AGV | Future compatible transportation network |
| Reach Stacker | Configured storage and handling areas |

Equipment-specific behavior shall be defined in the Equipment Model.

## 41. Equipment Operating Area Contract

```typescript
export interface EquipmentOperatingArea {
  readonly id: string
  readonly equipmentTypeId: string
  readonly infrastructureIds: readonly string[]
  readonly boundary: readonly Position3D[]
}
```

Operating area definitions shall support simulated compatibility and resource allocation.

Spatial restrictions shall remain separate from graphical object visibility.

## 42. Transfer Zones

Transfer zones shall represent operational locations where container ownership may change between modeled resources.

Examples include:

- STS-to-truck transfer.
- Truck-to-RTG transfer.
- RTG-to-truck transfer.
- Inspection transfer.
- Temporary storage transfer.

Each transfer zone shall have:

- Unique identifier.
- Spatial position.
- Associated infrastructure.
- Compatible equipment types.
- Configurable capacity.
- Resource availability state.

Container transfer completion shall remain an authoritative Simulation Engine operation.

## 43. Gate Complex

Gate infrastructure shall represent the modeled terminal boundary service process.

Potential components include:

- Entry lanes.
- Exit lanes.
- OCR portals.
- RFID identification points.
- Weighbridges.
- Inspection areas.
- Waiting areas.
- Service resources.

Gate configuration shall support different operational workflows.

Physical device integrations shall remain optional.

## 44. Gate Definition

```typescript
export interface GateDefinition {
  readonly id: string
  readonly name: string
  readonly direction: 'ENTRY' | 'EXIT' | 'BOTH'
  readonly trafficNodeId: string
  readonly laneCount: number
  readonly serviceResourceIds: readonly string[]
}
```

Gate service durations and arrival patterns shall be supplied through scenario configuration.

## 45. Gate Operational Model

A simplified modeled gate workflow may include:

```text
TRUCK ARRIVAL
      |
      v
WAITING QUEUE
      |
      v
IDENTIFICATION SERVICE
      |
      v
TRANSACTION VALIDATION
      |
      v
OPTIONAL WEIGHING OR INSPECTION
      |
      v
GATE TRANSACTION COMPLETED
```

The initial implementation shall use configurable service abstractions.

Actual customs, regulatory and access-control decisions shall remain outside the standalone simulation scope.

## 46. Parking Areas

Parking areas shall represent configurable vehicle holding resources.

Potential attributes include:

- Spatial boundary.
- Parking position count.
- Compatible vehicle types.
- Traffic network connection.
- Occupancy state.
- Waiting queue policy.

Parking capacity shall be represented independently of graphical vehicle placement.

## 47. Maintenance Areas

Maintenance areas may represent:

- Equipment parking.
- Planned maintenance service.
- Corrective maintenance service.
- Equipment availability transitions.
- Configurable maintenance capacity.

Detailed maintenance engineering and physical repair procedures shall remain outside the simulation scope.

## 48. Infrastructure Resource Mapping

| Infrastructure | Resource Representation |
|---|---|
| Berth | Vessel service capacity |
| Yard Slot | Storage capacity |
| Reefer Connection | Connection capacity |
| Road Segment | Transportation capacity |
| Intersection | Traffic service capacity |
| Transfer Zone | Handling transfer capacity |
| Gate Lane | Gate service capacity |
| Parking Area | Vehicle holding capacity |
| Maintenance Area | Maintenance service capacity |

Resource state shall be maintained by the Simulation Engine.

Infrastructure configuration shall define initial capacity and compatibility.

## 49. Configuration and Runtime State

The model shall distinguish immutable configuration from mutable operational state.

| Configuration | Runtime State |
|---|---|
| Berth dimensions | Berth occupancy |
| Yard block dimensions | Container inventory |
| Road geometry | Traffic occupancy |
| Gate lane count | Gate queue |
| Transfer zone position | Transfer reservation |
| Parking capacity | Parking occupancy |
| Equipment operating area | Equipment assignment |

Runtime state shall not modify the original terminal configuration.

Supported configuration changes shall require explicit validation and lifecycle policies.

## 50. Terminal Configuration Example

The following JSON represents an illustrative configuration fragment.

```json
{
  "schemaVersion": "1.0.0",
  "id": "TERMINAL-DEMO-001",
  "name": "RPTS Demonstration Terminal",
  "coordinateSystem": {
    "type": "LOCAL_CARTESIAN",
    "verticalAxis": "Y",
    "distanceUnit": "METER"
  },
  "dimensions": {
    "lengthM": 1200,
    "widthM": 800,
    "heightM": 100
  },
  "origin": {
    "x": 0,
    "y": 0,
    "z": 0
  },
  "quays": [
    {
      "id": "QUAY-001",
      "name": "Main Quay",
      "transform": {
        "position": {
          "x": 0,
          "y": 0,
          "z": 0
        },
        "rotationYRad": 0
      },
      "lengthM": 1000,
      "widthM": 45,
      "elevationM": 0
    }
  ],
  "berths": [
    {
      "id": "BERTH-001",
      "quayId": "QUAY-001",
      "name": "Berth 01",
      "startOffsetM": 0,
      "lengthM": 500
    }
  ],
  "yardAreas": [
    {
      "id": "YARD-IMPORT",
      "name": "Import Yard",
      "areaType": "IMPORT",
      "blockIds": ["A01"]
    }
  ],
  "yardBlocks": [
    {
      "id": "A01",
      "yardAreaId": "YARD-IMPORT",
      "name": "Block A01",
      "transform": {
        "position": {
          "x": 100,
          "y": 0,
          "z": 120
        },
        "rotationYRad": 0
      },
      "bayCount": 20,
      "rowCount": 6,
      "maxTierCount": 5,
      "bayPitchM": 6.3,
      "rowPitchM": 2.7,
      "equipmentTypeIds": ["RTG"]
    }
  ]
}
```

The example is synthetic and incomplete.

A complete configuration shall include all required infrastructure collections, references and validation rules defined by the implemented schema.

## 51. Configuration Validation

Configuration validation shall occur before terminal initialization.

| ID | Validation Rule |
|---|---|
| TMV-001 | Terminal identifier is valid. |
| TMV-002 | Configuration schema version is supported. |
| TMV-003 | Entity identifiers are unique. |
| TMV-004 | Spatial coordinates are finite. |
| TMV-005 | Required dimensions are positive. |
| TMV-006 | Infrastructure references are valid. |
| TMV-007 | Yard block counts are valid integers. |
| TMV-008 | Storage position identifiers are unique. |
| TMV-009 | Berths reference existing quays. |
| TMV-010 | Traffic segments reference existing nodes. |
| TMV-011 | Resource capacities are valid. |
| TMV-012 | Required operational destinations are reachable. |
| TMV-013 | Container occupancy is consistent. |
| TMV-014 | Equipment operating areas are identifiable. |
| TMV-015 | Unsupported configuration values are rejected. |

Validation errors shall identify the affected configuration element and violated rule.

## 52. Terminal Initialization

The conceptual initialization sequence shall be:

1. Load terminal configuration.
2. Validate schema compatibility.
3. Validate infrastructure definitions.
4. Initialize spatial transformations.
5. Generate logical storage positions.
6. Initialize traffic network.
7. Initialize operational resources.
8. Load initial inventory.
9. Validate inventory consistency.
10. Initialize equipment associations.
11. Generate initial state projection.
12. Mark terminal initialization as completed.

Initialization shall not require graphical rendering.

## 53. Rendering Integration

The Three.js rendering layer shall generate graphical representations from terminal definitions and state projections.

```mermaid
flowchart LR
    CFG[Terminal Configuration]
    DOM[Terminal Domain Model]
    STATE[Operational State]
    PROJ[State Projection]
    MODEL[Graphical Model Factories]
    SCENE[Three.js Scene]

    CFG --> DOM
    DOM --> PROJ
    STATE --> PROJ
    PROJ --> MODEL
    MODEL --> SCENE
```

Graphical components may include:

- Ground surfaces.
- Water surfaces.
- Quay infrastructure.
- Berth markings.
- Yard block markings.
- Road surfaces.
- Traffic lanes.
- Buildings.
- Storage position indicators.
- Operational area boundaries.

Graphical geometry shall not become the authoritative operational model.

## 54. Spatial Selection

The presentation layer shall support selection of identifiable terminal infrastructure.

Potential selectable objects include:

- Berths.
- Yard blocks.
- Containers.
- Equipment.
- Gate areas.
- Transfer zones.
- Traffic segments.

Graphical selection shall resolve stable domain identifiers.

Selection shall not directly modify authoritative operational state.

## 55. Terminal Visualization Modes

| Mode | Purpose |
|---|---|
| Perspective | General terminal visualization |
| Top View | Terminal layout inspection |
| Yard View | Storage block visualization |
| Quay View | Vessel and quay visualization |
| Equipment Tracking | Follow selected equipment |
| Traffic View | Transportation network visualization |
| Occupancy View | Yard utilization visualization |
| Resource View | Operational resource status |
| Heatmap View | Future analytical visualization |

Visualization modes shall remain presentation-layer capabilities.

## 56. Proposed Repository Structure

```text
engine/
├── entities/
│   ├── terminal/
│   │   ├── TerminalDefinition.ts
│   │   ├── TerminalState.ts
│   │   ├── QuayDefinition.ts
│   │   ├── BerthDefinition.ts
│   │   └── TerminalFactory.ts
│   ├── vessel/
│   │   ├── VesselDefinition.ts
│   │   ├── VesselState.ts
│   │   └── VesselSlotDefinition.ts
│   ├── yard/
│   │   ├── YardAreaDefinition.ts
│   │   ├── YardBlockDefinition.ts
│   │   ├── YardSlotDefinition.ts
│   │   └── YardSlotState.ts
│   ├── traffic/
│   │   ├── TrafficNetwork.ts
│   │   ├── TrafficNode.ts
│   │   └── RoadSegment.ts
│   └── gate/
│       ├── GateDefinition.ts
│       └── GateState.ts
├── physics/
│   ├── Position3D.ts
│   ├── Dimensions3D.ts
│   └── SpatialTransform.ts
└── validation/
    └── TerminalValidator.ts

models/
├── terminal/
├── quay/
├── berth/
├── vessel/
├── yard/
├── traffic/
└── gate/

config/
└── terminals/
    ├── demo-terminal.json
    └── schemas/
        └── terminal.schema.json
```

This structure represents a proposed implementation target.

Existing repository directories shall be reused where appropriate.

New directories shall be introduced incrementally.

## 57. Testing Strategy

Terminal model testing shall include:

- Configuration schema validation.
- Identifier uniqueness.
- Spatial transformation accuracy.
- Yard position generation.
- Container size compatibility.
- Multi-slot occupancy.
- Vertical stacking calculations.
- Berth compatibility.
- Traffic network connectivity.
- Route calculation.
- Resource capacity.
- Inventory consistency.
- Rendering-independent initialization.

Graphical verification shall be performed separately from domain model verification.

## 58. Acceptance Criteria

| ID | Acceptance Criterion |
|---|---|
| TM-AC-001 | Terminal initializes from a valid configuration. |
| TM-AC-002 | Invalid configurations are rejected. |
| TM-AC-003 | Infrastructure identifiers remain unique. |
| TM-AC-004 | Local coordinates transform correctly into terminal coordinates. |
| TM-AC-005 | Quays and berths are generated from configuration. |
| TM-AC-006 | Yard blocks generate the expected logical storage positions. |
| TM-AC-007 | Storage capacity calculations are reproducible. |
| TM-AC-008 | Multi-slot container occupancy remains consistent. |
| TM-AC-009 | Container stacking uses applicable container dimensions. |
| TM-AC-010 | Traffic network references are validated. |
| TM-AC-011 | Compatible routes can be calculated. |
| TM-AC-012 | Resource capacities are initialized correctly. |
| TM-AC-013 | Equipment operating areas are identifiable. |
| TM-AC-014 | Gate infrastructure supports configurable resources. |
| TM-AC-015 | Terminal initialization executes without Three.js. |
| TM-AC-016 | Rendering consumes terminal state projections. |
| TM-AC-017 | Multiple terminal configurations use the same implementation. |
| TM-AC-018 | Inventory ownership remains consistent. |
| TM-AC-019 | Infrastructure selection resolves stable domain identifiers. |
| TM-AC-020 | Terminal configuration is version-controlled. |

All terminal-specific acceptance criteria remain pending implementation and verification.

## 59. Implementation Roadmap

| Phase | Component |
|---|---|
| TM-01 | Spatial contracts |
| TM-02 | Terminal configuration schema |
| TM-03 | Terminal ground and boundaries |
| TM-04 | Quay infrastructure |
| TM-05 | Berth infrastructure |
| TM-06 | Yard area model |
| TM-07 | Yard block generation |
| TM-08 | Storage position addressing |
| TM-09 | Traffic network |
| TM-10 | Transfer zones |
| TM-11 | Equipment operating areas |
| TM-12 | Gate infrastructure |
| TM-13 | Parking and maintenance areas |
| TM-14 | Vessel positioning and storage |
| TM-15 | Infrastructure resource integration |
| TM-16 | Configuration validation and testing |
| TM-17 | Advanced visualization |
| TM-18 | Future geographic integration |

Implementation shall follow the dependencies and priorities of the approved development roadmap.

## 60. Future Terminal Layout Editor

A future graphical layout editor may support:

- Terminal boundary definition.
- Quay creation.
- Berth configuration.
- Yard block creation.
- Road network editing.
- Transfer zone positioning.
- Gate configuration.
- Equipment operating area definition.
- Configuration validation.
- Configuration import and export.

The editor shall generate validated terminal configuration rather than modifying simulation source code.

## 61. Future Digital Twin Integration

Future digital twin capabilities may introduce:

- External terminal identifiers.
- Geographic reference transformations.
- Authorized equipment telemetry.
- Observed inventory locations.
- Operational status synchronization.
- Historical state reconstruction.
- Comparison between observed and simulated states.

Observed operational state shall remain distinguishable from hypothetical simulation state.

Initial integration shall prioritize read-only monitoring and visualization.

## 62. Architectural Risks

| Risk | Mitigation |
|---|---|
| Hardcoded terminal layouts | Configuration-driven infrastructure |
| Inconsistent spatial coordinates | Common spatial contracts |
| Duplicate storage occupancy | Authoritative inventory invariants |
| Incorrect mixed container geometry | Configurable dimensions and compatibility |
| Invalid traffic connectivity | Graph validation |
| Excessive graphical complexity | Modular rendering and instancing |
| External address incompatibility | Configurable address adapters |
| Configuration schema incompatibility | Schema versioning |
| Unrealistic capacity assumptions | Explicit effective capacity rules |
| Rendering and domain coupling | Framework-independent infrastructure model |

## 63. Scope Limitations

The Terminal Model shall not initially provide:

- Certified maritime navigation.
- Structural engineering calculations.
- Hydrodynamic simulation.
- Certified container stacking validation.
- Certified traffic control.
- Autonomous vehicle control.
- Regulatory cargo segregation certification.
- Certified equipment operating limits.
- Physical terminal infrastructure certification.

Operational results shall remain dependent on model assumptions, configuration quality and validation evidence.

## 64. Related Documents

- [Project Overview](../architecture/01-project-overview.md)
- [Software Architecture](../architecture/02-software-architecture.md)
- [Architecture Principles](../architecture/03-architecture-principles.md)
- [Repository Structure](../architecture/04-repository-structure.md)
- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md)
- [ADR-006 — 3D Rendering Engine](../adr/ADR-006-3d-rendering-engine.md)
- [Functional Requirements](../requirements/functional-requirements.md)
- [Non-Functional Requirements](../requirements/non-functional-requirements.md)
- [Simulation Engine](simulation-engine.md)
- [Equipment Model](equipment-model.md)

## 65. Conclusion

The Terminal Model establishes the logical and spatial infrastructure foundation of the RAFTEC Port Terminal Simulator.

Configuration-driven infrastructure, consistent spatial coordinates, modular resource definitions and authoritative inventory relationships shall enable the platform to represent different container terminal layouts using a common simulation architecture.

The model shall evolve incrementally through validated configuration contracts, automated testing and controlled integration with graphical and operational components.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Terminal Model Architecture — RPTS-SIM-002
