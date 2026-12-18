# RAFTEC Port Terminal Simulator

## Non-Functional Requirements Specification

| Attribute | Description |
|---|---|
| Document ID | RPTS-REQ-002 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Non-Functional Requirements Specification |
| Version | 1.0 |
| Application Version | 0.1.0 |
| Document Type | NFRS |
| Status | Draft |
| Classification | Proprietary |

## 1. Introduction

This document defines the non-functional requirements of the RAFTEC Port Terminal Simulator.

The specification establishes quality attributes, engineering objectives, performance targets, architectural constraints and verification criteria applicable to the development and operation of RPTS.

The requirements complement the Functional Requirements Specification and shall guide software architecture, implementation, testing, infrastructure provisioning and operational acceptance.

## 2. Objectives

The non-functional requirements shall establish:

- Application performance objectives.
- Simulation processing capacity.
- Three-dimensional rendering performance.
- Software reliability.
- Operational availability.
- Information security.
- Data integrity.
- Simulation determinism.
- Infrastructure portability.
- Software maintainability.
- Automated verification.
- Operational observability.
- Deployment reproducibility.
- Backup and recovery capabilities.
- Documentation quality.
- Long-term architectural scalability.

## 3. Quality Model

The RPTS quality model shall consider software quality characteristics associated with ISO/IEC 25010, supplemented by simulation-specific and rendering-specific requirements.

Reference to the standard does not constitute formal certification or demonstrated compliance.

## 4. Requirements Identification

Non-functional requirements shall use the following identification format:

`NFR-CATEGORY-NNN`

Examples:

- NFR-PER-001
- NFR-SEC-001
- NFR-DET-001
- NFR-GFX-001

Requirement identifiers shall remain stable throughout the product lifecycle.

## 5. Requirements Prioritization

| Code | Priority |
|---|---|
| M | Must Have |
| S | Should Have |
| C | Could Have |
| W | Won't Have Now |

Priorities shall apply to the corresponding implementation phase.

All numerical performance objectives in this document shall initially be considered proposed engineering targets until validated through reproducible benchmarks.

## 6. Reference Workload Profiles

| Resource | P1 Development | P2 Small | P3 Medium | P4 Large | P5 Enterprise |
|---|---:|---:|---:|---:|---:|
| Containers | 1,000 | 5,000 | 20,000 | 50,000 | 100,000 |
| STS Cranes | 2 | 4 | 8 | 16 | 24 |
| RTG/RMG Cranes | 4 | 12 | 30 | 60 | 100 |
| Trucks/AGVs | 10 | 30 | 100 | 200 | 400 |
| Berths | 1 | 2 | 3 | 6 | 8 |
| Yard Blocks | 4 | 12 | 30 | 60 | 100 |
| Vessels | 1 | 2 | 3 | 6 | 8 |
| Simulation Duration | 1 hour | 24 hours | 7 days | 30 days | 90 days |

These profiles represent synthetic benchmark workloads.

Container quantities represent scenario inventory and do not necessarily represent the number of simultaneously visible graphical objects.

Workload definitions shall additionally specify operational demand, event density, equipment activity, asset complexity and simulation configuration.

## 7. Performance — NFR-PER

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-PER-001 | Minimize application initialization time. | M | P1 initializes within 5 seconds on the reference environment. |
| NFR-PER-002 | Maintain responsive user interactions. | M | Measured p95 interaction latency does not exceed 100 ms under P1. |
| NFR-PER-003 | Maintain responsive health endpoints. | M | Health endpoint p95 response time does not exceed 200 ms under the defined baseline load. |
| NFR-PER-004 | Control browser memory consumption. | M | P1 browser memory remains within the proposed 512 MiB budget. |
| NFR-PER-005 | Control application container memory consumption. | M | Idle production application remains within 128 MiB under the baseline configuration. |
| NFR-PER-006 | Support accelerated simulation execution. | M | Headless simulation can execute faster than real time under the reference workload. |
| NFR-PER-007 | Establish simulation event throughput. | M | Reference benchmark targets at least 10,000 processed events per second. |
| NFR-PER-008 | Avoid prolonged main-thread blocking. | M | Rendering and simulation profiling identifies and controls long-running tasks. |
| NFR-PER-009 | Support performance profiling. | M | CPU, memory and execution duration can be measured. |
| NFR-PER-010 | Establish performance regression controls. | S | Significant regressions against an approved baseline are reported. |

