# RAFTEC Port Terminal Simulator

## Functional Requirements Specification

| Attribute | Description |
|---|---|
| Document ID | RPTS-REQ-001 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Functional Requirements Specification |
| Version | 1.0 |
| Application Version | 0.1.0 |
| Document Type | FRS |
| Status | Draft |
| Classification | Proprietary |

## 1. Introduction

This document defines the functional requirements of the RAFTEC Port Terminal Simulator.

RPTS is intended to provide a modular software platform for three-dimensional terminal visualization, operational simulation, equipment behavior modeling, operational planning, performance analysis, scenario evaluation, training and future digital twin capabilities.

The platform shall progressively represent the operational processes of container terminals through configurable infrastructure, equipment models, operational rules and simulation scenarios.

## 2. Purpose

The Functional Requirements Specification shall establish:

- Product functional scope.
- Functional domain responsibilities.
- System behavior requirements.
- Implementation priorities.
- Acceptance criteria.
- Development traceability.
- Functional validation requirements.
- Product evolution boundaries.

## 3. Product Scope

RPTS shall progressively support:

- Three-dimensional container terminal representation.
- Terminal infrastructure configuration.
- Vessel and container modeling.
- Container handling equipment simulation.
- Internal transportation simulation.
- Yard inventory management.
- Vessel loading and discharge simulation.
- Gate operation simulation.
- Discrete-event simulation.
- Virtual Terminal Operating System capabilities.
- Operational performance analysis.
- Scenario management.
- External system integration.
- Digital twin visualization.
- Operational optimization.
- Training capabilities.

RPTS shall initially operate as a standalone simulation platform.

Direct control of physical terminal equipment is outside the initial product scope.

## 4. Stakeholders

| Stakeholder | Responsibility or Interest |
|---|---|
| Product Owner | Product vision and scope approval |
| Software Architect | Architectural consistency |
| Software Developer | Functional implementation |
| Terminal Operations Manager | Operational scenario evaluation |
| Terminal Planner | Vessel and yard planning |
| Engineering Department | Infrastructure and equipment evaluation |
| Automation Department | Automation scenario evaluation |
| IT Department | Infrastructure and integration |
| Control Center Operator | Operational visualization |
| Training Department | Training scenario management |
| Executive Management | Operational performance analysis |
| Quality Assurance | Functional verification |

## 5. User Personas

The platform shall consider the following future user profiles:

- Simulation Engineer.
- Terminal Planner.
- Operations Manager.
- Equipment Specialist.
- Control Center Operator.
- Training Instructor.
- System Administrator.
- Integration Engineer.
- Executive Analyst.

User authentication and role-based authorization shall be introduced before restricted operational functionality is exposed.

## 6. Requirements Identification

Functional requirements shall use the following identification format:

`FR-DOMAIN-NNN`

Examples:

- FR-3D-001
- FR-STS-001
- FR-RTG-001
- FR-SIM-001
- FR-TOS-001

Requirement identifiers shall remain stable throughout the product lifecycle.

Retired identifiers shall not be reused for unrelated requirements.

## 7. Requirements Prioritization

The project shall use MoSCoW prioritization.

| Code | Priority |
|---|---|
| M | Must Have |
| S | Should Have |
| C | Could Have |
| W | Won't Have Now |

Priorities shall apply to the relevant implementation phase rather than imply immediate delivery of all product capabilities.

## 8. Requirements Lifecycle

Requirements shall progress through controlled lifecycle states:

Proposed → Approved → In Development → Implemented → Verified → Accepted.

Requirements may additionally be classified as Deferred or Retired.

All requirements in this initial specification shall be considered Proposed unless separately approved or supported by existing implementation evidence.

## 9. Application Management — FR-APP

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-APP-001 | Provide a browser-based application interface. | M | Application opens in a supported browser. |
| FR-APP-002 | Display application identification and version. | M | Application name and version are visible. |
| FR-APP-003 | Provide an application health endpoint. | M | Health endpoint returns successful application status. |
| FR-APP-004 | Provide navigation between functional modules. | M | Users can access available modules through navigation. |
| FR-APP-005 | Provide application configuration management. | M | Supported configuration values can be loaded and validated. |
| FR-APP-006 | Provide application notification messages. | S | Relevant operation results are displayed. |
| FR-APP-007 | Provide operational status indicators. | S | Application and simulation states are distinguishable. |
| FR-APP-008 | Support configurable measurement display units. | S | Display units can change without modifying internal simulation units. |
| FR-APP-009 | Support multiple interface languages. | C | Supported language selection changes interface labels. |
| FR-APP-010 | Support configurable application branding. | C | Authorized configuration changes supported branding elements. |

## 10. Three-Dimensional Visualization — FR-3D

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-3D-001 | Initialize a Three.js rendering environment. | M | A valid three-dimensional scene is rendered. |
| FR-3D-002 | Provide a perspective camera. | M | Users can visualize the terminal from perspective views. |
| FR-3D-003 | Provide an orthographic camera. | S | Users can visualize the terminal without perspective distortion. |
| FR-3D-004 | Provide orbit camera controls. | M | Users can rotate the camera around a target. |
| FR-3D-005 | Provide zoom and pan controls. | M | Users can change viewing distance and position. |
| FR-3D-006 | Provide configurable scene lighting. | M | Terminal objects remain visually distinguishable. |
| FR-3D-007 | Provide a terminal ground plane. | M | Terminal infrastructure can be positioned on the scene. |
| FR-3D-008 | Provide configurable grid and coordinate references. | S | Users can enable or disable spatial references. |
| FR-3D-009 | Support object selection. | M | Selecting an object identifies its associated entity. |
| FR-3D-010 | Display selected object information. | M | Entity identification and supported attributes are displayed. |
| FR-3D-011 | Provide camera presets. | S | Users can select predefined terminal views. |
| FR-3D-012 | Provide top-down visualization. | S | Users can inspect terminal layout from above. |
| FR-3D-013 | Provide configurable object visibility. | S | Supported object categories can be shown or hidden. |
| FR-3D-014 | Support graphical object highlighting. | S | Selected or monitored entities are visually differentiated. |
| FR-3D-015 | Support graphical model loading. | M | Supported model assets can be loaded into the scene. |
| FR-3D-016 | Support graphical level-of-detail selection. | S | Model detail can change according to configured viewing conditions. |
| FR-3D-017 | Provide equipment-following camera mode. | S | Camera follows a selected equipment entity. |
| FR-3D-018 | Support full-screen visualization. | S | The viewport can enter and exit full-screen mode. |

The rendering layer shall visualize simulation state without becoming the authoritative source of operational state.

## 11. Terminal Infrastructure — FR-TRM

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-TRM-001 | Define terminal dimensions. | M | Terminal boundaries reflect configured dimensions. |
| FR-TRM-002 | Represent quay infrastructure. | M | Configured quay sections appear in the terminal model. |
| FR-TRM-003 | Represent vessel berths. | M | Berths have identifiable positions and dimensions. |
| FR-TRM-004 | Represent container yard areas. | M | Configured yard areas are available. |
| FR-TRM-005 | Represent yard blocks. | M | Blocks contain identifiable storage positions. |
| FR-TRM-006 | Represent internal traffic lanes. | M | Traffic routes connect configured operational areas. |
| FR-TRM-007 | Represent terminal gates. | S | Gate locations are available within the terminal model. |
| FR-TRM-008 | Represent reefer areas. | S | Reefer-designated storage positions are identifiable. |
| FR-TRM-009 | Represent equipment parking areas. | S | Equipment can be assigned to configured parking locations. |
| FR-TRM-010 | Represent maintenance areas. | S | Maintenance locations can be assigned to equipment. |
| FR-TRM-011 | Represent restricted operational areas. | S | Configured restrictions affect simulated movement and allocation. |
| FR-TRM-012 | Support configurable terminal layouts. | M | Different valid layouts can be loaded without source code changes. |
| FR-TRM-013 | Support multiple terminal configurations. | S | Users can select between available terminal definitions. |
| FR-TRM-014 | Validate infrastructure geometry. | M | Invalid dimensions and conflicting positions are reported. |
| FR-TRM-015 | Support terminal configuration import and export. | S | A valid terminal definition can be exported and reloaded. |

## 12. Vessel Management — FR-VSL

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-VSL-001 | Represent container vessels. | M | Vessel entities can be created and visualized. |
| FR-VSL-002 | Configure vessel dimensions. | M | Vessel dimensions correspond to configuration values. |
| FR-VSL-003 | Represent vessel bay, row and tier positions. | M | Valid vessel storage positions are identifiable. |
| FR-VSL-004 | Represent vessel container capacity. | M | Configured capacity and occupancy can be calculated. |
| FR-VSL-005 | Assign vessels to berths. | M | Vessel position corresponds to its assigned berth. |
| FR-VSL-006 | Represent vessel arrival and departure events. | S | Arrival and departure events update simulation state. |
| FR-VSL-007 | Support vessel loading plans. | M | Loading jobs reference valid vessel positions. |
| FR-VSL-008 | Support vessel discharge plans. | M | Discharge jobs reference containers currently onboard. |
| FR-VSL-009 | Track vessel operational progress. | M | Completed and pending moves are displayed. |
| FR-VSL-010 | Calculate vessel turnaround time. | S | Turnaround time is derived from defined arrival and departure events. |
| FR-VSL-011 | Support multiple vessels in a scenario. | S | Independent vessel operations can coexist. |
| FR-VSL-012 | Validate vessel storage assignments. | M | Invalid or conflicting assignments are rejected. |

## 13. Container Management — FR-CNT

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-CNT-001 | Represent 20-foot containers. | M | A 20-foot container model can be created. |
| FR-CNT-002 | Represent 40-foot containers. | M | A 40-foot container model can be created. |
| FR-CNT-003 | Represent 45-foot containers. | S | A 45-foot container model can be created. |
| FR-CNT-004 | Maintain unique internal container identifiers. | M | Duplicate internal identifiers are rejected. |
| FR-CNT-005 | Support container identification numbers. | M | Container identification is stored and displayed. |
| FR-CNT-006 | Maintain container size and type. | M | Container attributes remain available throughout simulation. |
| FR-CNT-007 | Maintain container weight. | M | Weight is available to applicable operational rules. |
| FR-CNT-008 | Represent full and empty container status. | M | Container status can be identified. |
| FR-CNT-009 | Represent import, export and transshipment categories. | M | Operational category is available to planning rules. |
| FR-CNT-010 | Represent reefer containers. | S | Reefer attributes and storage requirements are identifiable. |
| FR-CNT-011 | Represent hazardous cargo attributes. | S | Configured segregation rules can evaluate relevant attributes. |
| FR-CNT-012 | Represent out-of-gauge container attributes. | S | Configured dimensional restrictions can evaluate the container. |
| FR-CNT-013 | Track container location. | M | Every container has a consistent authoritative location. |
| FR-CNT-014 | Track container movement history. | M | Completed movements produce traceable records. |
| FR-CNT-015 | Support container search. | S | Users can locate a container using supported identifiers. |
| FR-CNT-016 | Calculate container inventory in TEU. | M | TEU calculations follow documented conversion rules. |
| FR-CNT-017 | Support configurable container colors. | S | Visual appearance reflects supported classification settings. |
| FR-CNT-018 | Validate container ownership and location consistency. | M | A container cannot occupy conflicting authoritative locations. |

## 14. Yard Management — FR-YRD

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-YRD-001 | Represent block, bay, row and tier addresses. | M | Every configured yard slot has an identifiable address. |
| FR-YRD-002 | Maintain yard inventory. | M | Occupied and available positions can be identified. |
| FR-YRD-003 | Allocate valid container storage positions. | M | Valid allocation requests produce storage assignments. |
| FR-YRD-004 | Validate container size compatibility. | M | Incompatible slot assignments are rejected. |
| FR-YRD-005 | Validate configured stacking limits. | M | Assignments exceeding configured tier limits are rejected. |
| FR-YRD-006 | Prevent conflicting storage assignments. | M | Overlapping container occupancy is rejected. |
| FR-YRD-007 | Support container stacking. | M | Completed stacking operations update yard inventory. |
| FR-YRD-008 | Support container retrieval. | M | Completed retrieval operations update yard inventory. |
| FR-YRD-009 | Support container relocation. | M | Relocation updates source and destination positions consistently. |
| FR-YRD-010 | Identify blocked container retrievals. | M | Containers obstructed by other containers are identified. |
| FR-YRD-011 | Generate required rehandling jobs. | S | Applicable obstructing containers receive relocation jobs. |
| FR-YRD-012 | Support yard allocation strategies. | S | Selected strategies influence valid storage selection. |
| FR-YRD-013 | Calculate yard occupancy. | M | Occupancy is calculated using documented capacity rules. |
| FR-YRD-014 | Calculate occupancy by block. | M | Individual block occupancy is available. |
| FR-YRD-015 | Support operational segregation rules. | S | Configured restrictions are evaluated during allocation. |
| FR-YRD-016 | Support reserved yard positions. | S | Reserved positions cannot be allocated to conflicting jobs. |
| FR-YRD-017 | Identify available reefer positions. | S | Reefer-compatible positions can be queried. |
| FR-YRD-018 | Provide yard inventory visualization. | M | Visual container positions correspond to authoritative inventory. |