## 8. Scalability — NFR-SCA

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-SCA-001 | Support the P1 reference workload. | M | P1 executes within approved resource limits. |
| NFR-SCA-002 | Support the P2 reference workload. | M | P2 executes within approved resource limits. |
| NFR-SCA-003 | Support progressive expansion to P3. | S | P3 completes the defined benchmark scenario. |
| NFR-SCA-004 | Support future P4 workloads. | C | Architectural limitations and required resources are documented. |
| NFR-SCA-005 | Support future P5 workloads. | W | Enterprise workload feasibility is evaluated through dedicated benchmarks. |
| NFR-SCA-006 | Support independent simulation instances. | S | Concurrent instances maintain isolated state. |
| NFR-SCA-007 | Support future simulation worker execution. | S | Engine contracts permit execution outside the presentation thread. |
| NFR-SCA-008 | Support progressive infrastructure expansion. | S | Additional services can be introduced without redesigning the simulation core. |

## 9. Reliability — NFR-REL

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-REL-001 | Maintain stable application execution. | M | A two-hour P1 endurance test completes without unhandled application failures. |
| NFR-REL-002 | Handle invalid configuration gracefully. | M | Invalid configurations produce identifiable validation errors. |
| NFR-REL-003 | Preserve state consistency during failed operations. | M | Failure tests demonstrate consistent authoritative state. |
| NFR-REL-004 | Prevent duplicate event processing effects. | M | Repeated delivery of applicable event identifiers does not duplicate state transitions. |
| NFR-REL-005 | Release graphical resources correctly. | M | Repeated scene initialization and disposal do not produce unbounded resource growth. |
| NFR-REL-006 | Handle unavailable external services. | M | Standalone simulation remains operational without optional integrations. |
| NFR-REL-007 | Detect stalled simulation execution. | S | Defined stalled conditions generate diagnostic information. |
| NFR-REL-008 | Support controlled simulation termination. | M | Simulation can terminate without leaving inconsistent resource ownership. |

## 10. Availability — NFR-AVL

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-AVL-001 | Provide an application health endpoint. | M | The health endpoint returns an identifiable application status. |
| NFR-AVL-002 | Provide container health monitoring. | M | Docker exposes the application health status. |
| NFR-AVL-003 | Support process recovery after unexpected termination. | M | The configured restart policy restores a terminated application process. |
| NFR-AVL-004 | Establish an initial availability objective. | S | Monthly availability is measured against a proposed 99.5% objective. |
| NFR-AVL-005 | Support planned maintenance procedures. | M | Maintenance and expected interruptions are documented. |
| NFR-AVL-006 | Monitor external application accessibility. | S | An independent monitoring service records endpoint availability. |

The initial single-VPS architecture shall not be classified as highly available.

The availability objective is an engineering target rather than a contractual service-level agreement.

## 11. Security — NFR-SEC

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-SEC-001 | Protect external communication using HTTPS. | M | Production endpoints present valid TLS certificates. |
| NFR-SEC-002 | Prevent credentials from being committed to source control. | M | Repository review and secret scanning identify no unauthorized credentials. |
| NFR-SEC-003 | Protect deployment credentials. | M | Registry and infrastructure credentials use controlled storage. |
| NFR-SEC-004 | Execute application containers without unnecessary privileges. | M | Production runtime identity is non-root. |
| NFR-SEC-005 | Restrict unnecessary network exposure. | M | External port inspection confirms approved services only. |
| NFR-SEC-006 | Validate external input. | M | Invalid input is rejected through documented validation rules. |
| NFR-SEC-007 | Protect confidential configuration. | M | Confidential values are excluded from public runtime configuration. |
| NFR-SEC-008 | Review third-party dependency vulnerabilities. | M | Dependency security findings are evaluated before release. |
| NFR-SEC-009 | Support container vulnerability scanning. | S | Approved image scanning produces reviewable results. |
| NFR-SEC-010 | Enforce authentication for restricted functionality. | M | Unauthorized identities cannot access protected resources when introduced. |
| NFR-SEC-011 | Enforce role-based authorization. | M | Restricted operations reject identities without required permissions. |
| NFR-SEC-012 | Protect customer operational data. | M | Data access, storage and disclosure follow approved security requirements. |
| NFR-SEC-013 | Maintain security-relevant audit records. | S | Applicable authentication and administrative events are traceable. |
| NFR-SEC-014 | Apply least-privilege integration permissions. | M | Integration identities receive only required permissions. |