## 15. Equipment Framework — FR-EQP

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-EQP-001 | Provide a common equipment entity framework. | M | Equipment types share documented common contracts. |
| FR-EQP-002 | Maintain unique equipment identifiers. | M | Duplicate equipment identifiers are rejected. |
| FR-EQP-003 | Maintain equipment type information. | M | Equipment can be classified by type. |
| FR-EQP-004 | Maintain equipment position and orientation. | M | Authoritative spatial state is available. |
| FR-EQP-005 | Maintain equipment operational state. | M | Current operational state is identifiable. |
| FR-EQP-006 | Support equipment configuration profiles. | M | Equipment parameters can be loaded from configuration. |
| FR-EQP-007 | Support equipment job assignment. | M | Valid jobs can be assigned to available equipment. |
| FR-EQP-008 | Track equipment availability. | M | Available and unavailable equipment are distinguishable. |
| FR-EQP-009 | Track equipment utilization. | M | Utilization can be calculated from state durations. |
| FR-EQP-010 | Represent equipment breakdowns. | S | Simulated breakdown events affect availability. |
| FR-EQP-011 | Represent equipment maintenance periods. | S | Maintenance periods affect equipment scheduling. |
| FR-EQP-012 | Support equipment operational event generation. | M | Relevant state transitions generate simulation events. |
| FR-EQP-013 | Support equipment parameter validation. | M | Invalid configuration parameters are rejected. |
| FR-EQP-014 | Provide equipment information panels. | M | Selected equipment attributes and state are displayed. |

### 15.1 Common Equipment States

The common equipment framework shall support applicable states such as:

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

Equipment-specific state machines may introduce additional states.

State transitions shall follow documented rules.

## 16. STS Crane Operations — FR-STS

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-STS-001 | Represent STS cranes as configurable entities. | M | STS entities can be created from valid configuration. |
| FR-STS-002 | Provide three-dimensional STS models. | M | Configured cranes appear in the terminal scene. |
| FR-STS-003 | Simulate gantry movement. | M | Crane position changes according to simulated movement rules. |
| FR-STS-004 | Simulate trolley movement. | M | Trolley position follows the configured movement model. |
| FR-STS-005 | Simulate hoist movement. | M | Hoist position follows the configured movement model. |
| FR-STS-006 | Represent spreader configuration. | M | Supported spreader configurations are identifiable. |
| FR-STS-007 | Simulate container acquisition. | M | Valid acquisition transfers container ownership consistently. |
| FR-STS-008 | Simulate container placement. | M | Valid placement updates container location consistently. |
| FR-STS-009 | Execute vessel discharge jobs. | M | Completed jobs transfer containers from vessel to assigned destination. |
| FR-STS-010 | Execute vessel loading jobs. | M | Completed jobs transfer containers to valid vessel positions. |
| FR-STS-011 | Support configurable movement parameters. | M | Movement durations reflect validated simulation parameters. |
| FR-STS-012 | Represent equipment waiting conditions. | M | Waiting for transportation or resources affects equipment state. |
| FR-STS-013 | Track completed crane moves. | M | Completed handling jobs increment the defined move counter. |
| FR-STS-014 | Calculate crane productivity. | M | Moves per hour are calculated using defined time intervals. |
| FR-STS-015 | Support multiple STS cranes. | S | Multiple cranes can execute independent compatible jobs. |
| FR-STS-016 | Represent crane interference constraints. | S | Configured abstract interference rules affect job execution. |

## 17. RTG Crane Operations — FR-RTG

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-RTG-001 | Represent RTG cranes as configurable entities. | M | RTG entities can be created from valid configuration. |
| FR-RTG-002 | Provide three-dimensional RTG models. | M | Configured RTGs appear in the terminal scene. |
| FR-RTG-003 | Assign RTGs to yard blocks. | M | RTG operating areas correspond to valid block assignments. |
| FR-RTG-004 | Simulate gantry movement. | M | RTG position changes according to simulated movement rules. |
| FR-RTG-005 | Simulate trolley movement. | M | Trolley position follows the configured movement model. |
| FR-RTG-006 | Simulate hoist movement. | M | Hoist position follows the configured movement model. |
| FR-RTG-007 | Represent spreader configuration. | M | Supported container sizes can be associated with the spreader. |
| FR-RTG-008 | Execute truck-to-yard jobs. | M | Completed jobs transfer containers to valid yard positions. |
| FR-RTG-009 | Execute yard-to-truck jobs. | M | Completed jobs transfer containers to assigned trucks. |
| FR-RTG-010 | Execute yard relocation jobs. | M | Completed jobs update source and destination inventory. |
| FR-RTG-011 | Represent container acquisition and placement. | M | Ownership transitions remain consistent. |
| FR-RTG-012 | Represent waiting for transportation. | M | Waiting conditions affect RTG state and metrics. |
| FR-RTG-013 | Support configurable equipment movement parameters. | M | Simulation durations reflect the equipment configuration. |
| FR-RTG-014 | Support multiple RTGs per yard block. | S | Configured resource constraints coordinate compatible jobs. |
| FR-RTG-015 | Represent RTG block transfer operations. | S | Valid block reassignment updates the operating area. |
| FR-RTG-016 | Track RTG operational moves. | M | Completed handling jobs update the move counter. |
| FR-RTG-017 | Calculate RTG productivity. | M | Moves per hour follow documented metric definitions. |
| FR-RTG-018 | Represent configurable abstract operational restrictions. | S | Invalid simulated operations are rejected or delayed. |

The RTG model shall represent operational behavior for simulation purposes.

It shall not be treated as certified physical equipment control or a substitute for equipment safety systems.