Authentication and authorization shall be mandatory before introducing confidential data or restricted operational functionality.

The initial foundation application shall not be considered a complete enterprise security boundary.

## 12. Usability — NFR-USA

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-USA-001 | Provide consistent application navigation. | M | Available modules follow a common navigation structure. |
| NFR-USA-002 | Provide consistent graphical controls. | M | Common operations use consistent interaction patterns. |
| NFR-USA-003 | Display understandable application errors. | M | Errors identify the affected operation and applicable corrective information. |
| NFR-USA-004 | Provide visible simulation status. | M | Running, paused, stopped and completed states are distinguishable. |
| NFR-USA-005 | Provide consistent operational terminology. | M | Interface terminology follows the approved domain glossary. |
| NFR-USA-006 | Support desktop-oriented operational interfaces. | M | Core workflows operate at 1920 × 1080 and 1366 × 768 resolutions. |
| NFR-USA-007 | Support large-screen operational visualization. | S | Dashboard and visualization layouts can be evaluated at 4K resolution. |
| NFR-USA-008 | Support future multilingual interfaces. | C | User-facing labels can be separated from application logic. |

## 13. Accessibility — NFR-ACC

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-ACC-001 | Provide keyboard-accessible application navigation. | M | Standard navigation controls operate using keyboard input. |
| NFR-ACC-002 | Maintain readable text contrast. | M | Applicable interface elements satisfy approved contrast criteria. |
| NFR-ACC-003 | Avoid exclusive reliance on color. | M | Important operational states have additional labels or indicators. |
| NFR-ACC-004 | Provide accessible control identification. | M | Interactive controls have appropriate accessible names. |
| NFR-ACC-005 | Support alternative operational information views. | S | Essential simulation information is available outside the 3D viewport. |
| NFR-ACC-006 | Evaluate accessibility against WCAG 2.2 AA. | S | Applicable interface components undergo documented accessibility review. |

Three-dimensional interaction limitations shall be documented separately.

Formal accessibility conformance shall require dedicated evaluation.

## 14. Maintainability — NFR-MNT

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-MNT-001 | Maintain modular software architecture. | M | Components follow documented architectural boundaries. |
| NFR-MNT-002 | Maintain framework-independent simulation logic. | M | Simulation core has no dependency on Vue, Nuxt, Pinia or Three.js. |
| NFR-MNT-003 | Maintain strict TypeScript validation. | M | Application type checking completes successfully. |
| NFR-MNT-004 | Maintain consistent naming conventions. | M | Source code follows documented naming standards. |
| NFR-MNT-005 | Maintain dependency traceability. | M | Dependency versions are recorded through package manifests and lockfiles. |
| NFR-MNT-006 | Maintain architectural decision records. | M | Significant architecture changes have corresponding ADRs. |
| NFR-MNT-007 | Avoid unnecessary code duplication. | S | Code review identifies and evaluates repeated implementations. |
| NFR-MNT-008 | Maintain separation between configuration and implementation. | M | Supported parameters can change without modifying application logic. |

## 15. Portability — NFR-POR

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-POR-001 | Support Linux development environments. | M | Development workflows execute on the reference Linux environment. |
| NFR-POR-002 | Support containerized production execution. | M | Production image executes using Docker Engine. |
| NFR-POR-003 | Support Docker Compose deployment. | M | Approved Compose configurations validate and execute. |
| NFR-POR-004 | Support AMD64 production infrastructure. | M | Published linux/amd64 images execute successfully. |
| NFR-POR-005 | Support Chromium-based browsers. | M | Defined application workflows pass browser compatibility tests. |
| NFR-POR-006 | Support Firefox browsers. | M | Defined application workflows pass browser compatibility tests. |
| NFR-POR-007 | Support future ARM64 environments. | C | Multi-architecture compatibility is evaluated before adoption. |

The browser compatibility matrix shall identify the actual tested browser versions.