## 18. RMG Crane Operations — FR-RMG

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-RMG-001 | Represent RMG cranes. | W | RMG entities can be created from configuration. |
| FR-RMG-002 | Represent rail-based operating areas. | W | RMG movement remains within configured rail boundaries. |
| FR-RMG-003 | Support RMG container handling jobs. | W | Valid handling jobs update container inventory. |
| FR-RMG-004 | Support automated yard scenarios. | W | Configured RMG operations participate in automated scenarios. |
| FR-RMG-005 | Support RMG productivity metrics. | W | Completed moves and operating durations are measurable. |
| FR-RMG-006 | Support configurable RMG resource coordination. | W | Shared resource constraints are evaluated consistently. |

RMG functionality shall be introduced after the common equipment framework and initial RTG capabilities have been validated.

## 19. Terminal Truck Operations — FR-TRK

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-TRK-001 | Represent terminal trucks. | M | Truck entities can be created and visualized. |
| FR-TRK-002 | Represent truck trailers. | M | Supported trailer configurations can be visualized. |
| FR-TRK-003 | Assign transportation jobs. | M | Available trucks can receive valid jobs. |
| FR-TRK-004 | Simulate movement along configured routes. | M | Trucks follow valid route definitions. |
| FR-TRK-005 | Support configurable travel speeds. | M | Travel duration reflects configured movement parameters. |
| FR-TRK-006 | Represent loaded and empty truck states. | M | Truck cargo status remains consistent with container ownership. |
| FR-TRK-007 | Execute quay-to-yard transportation. | M | Containers reach their assigned yard transfer locations. |
| FR-TRK-008 | Execute yard-to-quay transportation. | M | Containers reach their assigned quay transfer locations. |
| FR-TRK-009 | Represent waiting queues. | M | Waiting trucks are recorded at applicable resources. |
| FR-TRK-010 | Represent parking and staging areas. | S | Trucks can be assigned to configured staging locations. |
| FR-TRK-011 | Support route selection. | S | Valid routes are selected according to documented policies. |
| FR-TRK-012 | Represent abstract traffic congestion. | S | Shared route constraints influence travel and waiting durations. |
| FR-TRK-013 | Calculate truck cycle time. | M | Cycle time follows documented start and completion events. |
| FR-TRK-014 | Calculate loaded and empty travel distances. | S | Travel metrics distinguish cargo states. |
| FR-TRK-015 | Calculate truck utilization. | M | Utilization is derived from equipment state durations. |

## 20. Automated Vehicle Operations — FR-AGV

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-AGV-001 | Represent automated guided vehicles. | W | AGV entities can be created and visualized. |
| FR-AGV-002 | Support automated transportation job assignment. | W | Available AGVs receive compatible jobs. |
| FR-AGV-003 | Represent configurable automated routes. | W | AGVs follow valid simulated routes. |
| FR-AGV-004 | Represent abstract shared-route coordination. | W | Conflicting simulated resource reservations are managed. |
| FR-AGV-005 | Represent battery state. | W | Battery state changes according to configured simulation rules. |
| FR-AGV-006 | Represent charging stations. | W | Charging resources participate in scheduling. |
| FR-AGV-007 | Calculate automated fleet productivity. | W | Fleet performance metrics are available. |

AGV functionality shall remain independent of physical vehicle control interfaces.

## 21. Gate Operations — FR-GAT

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-GAT-001 | Represent terminal gate lanes. | M | Configured gate lanes are identifiable. |
| FR-GAT-002 | Represent external truck arrivals. | M | Arrival events create or activate truck entities. |
| FR-GAT-003 | Support container receiving operations. | M | Valid receiving operations update terminal inventory. |
| FR-GAT-004 | Support container delivery operations. | M | Valid delivery operations remove containers from terminal inventory. |
| FR-GAT-005 | Represent gate processing durations. | M | Gate service time follows configured simulation parameters. |
| FR-GAT-006 | Represent gate queues. | M | Waiting vehicles are recorded consistently. |
| FR-GAT-007 | Support configurable truck arrival distributions. | S | Generated arrivals follow the selected distribution. |
| FR-GAT-008 | Support appointment-based arrivals. | S | Arrival scheduling can use configured appointment windows. |
| FR-GAT-009 | Calculate gate throughput. | M | Completed transactions are counted over defined intervals. |
| FR-GAT-010 | Calculate external truck turnaround time. | M | Turnaround time is derived from defined entry and exit events. |
| FR-GAT-011 | Represent abstract inspection processes. | S | Configured inspections affect simulated processing time. |
| FR-GAT-012 | Represent gate lane availability. | S | Unavailable lanes do not accept new transactions. |

## 22. Simulation Engine — FR-SIM

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-SIM-001 | Provide an independent simulation engine. | M | Engine executes without a graphical renderer. |
| FR-SIM-002 | Maintain an authoritative simulation clock. | M | Simulation time advances according to engine rules. |
| FR-SIM-003 | Support simulation initialization. | M | Valid configuration produces a consistent initial state. |
| FR-SIM-004 | Support simulation start. | M | Starting a valid scenario enables event processing. |
| FR-SIM-005 | Support simulation pause. | M | Pausing prevents further simulation advancement. |
| FR-SIM-006 | Support simulation resume. | M | Resuming continues from the paused state. |
| FR-SIM-007 | Support simulation stop. | M | Stopping terminates the current execution according to lifecycle rules. |
| FR-SIM-008 | Support simulation reset. | M | Reset restores the configured initial scenario state. |
| FR-SIM-009 | Support single-event execution. | S | Step mode processes the next eligible event. |
| FR-SIM-010 | Support real-time-paced execution. | M | Simulation progression can be paced against wall-clock time. |
| FR-SIM-011 | Support accelerated execution. | M | Simulation can progress faster than wall-clock time when resources permit. |
| FR-SIM-012 | Support headless execution. | M | Scenarios can execute without browser rendering. |
| FR-SIM-013 | Maintain a discrete-event scheduler. | M | Events execute according to documented ordering rules. |
| FR-SIM-014 | Support event priorities. | M | Simultaneous events follow deterministic priority rules. |
| FR-SIM-015 | Support deterministic random number generation. | M | Identical seeds and compatible inputs reproduce random sequences. |
| FR-SIM-016 | Support configurable probability distributions. | S | Supported distributions generate valid simulation inputs. |
| FR-SIM-017 | Maintain simulation entity state. | M | Entity state remains authoritative and consistent. |
| FR-SIM-018 | Support resource allocation. | M | Conflicting resource assignments are prevented. |
| FR-SIM-019 | Support resource waiting queues. | M | Waiting entities are processed according to documented policies. |
| FR-SIM-020 | Support operational state machines. | M | Invalid state transitions are rejected. |
| FR-SIM-021 | Support operational rule evaluation. | M | Invalid simulated operations are rejected or handled consistently. |
| FR-SIM-022 | Maintain simulation event history. | M | Relevant processed events can be inspected. |
| FR-SIM-023 | Support configurable scenario duration. | M | Execution terminates at the defined completion condition. |
| FR-SIM-024 | Support scenario completion reporting. | M | Completed execution produces a result summary. |
| FR-SIM-025 | Support simulation snapshots. | S | Supported engine state can be serialized consistently. |
| FR-SIM-026 | Support snapshot restoration. | S | Compatible snapshots can restore simulation execution state. |
| FR-SIM-027 | Support deterministic event replay. | S | Compatible recorded inputs reproduce expected event sequences. |
| FR-SIM-028 | Support independent scenario replications. | S | Multiple runs can execute using explicitly configured seeds. |
| FR-SIM-029 | Identify stalled simulation conditions. | S | Defined inactivity or resource deadlock conditions are reported. |
| FR-SIM-030 | Maintain separation between simulation and rendering time. | M | Rendering frame rate does not determine authoritative simulation results. |

### 22.1 Simulation Speed Control

Proposed user-selectable execution modes:

| Mode | Description |
|---|---|
| Pause | No simulation advancement |
| Step | Process the next eligible event |
| 0.5x | Half real-time target pace |
| 1x | Real-time target pace |
| 2x | Twice real-time target pace |
| 5x | Five times real-time target pace |
| 10x | Ten times real-time target pace |
| 50x | Fifty times real-time target pace |
| 100x | One hundred times real-time target pace |
| Maximum | Execute without intentional real-time pacing |

Speed multipliers represent requested execution rates rather than guaranteed performance.

## 23. Virtual Terminal Operating System — FR-TOS

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-TOS-001 | Provide a Virtual TOS module. | M | Standalone scenarios can operate without an external TOS. |
| FR-TOS-002 | Generate operational jobs. | M | Valid scenario inputs produce identifiable jobs. |
| FR-TOS-003 | Maintain job identifiers. | M | Each operational job has a unique identifier. |
| FR-TOS-004 | Maintain job priorities. | M | Dispatching can evaluate configured job priorities. |
| FR-TOS-005 | Maintain job lifecycle states. | M | Job transitions follow documented rules. |
| FR-TOS-006 | Assign jobs to compatible equipment. | M | Incompatible equipment assignments are rejected. |
| FR-TOS-007 | Maintain pending job queues. | M | Pending jobs remain available for dispatching. |
| FR-TOS-008 | Support vessel discharge planning. | M | Discharge plans produce valid operational jobs. |
| FR-TOS-009 | Support vessel loading planning. | M | Loading plans produce valid operational jobs. |
| FR-TOS-010 | Support yard storage planning. | M | Valid storage assignments can be requested. |
| FR-TOS-011 | Support yard retrieval planning. | M | Retrieval plans identify required containers and resources. |
| FR-TOS-012 | Support equipment dispatching strategies. | M | Configured strategies influence compatible job assignment. |
| FR-TOS-013 | Support transportation dispatching. | M | Transportation jobs can be assigned to compatible vehicles. |
| FR-TOS-014 | Maintain an operational inventory projection. | M | Virtual TOS inventory agrees with authoritative simulation state. |
| FR-TOS-015 | Support job completion notifications. | M | Completed engine operations update job lifecycle state. |
| FR-TOS-016 | Support job cancellation. | S | Eligible jobs can be cancelled without inconsistent resource ownership. |
| FR-TOS-017 | Support job reassignment. | S | Eligible jobs can be reassigned to compatible resources. |
| FR-TOS-018 | Support configurable planning strategies. | S | Different strategies can be evaluated in scenarios. |
| FR-TOS-019 | Support equipment availability awareness. | M | Unavailable equipment is excluded from incompatible assignments. |
| FR-TOS-020 | Support operational priority changes. | S | Eligible pending jobs reflect approved priority changes. |

### 23.1 Proposed Job Lifecycle

The Virtual TOS shall support a controlled job lifecycle.

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> QUEUED
    QUEUED --> ASSIGNED
    ASSIGNED --> ACCEPTED
    ACCEPTED --> IN_PROGRESS
    IN_PROGRESS --> COMPLETED
    QUEUED --> CANCELLED
    ASSIGNED --> CANCELLED
    IN_PROGRESS --> FAILED
    FAILED --> QUEUED
    COMPLETED --> [*]
    CANCELLED --> [*]