## 16. Interoperability — NFR-INT

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-INT-001 | Maintain documented integration contracts. | M | Supported interfaces have identifiable schemas and specifications. |
| NFR-INT-002 | Support standardized JSON data exchange. | M | Supported messages can be serialized and validated. |
| NFR-INT-003 | Support API version management. | M | Breaking interface changes follow documented versioning rules. |
| NFR-INT-004 | Support integration adapter isolation. | M | External protocol implementations remain outside the simulation core. |
| NFR-INT-005 | Support message correlation identifiers. | S | Related requests, responses and events can be correlated. |
| NFR-INT-006 | Support integration failure handling. | M | Failed external interactions produce controlled diagnostic results. |
| NFR-INT-007 | Support documented measurement unit conversion. | M | External measurements are converted consistently to internal units. |

## 17. Testability — NFR-TST

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-TST-001 | Support automated unit testing. | M | Unit tests execute through the approved test framework. |
| NFR-TST-002 | Support automated integration testing. | M | Component interaction tests execute independently of production infrastructure. |
| NFR-TST-003 | Support headless simulation testing. | M | Simulation scenarios execute without graphical rendering. |
| NFR-TST-004 | Support deterministic test fixtures. | M | Fixed inputs and seeds produce reproducible results. |
| NFR-TST-005 | Establish simulation core coverage objectives. | S | Line and branch coverage each target at least 80%. |
| NFR-TST-006 | Support end-to-end application testing. | S | Approved workflows can be verified through automated browser tests. |
| NFR-TST-007 | Support automated build verification. | M | CI validates type checking, tests and production builds. |
| NFR-TST-008 | Support container execution verification. | M | CI validates the production container health endpoint. |

Code coverage shall supplement, rather than replace, meaningful behavioral and invariant testing.

## 18. Observability — NFR-OBS

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-OBS-001 | Provide identifiable application logs. | M | Application startup and failures generate diagnostic records. |
| NFR-OBS-002 | Support structured logging. | S | Supported records contain consistent machine-readable fields. |
| NFR-OBS-003 | Distinguish wall-clock and simulation timestamps. | M | Relevant event records identify their time reference. |
| NFR-OBS-004 | Expose simulation execution metrics. | M | Event counts, execution duration and simulation time are measurable. |
| NFR-OBS-005 | Expose rendering performance metrics. | S | FPS, frame duration and graphical resource statistics are measurable. |
| NFR-OBS-006 | Monitor container resource consumption. | M | CPU and memory usage can be inspected. |
| NFR-OBS-007 | Support future centralized monitoring. | S | Metrics can be exposed through documented integration interfaces. |
| NFR-OBS-008 | Support operational alerting. | C | Approved monitoring conditions can generate notifications. |

## 19. Data Integrity — NFR-DAT

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-DAT-001 | Maintain unique entity identifiers. | M | Duplicate identifiers are rejected. |
| NFR-DAT-002 | Maintain authoritative container ownership. | M | Invariant tests prevent conflicting ownership states. |
| NFR-DAT-003 | Maintain consistent resource allocation. | M | Resource reservation tests prevent conflicting assignments. |
| NFR-DAT-004 | Maintain valid inventory relationships. | M | Inventory reconciliation identifies no invalid references. |
| NFR-DAT-005 | Maintain atomic logical state transitions. | M | Failed transitions do not leave partially applied authoritative state. |
| NFR-DAT-006 | Maintain configuration schema versions. | M | Configuration compatibility can be evaluated before loading. |
| NFR-DAT-007 | Validate imported scenario data. | M | Invalid scenario definitions are rejected before execution. |
| NFR-DAT-008 | Preserve simulation result traceability. | M | Results identify the scenario, seed and applicable engine version. |

## 20. Simulation Determinism — NFR-DET

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-DET-001 | Maintain an authoritative simulation clock. | M | Engine time advances according to documented scheduling rules. |
| NFR-DET-002 | Use deterministic event ordering. | M | Equivalent event queues produce equivalent execution sequences. |
| NFR-DET-003 | Use seeded random number generation. | M | Identical seeds and algorithm versions produce identical random sequences. |
| NFR-DET-004 | Separate simulation time from wall-clock time. | M | Execution pacing does not modify authoritative simulation outcomes. |
| NFR-DET-005 | Separate simulation state from rendering state. | M | Rendering frame rate does not change simulation results. |
| NFR-DET-006 | Support reproducible simulation execution. | M | Equivalent supported runs produce matching canonical results. |
| NFR-DET-007 | Maintain deterministic resource queue policies. | M | Equivalent requests produce equivalent allocation order. |
| NFR-DET-008 | Support deterministic snapshot restoration. | S | Restored snapshots reproduce subsequent execution results. |
| NFR-DET-009 | Maintain random generator algorithm traceability. | M | Simulation metadata identifies the applicable random generator version. |
| NFR-DET-010 | Establish deterministic regression tests. | M | All approved determinism tests pass. |

Deterministic equivalence shall apply to compatible engine versions, initial state, configuration, random seeds and ordered external inputs.

Floating-point values shall use documented comparison tolerances where exact equality is inappropriate.

External live telemetry shall not be assumed deterministic unless recorded and replayed through controlled input contracts.

## 21. Rendering Performance — NFR-GFX

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-GFX-001 | Maintain responsive P1 rendering. | M | Median frame rate targets at least 60 FPS on the reference graphics environment. |
| NFR-GFX-002 | Maintain responsive P2 rendering. | M | Median frame rate targets at least 30 FPS on the reference graphics environment. |
| NFR-GFX-003 | Support efficient repeated-object rendering. | M | Repeated container models use instancing or an equivalent validated technique. |
| NFR-GFX-004 | Support graphical resource reuse. | M | Compatible objects share geometries and materials where appropriate. |
| NFR-GFX-005 | Support visibility-based rendering optimization. | M | Applicable objects outside the visible region can be excluded from rendering. |
| NFR-GFX-006 | Support configurable level of detail. | S | Model complexity can be reduced according to viewing conditions. |
| NFR-GFX-007 | Support configurable rendering quality. | S | Supported quality settings modify rendering workload. |
| NFR-GFX-008 | Support graphical resource disposal. | M | Removed scenes release owned graphical resources. |
| NFR-GFX-009 | Handle graphics initialization failure. | M | Unsupported graphics environments produce understandable diagnostics. |
| NFR-GFX-010 | Support rendering-independent simulation execution. | M | Headless execution does not require WebGL or Three.js. |

### 21.1 Proposed Rendering Targets

| Profile | Median FPS Target | Browser Memory Target |
|---|---:|---:|
| P1 | 60 | 512 MiB |
| P2 | 30 | 1 GiB |
| P3 | To be established | To be established |
| P4 | To be established | To be established |
| P5 | To be established | To be established |

The initial rendering benchmark shall use a 1920 × 1080 viewport, a documented camera path, a defined graphics quality preset and a minimum 60-second measurement interval after scene initialization.

Browser memory shall be measured using a documented process-level or browser-specific measurement method.

Measurements obtained through different methods shall not be treated as directly equivalent.

## 22. Backup and Recovery — NFR-REC

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-REC-001 | Maintain infrastructure configuration backups. | M | Approved configuration can be restored. |
| NFR-REC-002 | Maintain deployment rollback information. | M | Previous approved application image references are available. |
| NFR-REC-003 | Protect confidential backup artifacts. | M | Backup access follows approved security controls. |
| NFR-REC-004 | Support infrastructure reconstruction. | M | A compatible replacement environment can be provisioned from documentation. |
| NFR-REC-005 | Establish an initial recovery time objective. | S | Recovery tests target an RTO of four hours or less. |
| NFR-REC-006 | Establish an initial recovery point objective. | S | Future persistent data recovery targets an RPO of 24 hours or less. |

RTO and RPO objectives shall be validated through actual recovery exercises.

The persistent data RPO shall become applicable when persistent application data is introduced.

## 23. Deployability — NFR-DEP

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-DEP-001 | Support reproducible production builds. | M | Approved source revisions can produce functionally equivalent production artifacts. |
| NFR-DEP-002 | Support automated continuous integration. | M | Repository changes trigger applicable validation workflows. |
| NFR-DEP-003 | Support automated container publication. | M | Validated revisions produce identifiable registry artifacts. |
| NFR-DEP-004 | Maintain source-to-image traceability. | M | Published image metadata identifies the source revision. |
| NFR-DEP-005 | Support immutable deployment references. | M | Production deployment can reference an approved image digest. |
| NFR-DEP-006 | Control application startup duration. | M | Production container targets healthy status within 30 seconds under baseline conditions. |
| NFR-DEP-007 | Support controlled application rollback. | M | Previous compatible releases can be restored. |
| NFR-DEP-008 | Support production deployment without source compilation. | M | Production infrastructure consumes published container images. |

## 24. Documentation — NFR-DOC