```

Retry, cancellation and reassignment shall be subject to resource ownership and operational consistency rules.

### 23.2 Proposed Job Categories

- VESSEL_DISCHARGE
- VESSEL_LOAD
- QUAY_TO_YARD
- YARD_TO_QUAY
- TRUCK_TO_YARD
- YARD_TO_TRUCK
- YARD_RELOCATION
- GATE_RECEIVING
- GATE_DELIVERY
- EQUIPMENT_REPOSITION
- EQUIPMENT_PARKING

## 24. Operational Analytics — FR-KPI

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-KPI-001 | Provide an operational dashboard. | M | Supported operational indicators are displayed. |
| FR-KPI-002 | Calculate terminal throughput. | M | Throughput follows documented counting rules. |
| FR-KPI-003 | Calculate throughput in TEU. | M | TEU throughput follows configured conversion rules. |
| FR-KPI-004 | Calculate STS productivity. | M | Crane moves per hour are available. |
| FR-KPI-005 | Calculate RTG productivity. | M | RTG moves per hour are available. |
| FR-KPI-006 | Calculate equipment utilization. | M | Utilization is derived from documented equipment states. |
| FR-KPI-007 | Calculate equipment idle time. | M | Idle durations are available by equipment. |
| FR-KPI-008 | Calculate equipment waiting time. | M | Waiting durations are available by equipment. |
| FR-KPI-009 | Calculate equipment availability. | S | Available time follows documented availability rules. |
| FR-KPI-010 | Calculate yard occupancy. | M | Occupancy reflects authoritative inventory. |
| FR-KPI-011 | Calculate yard rehandling moves. | M | Rehandling operations are counted separately. |
| FR-KPI-012 | Calculate internal truck cycle time. | M | Cycle duration follows defined event boundaries. |
| FR-KPI-013 | Calculate external truck turnaround time. | S | Gate entry and exit events determine turnaround time. |
| FR-KPI-014 | Calculate vessel turnaround time. | M | Vessel arrival and departure events determine turnaround time. |
| FR-KPI-015 | Calculate berth occupancy. | S | Berth occupancy is derived from occupied durations. |
| FR-KPI-016 | Calculate resource queue lengths. | M | Queue measurements reflect engine resource state. |
| FR-KPI-017 | Calculate resource waiting durations. | M | Waiting metrics reflect recorded queue events. |
| FR-KPI-018 | Provide time-series operational charts. | S | Supported indicators can be displayed over simulation time. |
| FR-KPI-019 | Provide equipment-level performance comparison. | S | Comparable equipment metrics can be evaluated. |
| FR-KPI-020 | Identify potential operational bottlenecks. | S | Configured analytical rules identify constrained resources. |
| FR-KPI-021 | Export operational results. | S | Supported results can be exported in documented formats. |
| FR-KPI-022 | Provide scenario result summaries. | M | Completed scenarios produce consolidated operational indicators. |

### 24.1 Initial KPI Definitions

| Indicator | Initial Definition |
|---|---|
| Gross Moves per Hour | Completed handling moves divided by gross operating hours |
| Net Moves per Hour | Completed handling moves divided by defined net operating hours |
| Equipment Utilization | Defined productive duration divided by observation duration |
| Equipment Availability | Available duration divided by scheduled duration |
| Yard Occupancy | Occupied capacity divided by applicable configured capacity |
| Truck Cycle Time | Elapsed simulation time between defined cycle events |
| Vessel Turnaround Time | Elapsed simulation time between defined vessel arrival and departure events |
| Berth Occupancy | Occupied berth duration divided by observation duration |
| Average Waiting Time | Total recorded waiting duration divided by completed waiting observations |
| Rehandling Ratio | Rehandling moves divided by defined total handling moves |

Metric definitions shall explicitly identify:

- Numerator.
- Denominator.
- Measurement interval.
- Applicable equipment states.
- Included and excluded events.
- Unit of measurement.
- Treatment of incomplete observations.
- Treatment of zero denominators.

Final metric definitions shall be validated against terminal operational requirements.

## 25. Scenario Management — FR-SCN

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-SCN-001 | Create simulation scenarios. | M | A valid scenario definition can be created. |
| FR-SCN-002 | Maintain scenario identification. | M | Each scenario has an identifiable reference. |
| FR-SCN-003 | Configure terminal infrastructure. | M | Scenarios can reference valid terminal configurations. |
| FR-SCN-004 | Configure equipment quantities. | M | Scenario initialization reflects configured equipment counts. |
| FR-SCN-005 | Configure equipment parameters. | M | Scenario equipment uses validated parameter profiles. |
| FR-SCN-006 | Configure initial container inventory. | M | Initial inventory matches the scenario definition. |
| FR-SCN-007 | Configure vessel operations. | M | Vessel plans are available during scenario execution. |
| FR-SCN-008 | Configure transportation demand. | M | Configured transportation demand produces applicable jobs. |
| FR-SCN-009 | Configure gate demand. | S | Gate arrival events reflect configured demand. |
| FR-SCN-010 | Configure simulation duration. | M | Execution follows the defined completion conditions. |
| FR-SCN-011 | Configure random seeds. | M | Scenario execution uses the configured random seed. |
| FR-SCN-012 | Configure operational strategies. | S | Selected strategies influence scenario behavior. |
| FR-SCN-013 | Save scenario definitions. | M | Supported scenario configuration can be persisted. |
| FR-SCN-014 | Load scenario definitions. | M | Compatible saved scenarios can be restored. |
| FR-SCN-015 | Duplicate scenario definitions. | S | Scenario duplication creates an independent configuration. |
| FR-SCN-016 | Validate scenario definitions. | M | Invalid or inconsistent scenario configurations are reported. |
| FR-SCN-017 | Compare scenario results. | S | Selected scenarios can be compared using consistent metrics. |
| FR-SCN-018 | Export scenario results. | S | Results can be exported in supported formats. |

## 26. External Integrations — FR-INT

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-INT-001 | Provide an integration adapter framework. | M | External interfaces remain separated from the simulation core. |
| FR-INT-002 | Support REST-based integrations. | S | Supported REST contracts can exchange validated data. |
| FR-INT-003 | Support WebSocket-based communication. | S | Supported state updates can be transmitted to clients. |
| FR-INT-004 | Support MQTT telemetry integration. | C | Compatible telemetry messages can be received and validated. |
| FR-INT-005 | Support enterprise messaging integration. | C | Supported message contracts can exchange operational events. |
| FR-INT-006 | Support external TOS job import. | S | Valid external job definitions can enter the integration workflow. |
| FR-INT-007 | Support external TOS inventory import. | S | Compatible inventory definitions can be validated. |
| FR-INT-008 | Support equipment telemetry ingestion. | S | Valid telemetry can update authorized digital twin projections. |
| FR-INT-009 | Support integration message validation. | M | Invalid messages are rejected or quarantined. |
| FR-INT-010 | Support integration event traceability. | M | Relevant messages can be correlated with processing results. |
| FR-INT-011 | Support duplicate message detection. | S | Repeated messages do not create unintended duplicate operations. |
| FR-INT-012 | Support configurable integration endpoints. | M | External endpoints can be configured without modifying core logic. |
| FR-INT-013 | Support integration error reporting. | M | Processing failures generate identifiable diagnostic information. |
| FR-INT-014 | Support integration-independent simulation execution. | M | Standalone simulation remains operational without external services. |

External equipment and TOS integrations shall initially operate through authorized data exchange and simulation interfaces.

Physical equipment command execution is outside the initial scope.

## 27. Digital Twin — FR-DTW

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-DTW-001 | Provide a digital twin visualization mode. | S | Users can distinguish digital twin mode from simulation mode. |
| FR-DTW-002 | Associate external equipment identifiers with digital entities. | M | Valid identifier mappings resolve the intended entities. |
| FR-DTW-003 | Display received equipment positions. | M | Valid position updates affect the corresponding visualization. |
| FR-DTW-004 | Display received equipment operational states. | M | External operational state is distinguishable from simulated state. |
| FR-DTW-005 | Display received container movement information. | S | Valid movement information updates the applicable projection. |
| FR-DTW-006 | Display telemetry freshness indicators. | M | Users can identify outdated or missing telemetry. |
| FR-DTW-007 | Represent communication loss. | M | Disconnected entities receive an identifiable status. |
| FR-DTW-008 | Support historical operational playback. | S | Compatible recorded events can be replayed. |
| FR-DTW-009 | Support digital twin equipment filtering. | S | Users can filter entities by supported attributes. |
| FR-DTW-010 | Provide read-only operational monitoring. | M | Monitoring mode does not issue physical equipment commands. |
| FR-DTW-011 | Support comparison between simulated and observed results. | C | Comparable metrics can be displayed together. |
| FR-DTW-012 | Support data source identification. | M | Observed, simulated and estimated values are distinguishable. |

## 28. Operational Optimization — FR-OPT

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-OPT-001 | Support comparison of equipment quantities. | S | Scenarios with different fleet sizes can be evaluated. |
| FR-OPT-002 | Support comparison of yard allocation strategies. | S | Strategy results can be compared using consistent indicators. |
| FR-OPT-003 | Support comparison of dispatching strategies. | S | Different dispatching policies can be evaluated. |
| FR-OPT-004 | Support comparison of terminal layouts. | S | Compatible layout alternatives can be evaluated. |
| FR-OPT-005 | Support configurable optimization objectives. | C | Supported objectives can be selected and evaluated. |
| FR-OPT-006 | Support automated scenario experimentation. | C | Multiple parameter combinations can be executed. |
| FR-OPT-007 | Support scenario replication analysis. | C | Results from independent replications can be aggregated. |
| FR-OPT-008 | Support sensitivity analysis. | C | Parameter changes can be associated with result variations. |
| FR-OPT-009 | Identify potential capacity improvements. | C | Analytical results identify candidate improvements under stated assumptions. |
| FR-OPT-010 | Support multi-objective scenario evaluation. | W | Alternative scenarios can be compared across multiple objectives. |

Optimization results shall be treated as analytical recommendations.

They shall not be interpreted as guaranteed physical terminal performance.

## 29. Training and Administration — FR-TRN

| ID | Functional Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-TRN-001 | Support predefined training scenarios. | W | Authorized users can load supported training scenarios. |
| FR-TRN-002 | Support configurable training objectives. | W | Scenario objectives can be defined. |
| FR-TRN-003 | Support training session tracking. | W | Session information can be recorded. |
| FR-TRN-004 | Support training performance evaluation. | W | Defined evaluation indicators can be calculated. |
| FR-TRN-005 | Support instructor-controlled scenarios. | W | Authorized instructors can manage supported scenario conditions. |
| FR-TRN-006 | Support training session replay. | W | Compatible session history can be reviewed. |
| FR-TRN-007 | Support user authentication. | W | Authorized identities can access restricted functionality. |
| FR-TRN-008 | Support role-based authorization. | W | Restricted operations enforce configured permissions. |
| FR-TRN-009 | Support administrative configuration management. | W | Authorized administrators can manage supported settings. |
| FR-TRN-010 | Support administrative audit records. | W | Relevant administrative changes produce traceable records. |

Authentication and authorization may be reprioritized as mandatory before confidential data or restricted functionality is introduced.

## 30. Operational Workflow Requirements

### 30.1 Vessel Discharge

The platform shall support a simulated vessel discharge workflow.

```mermaid
flowchart TD
    A[Vessel Discharge Plan]
    B[Virtual TOS Job Generation]
    C[STS Job Assignment]
    D[Transportation Resource Assignment]
    E[STS Container Transfer]
    F[Quay-to-Yard Transportation]
    G[RTG Job Assignment]
    H[Yard Container Placement]
    I[Inventory Update]
    J[Job Completion and KPI Update]

    A --> B --> C --> D --> E --> F --> G --> H --> I --> J