| ID | Requirement | Priority | Verification Criteria |
|---|---|---|---|
| NFR-DOC-001 | Maintain project architecture documentation. | M | Current architecture is described in the repository. |
| NFR-DOC-002 | Maintain functional and non-functional requirements. | M | Requirements have stable identifiers and verification criteria. |
| NFR-DOC-003 | Maintain development procedures. | M | A developer can initialize the environment using documented instructions. |
| NFR-DOC-004 | Maintain deployment and recovery procedures. | M | Authorized operators can follow approved infrastructure procedures. |
| NFR-DOC-005 | Maintain simulation model documentation. | M | Engine behavior, assumptions and operational rules are documented. |
| NFR-DOC-006 | Maintain documentation traceability. | M | Documents are version-controlled and associated with relevant implementation changes. |

## 25. Performance Architecture

The RPTS architecture shall separate simulation processing, graphical rendering and application presentation.

```mermaid
flowchart TD
    UI[Nuxt and Vue Presentation]
    APP[Application Controller]
    ENG[Simulation Engine]
    STATE[Authoritative State]
    PROJ[State Projection]
    GFX[Three.js Renderer]
    MET[Performance Metrics]

    UI --> APP
    APP --> ENG
    ENG --> STATE
    STATE --> PROJ
    PROJ --> GFX
    ENG --> MET
    GFX --> MET
    MET --> UI
```

The simulation engine shall remain independent of rendering frequency.

The graphical renderer shall consume state projections and may interpolate visual movement between authoritative simulation states.

Graphical interpolation shall not independently change operational state.

## 26. Simulation Execution Environments

| Environment | Responsibility | Implementation Status |
|---|---|---|
| Browser Main Thread | Initial interactive simulation | Planned |
| Browser Web Worker | Isolated simulation processing | Planned |
| Node.js Headless | Automated scenario execution | Planned |
| Node.js Worker Threads | Parallel independent scenarios | Candidate |
| Distributed Workers | Enterprise scenario experimentation | Future |

Execution environment changes shall preserve applicable simulation contracts and deterministic behavior.

Parallel execution of independent scenarios shall be preferred before introducing parallel processing of a single authoritative simulation instance.

## 27. Simulation Processing Targets

| Metric | Initial Target | Advanced Target |
|---|---:|---:|
| Reference event throughput | 10,000 events/s | 100,000 events/s |
| Real-time execution | 1x | 1x |
| Accelerated execution | 10x | 100x or higher |
| Determinism test success | 100% | 100% |
| Core line coverage | 80% | 90% |
| Core branch coverage | 80% | 90% |
| Independent scenario concurrency | 1 | Hardware dependent |

Event throughput shall be measured using a version-controlled workload containing representative event handlers, resource operations and state transitions.

Synthetic empty-event benchmarks shall be reported separately from operational scenario benchmarks.

## 28. Graphical Optimization Strategy

The graphical architecture shall progressively evaluate:

- Instanced rendering.
- Shared geometry.
- Shared materials.
- Frustum culling.
- Spatial indexing.
- Configurable level of detail.
- Texture optimization.
- Asset compression.
- Controlled shadow quality.
- Configurable device pixel ratio.
- Efficient state projections.
- Reduced reactive object overhead.
- Explicit graphical resource disposal.
- Configurable graphical update frequency.

Optimization decisions shall be based on measured performance rather than assumptions.

## 29. Reference Benchmark Environment

Each benchmark shall identify:

| Attribute | Required Information |
|---|---|
| Benchmark ID | Unique benchmark reference |
| Application Version | Tested RPTS version |
| Git Commit | Source revision |
| Engine Version | Simulation engine version |
| Operating System | Name and version |
| Processor | CPU model and logical processor count |
| Memory | Installed RAM |
| Graphics Processor | GPU model |
| Graphics Driver | Driver version |
| Browser | Name and version |
| Node.js | Runtime version |
| Resolution | Viewport dimensions |
| Device Pixel Ratio | Effective rendering scale |
| Graphics Quality | Selected quality preset |
| Scenario | Reference workload identifier |
| Random Seed | Simulation seed |
| Execution Mode | Interactive or headless |
| Warm-up Period | Excluded initialization interval |
| Measurement Duration | Benchmark observation interval |
| Background Workload | Relevant competing processes |

Benchmark results without sufficient environment information shall not be used as definitive acceptance evidence.

## 30. Performance Measurement Indicators

| Indicator | Unit |
|---|---|
| Frames per Second | FPS |
| Frame Duration | Milliseconds |
| Application Initialization | Milliseconds |
| User Interaction Latency | Milliseconds |
| API Response Latency | Milliseconds |
| Simulation Event Throughput | Events per second |
| Simulation Acceleration | Simulated time / wall-clock time |
| CPU Utilization | Percentage |
| Browser Memory | MiB |
| Container Memory | MiB |
| GPU Memory | MiB, where measurable |
| Draw Calls | Calls per frame |
| Rendered Triangles | Triangles per frame |
| Active Entities | Count |
| Scheduled Events | Count |
| Resource Queue Length | Count |

Performance reports should include median, p95 and maximum observations where appropriate.

Frame duration percentiles shall complement average or median FPS measurements.

## 31. Availability Measurement

Application availability shall be measured using externally observed service accessibility.

The proposed calculation is:

Availability = Available Observation Time / Total Applicable Observation Time × 100

Measurement policies shall define:

- Monitoring interval.
- Endpoint selection.
- Timeout conditions.
- Treatment of planned maintenance.
- Treatment of monitoring failures.
- Observation period.
- Incident classification.

Initial monthly availability objective: 99.5%.

Future monthly availability objective: 99.9%, subject to infrastructure improvements.

## 32. Performance Regression Management

Performance regression testing shall compare compatible application versions against an approved baseline.

Proposed investigation thresholds:

| Metric | Investigation Threshold |
|---|---:|
| Event throughput reduction | Greater than 10% |
| Median FPS reduction | Greater than 10% |
| p95 frame duration increase | Greater than 15% |
| Browser memory increase | Greater than 15% |
| Container memory increase | Greater than 15% |
| Application startup increase | Greater than 20% |
| API p95 latency increase | Greater than 20% |

Threshold violations shall initially trigger investigation rather than automatic release rejection.

Blocking thresholds shall be introduced after benchmark variability has been established.

## 33. Endurance Testing

Endurance testing shall evaluate sustained execution.

| Test | Proposed Duration | Purpose |
|---|---:|---|
| P1 Interactive | 2 hours | Application and rendering stability |
| P2 Interactive | 4 hours | Sustained operational visualization |
| Headless Simulation | 8 hours maximum wall-clock observation | Processing stability |
| Production Application | 24 hours | Container and service stability |
| Repeated Scene Lifecycle | 100 iterations | Graphical resource management |

Endurance tests shall monitor:

- Unhandled errors.
- Memory growth.
- Resource ownership consistency.
- Event queue growth.
- Rendering performance degradation.
- Unexpected process termination.
- Simulation progress.

Test scenarios shall include explicit completion conditions.

## 34. Non-Functional Verification Matrix

| Category | Primary Verification Method |
|---|---|
| Performance | Controlled benchmarks |
| Scalability | Workload profile testing |
| Reliability | Endurance and failure testing |
| Availability | External monitoring |
| Security | Configuration review and security testing |
| Usability | Functional evaluation |
| Accessibility | Automated and manual accessibility review |
| Maintainability | Architecture and source code review |
| Portability | Environment compatibility testing |
| Interoperability | Contract and integration testing |
| Testability | Automated test execution |
| Observability | Metrics and logging validation |
| Data Integrity | Invariant and consistency testing |
| Determinism | Reproducibility testing |
| Rendering | Graphics profiling and benchmarks |
| Recovery | Backup and restoration exercises |
| Deployability | CI/CD and deployment validation |
| Documentation | Documentation review |

## 35. Development Roadmap Traceability

| Sprint | Primary Non-Functional Focus |
|---|---|
| 00 | Deployability, portability, maintainability and documentation |
| 01 | Rendering performance and usability |
| 02 | Graphical scalability and configuration integrity |
| 03 | Container rendering efficiency and data integrity |
| 04 | Equipment extensibility and testability |
| 05 | STS rendering and behavioral reliability |
| 06 | RTG rendering and resource consistency |
| 07 | Transportation performance and scalability |
| 08 | Simulation determinism and event throughput |
| 09 | Virtual TOS reliability and data integrity |
| 10 | Operational workflow consistency |
| 11 | Analytics performance and observability |
| 12 | Scenario portability and reproducibility |
| 13 | Interoperability and integration security |
| 14 | Telemetry integrity and operational observability |
| 15 | Experimentation scalability and optimization performance |