```

The workflow shall maintain container ownership consistency throughout all transfers.

### 30.2 Vessel Loading

```mermaid
flowchart TD
    A[Vessel Loading Plan]
    B[Container Retrieval Request]
    C[RTG Job Assignment]
    D[Transportation Resource Assignment]
    E[Yard Container Retrieval]
    F[Yard-to-Quay Transportation]
    G[STS Job Assignment]
    H[Vessel Container Placement]
    I[Inventory Update]
    J[Job Completion and KPI Update]

    A --> B --> C --> D --> E --> F --> G --> H --> I --> J
```

### 30.3 Gate Receiving

The simulated receiving workflow shall include:

1. External truck arrival.
2. Gate processing.
3. Container receiving validation.
4. Yard storage allocation.
5. Transportation to the assigned yard area.
6. Equipment handling.
7. Yard inventory update.
8. External truck exit.
9. Transaction completion.

### 30.4 Gate Delivery

The simulated delivery workflow shall include:

1. External truck arrival.
2. Gate processing.
3. Container retrieval request.
4. Yard equipment assignment.
5. Container retrieval.
6. Container transfer to the assigned truck.
7. Inventory update.
8. External truck exit.
9. Transaction completion.

## 31. Functional Consistency Requirements

The following rules shall apply across functional domains:

| ID | Rule |
|---|---|
| BR-001 | Every active entity shall have a unique internal identifier. |
| BR-002 | Every container shall have one authoritative location or ownership state. |
| BR-003 | Conflicting container storage assignments shall be prevented. |
| BR-004 | Equipment shall execute only compatible jobs. |
| BR-005 | Operational state transitions shall follow documented rules. |
| BR-006 | Simulation events shall follow deterministic ordering policies. |
| BR-007 | Simulation time shall not move backward during normal execution. |
| BR-008 | Resource ownership shall remain consistent during transfers. |
| BR-009 | Completed jobs shall not be counted more than once. |
| BR-010 | Invalid configurations shall be reported before applicable execution. |
| BR-011 | Rendering shall not independently modify authoritative simulation state. |
| BR-012 | External integration data shall be validated before acceptance. |
| BR-013 | Simulation and observed digital twin data shall remain distinguishable. |
| BR-014 | Operational metrics shall follow documented measurement definitions. |
| BR-015 | Failed operations shall preserve or restore consistent state. |

## 32. Requirements Traceability Matrix

The initial requirements traceability matrix shall associate functional domains with the proposed development roadmap.

| Domain | Requirement Range | Reference Sprint |
|---|---|---|
| Application | FR-APP-001–010 | 00–01 |
| Visualization | FR-3D-001–018 | 01 |
| Terminal Infrastructure | FR-TRM-001–015 | 02 |
| Vessel Management | FR-VSL-001–012 | 02, 05 |
| Container Management | FR-CNT-001–018 | 03 |
| Yard Management | FR-YRD-001–018 | 02, 06, 09 |
| Equipment Framework | FR-EQP-001–014 | 04 |
| STS Operations | FR-STS-001–016 | 05 |
| RTG Operations | FR-RTG-001–018 | 06 |
| RMG Operations | FR-RMG-001–006 | Future |
| Truck Operations | FR-TRK-001–015 | 07 |
| AGV Operations | FR-AGV-001–007 | Future |
| Gate Operations | FR-GAT-001–012 | 10 |
| Simulation Engine | FR-SIM-001–030 | 08 |
| Virtual TOS | FR-TOS-001–020 | 09 |
| Operational Analytics | FR-KPI-001–022 | 11 |
| Scenario Management | FR-SCN-001–018 | 12 |
| External Integrations | FR-INT-001–014 | 13 |
| Digital Twin | FR-DTW-001–012 | 14 |
| Optimization | FR-OPT-001–010 | 15 |
| Training and Administration | FR-TRN-001–010 | Future |

The sprint references identify primary implementation phases.

Supporting contracts and prerequisite functionality may be introduced during earlier sprints.

Individual requirements shall be assigned to development issues before implementation.

## 33. Requirements Verification Strategy

Each approved functional requirement shall be associated with an appropriate verification method.

| Method | Responsibility |
|---|---|
| Unit Test | Verify isolated functional behavior |
| Integration Test | Verify collaboration between components |
| End-to-End Test | Verify complete application workflows |
| Visual Inspection | Verify graphical representation |
| Scenario Test | Verify operational simulation behavior |
| Analytical Validation | Verify operational metric calculations |
| Demonstration | Verify supported user-facing functionality |
| Acceptance Test | Verify stakeholder-approved criteria |

Requirement verification shall produce identifiable evidence.

## 34. Acceptance Test Identification

Acceptance tests shall use traceable identifiers.

Example:

`AT-FR-SIM-015-001`

| Attribute | Example |
|---|---|
| Requirement | FR-SIM-015 |
| Acceptance Test | AT-FR-SIM-015-001 |
| Objective | Verify deterministic random sequences |
| Preconditions | Compatible engine version and identical seed |
| Procedure | Execute equivalent configured simulation runs |
| Expected Result | Matching applicable random sequences and deterministic results |
| Evidence | Automated test execution record |

Detailed acceptance test specifications shall be maintained as functionality is implemented.

## 35. Initial Implementation Baseline

The initial Sprint 00 foundation provides the following relevant capabilities.

| Requirement | Initial Status |
|---|---|
| FR-APP-001 | Implemented and initially verified |
| FR-APP-002 | Implemented and initially verified |
| FR-APP-003 | Implemented and initially verified |
| Remaining requirements | Proposed or pending implementation |

The existence of application dependencies or repository directories shall not be considered evidence of completed functional implementation.

## 36. Minimum Viable Product

The proposed RPTS Minimum Viable Product shall include:

- Browser-based application.
- Interactive three-dimensional terminal scene.
- Configurable terminal infrastructure.
- Container representation.
- Vessel representation.
- Common equipment framework.
- STS crane simulation.
- RTG crane simulation.
- Terminal truck simulation.
- Independent simulation engine.
- Basic Virtual TOS.
- Vessel discharge workflow.
- Vessel loading workflow.
- Yard inventory management.
- Basic operational analytics.
- Basic scenario configuration.

The initial MVP is expected to emerge progressively through Sprints 01–12.

Final MVP acceptance shall depend on approved functional criteria rather than sprint completion alone.

## 37. Product Evolution

Future product capabilities may include:

- Advanced terminal configuration.
- Automated terminal scenarios.
- RMG equipment.
- AGV fleets.
- Reach stackers.
- Empty container handlers.
- External TOS integrations.
- Digital twin visualization.
- Historical playback.
- Advanced operational analytics.
- Automated experimentation.
- Optimization services.
- Training environments.
- Multi-terminal management.
- Enterprise administration.

Additional functional domains shall be introduced through controlled requirements revisions.

## 38. Scope Exclusions

The initial product shall not include:

- Certified physical crane control.
- Direct PLC control.
- Safety-critical equipment control.
- Certified collision prevention systems.
- Certified equipment operator qualification.
- Guaranteed operational performance predictions.
- Replacement of production TOS functionality.
- Unrestricted access to confidential terminal data.

Any future expansion into these areas shall require separate technical, operational, regulatory and safety evaluation.

## 39. Requirements Change Management

Functional requirements shall be maintained through controlled source code management.

Changes shall include:

- Requirement identifier.
- Change description.
- Business justification.
- Priority impact.
- Architectural impact.
- Implementation impact.
- Acceptance criteria impact.
- Approval status.

Requirements changes shall be reviewed before implementation.

## 40. Related Documents

- [Project Overview](../architecture/01-project-overview.md)
- [Software Architecture](../architecture/02-software-architecture.md)
- [Architecture Principles](../architecture/03-architecture-principles.md)
- [Development Standards](../architecture/06-development-standards.md)
- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md)
- [ADR-006 — 3D Rendering Engine](../adr/ADR-006-3d-rendering-engine.md)
- [Non-Functional Requirements](non-functional-requirements.md)
- [Simulation Engine](../simulation/simulation-engine.md)
- [Terminal Model](../simulation/terminal-model.md)
- [Equipment Model](../simulation/equipment-model.md)

## 41. Conclusion

The Functional Requirements Specification establishes the initial functional baseline for the RAFTEC Port Terminal Simulator.

The requirements shall guide architecture decisions, development planning, implementation activities, automated testing, functional verification and product acceptance.

The specification shall evolve progressively according to validated operational requirements, stakeholder feedback and product development experience.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Functional Requirements Specification — RPTS-REQ-001