Non-functional requirements shall be considered throughout development rather than postponed until the final implementation phase.

## 36. Initial Foundation Baseline

The Sprint 00 foundation has established the following initial capabilities:

- Linux development environment.
- Node.js runtime.
- Docker development execution.
- Docker production execution.
- Application health endpoint.
- Container health check.
- TypeScript validation.
- Automated unit test execution.
- GitHub Actions continuous integration.
- Production container image validation.
- GitHub Container Registry publication.

Previous local observations include an idle production container memory consumption of approximately 18.45 MiB.

This observation represents the initial application foundation without the operational simulation engine or graphical terminal scene.

It shall not be interpreted as the memory consumption of the completed RPTS platform.

## 37. Acceptance Test Identification

Non-functional acceptance tests shall use traceable identifiers.

Example:

`AT-NFR-DET-006-001`

| Attribute | Description |
|---|---|
| Requirement | NFR-DET-006 |
| Objective | Verify reproducible simulation execution |
| Scenario | Approved deterministic reference scenario |
| Preconditions | Identical compatible configuration and random seed |
| Procedure | Execute equivalent scenario runs |
| Expected Result | Matching canonical simulation results |
| Evidence | Automated execution records and result comparison |

## 38. Performance Acceptance Policy

A numerical performance requirement shall be classified as verified only when:

1. The benchmark environment is documented.
2. The workload is version-controlled.
3. The measurement method is defined.
4. The application version is identifiable.
5. The test is reproducible.
6. The measurement satisfies the approved target.
7. Relevant limitations are documented.
8. Verification evidence is retained.

A successful application build shall not constitute performance acceptance.

## 39. Architecture Constraints

The following architectural constraints shall apply:

- Simulation logic shall remain framework-independent.
- Three.js shall remain a presentation technology.
- Rendering shall not own authoritative operational state.
- Simulation time shall remain independent of rendering frequency.
- External integrations shall remain isolated through adapters.
- Optional infrastructure services shall not become mandatory dependencies without architectural approval.
- Production application execution shall use approved container images.
- Confidential configuration shall remain outside source control.
- Performance optimization shall preserve functional correctness.
- Simulation results shall identify their assumptions and configuration.

## 40. Scope Limitations

The RPTS platform shall not initially claim:

- Certified physical equipment control.
- Safety-critical operational guarantees.
- Certified collision prevention.
- Hard real-time processing guarantees.
- Guaranteed terminal productivity predictions.
- Guaranteed enterprise-scale rendering performance.
- Formal high availability.
- Formal security certification.
- Formal accessibility certification.
- Formal ISO/IEC 25010 certification.

Any such capability shall require separate requirements, validation and applicable independent evaluation.

## 41. Requirements Change Management

Non-functional requirement changes shall identify:

- Requirement identifier.
- Existing requirement.
- Proposed modification.
- Engineering justification.
- Architectural impact.
- Resource impact.
- Verification impact.
- Approval status.

Performance targets may be revised based on documented benchmark evidence and approved product requirements.

## 42. Related Documents

- [Project Overview](../architecture/01-project-overview.md)
- [Software Architecture](../architecture/02-software-architecture.md)
- [Architecture Principles](../architecture/03-architecture-principles.md)
- [Technology Stack](../architecture/05-technology-stack.md)
- [Development Standards](../architecture/06-development-standards.md)
- [ADR-002 — Containerization](../adr/ADR-002-containerization.md)
- [ADR-004 — CI/CD Pipeline](../adr/ADR-004-ci-cd-pipeline.md)
- [ADR-005 — Simulation Engine](../adr/ADR-005-simulation-engine.md)
- [ADR-006 — 3D Rendering Engine](../adr/ADR-006-3d-rendering-engine.md)
- [Functional Requirements](functional-requirements.md)
- [Hostinger Deployment Guide](../deployment/hostinger-deployment.md)
- [Simulation Engine](../simulation/simulation-engine.md)

## 43. Conclusion

The Non-Functional Requirements Specification establishes the initial quality and engineering baseline for the RAFTEC Port Terminal Simulator.

Performance, reliability, determinism, maintainability, security, portability and scalability shall remain fundamental architectural considerations throughout the product lifecycle.

All proposed quantitative objectives shall be progressively validated through reproducible benchmarks, automated testing and controlled operational evaluation.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Non-Functional Requirements Specification — RPTS-REQ-002
