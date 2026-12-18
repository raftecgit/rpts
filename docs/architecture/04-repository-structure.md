# RAFTEC Port Terminal Simulator

## Repository Structure

| Attribute | Description |
|---|---|
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Document Version | 1.0 |
| Application Version | 0.1.0 |
| Status | Draft |
| Classification | Proprietary |
| Repository | raftecgit/rpts |

## 1. Purpose

This document defines the repository organization, directory responsibilities, source code placement rules and structural conventions of the RAFTEC Port Terminal Simulator.

The repository structure shall support modular development, architectural separation, automated testing, continuous integration and long-term maintainability.

## 2. Repository Overview

```text
rpts/
├── .github/
│   └── workflows/
├── app/
│   ├── assets/
│   │   ├── css/
│   │   └── images/
│   ├── components/
│   │   ├── controls/
│   │   ├── dashboard/
│   │   ├── equipment/
│   │   ├── simulator/
│   │   └── ui/
│   ├── composables/
│   ├── layouts/
│   ├── pages/
│   ├── stores/
│   ├── types/
│   └── app.vue
├── config/
├── docker/
│   ├── configs/
│   ├── development/
│   └── production/
├── docs/
│   ├── adr/
│   ├── architecture/
│   ├── deployment/
│   ├── requirements/
│   └── simulation/
├── engine/
│   ├── core/
│   ├── entities/
│   ├── events/
│   ├── physics/
│   ├── scheduler/
│   └── simulation/
├── integrations/
│   ├── activemq/
│   ├── ecs/
│   ├── mqtt/
│   └── tos/
├── models/
│   ├── container/
│   ├── gate/
│   ├── rtg/
│   ├── sts/
│   ├── truck/
│   └── vessel/
├── public/
│   ├── models/
│   ├── sounds/
│   └── textures/
├── scripts/
├── server/
│   ├── api/
│   ├── middleware/
│   ├── services/
│   └── utils/
├── tests/
│   ├── e2e/
│   ├── integration/
│   └── unit/
├── .dockerignore
├── .env.example
├── .gitignore
├── compose.dev.yaml
├── compose.prod.yaml
├── Dockerfile
├── nuxt.config.ts
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.json
└── vitest.config.ts
```

## 3. Directory Responsibilities

### 3.1 Presentation Layer — app/

Contains the Nuxt application and presentation components.

| Directory | Responsibility |
|---|---|
| app/assets/css | Global styles and application themes |
| app/assets/images | Application images processed by the build system |
| app/components/controls | Simulation controls and user interaction |
| app/components/dashboard | Operational dashboards and KPI visualization |
| app/components/equipment | Equipment-specific presentation components |
| app/components/simulator | Three.js viewport and simulation visualization |
| app/components/ui | Reusable user interface components |
| app/composables | Reusable Vue application logic |
| app/layouts | Application layout definitions |
| app/pages | Application routes and pages |
| app/stores | Pinia stores and presentation state projections |
| app/types | Presentation-specific TypeScript contracts |

The presentation layer shall not contain authoritative simulation rules.

### 3.2 Simulation Engine — engine/

Contains the framework-independent simulation engine.

| Directory | Responsibility |
|---|---|
| engine/core | Core contracts, simulation clock and state management |
| engine/entities | Operational domain entities and entity lifecycle |
| engine/events | Simulation events and event contracts |
| engine/physics | Movement calculations and simplified physical models |
| engine/scheduler | Event scheduling and priority queues |
| engine/simulation | Scenario execution and simulation orchestration |

The engine shall remain independent of Vue, Nuxt, Pinia, Three.js and browser-specific APIs.

### 3.3 Equipment and Visualization Models — models/

Contains equipment-specific graphical model definitions and reusable visualization factories.

| Directory | Responsibility |
|---|---|
| models/container | Container geometry and visual representations |
| models/gate | Gate infrastructure visualization |
| models/rtg | RTG graphical models |
| models/sts | STS graphical models |
| models/truck | Terminal truck graphical models |
| models/vessel | Vessel graphical models |

Graphical models may depend on Three.js.

Operational equipment behavior and authoritative equipment state shall remain within the simulation engine.

### 3.4 Integration Layer — integrations/

Contains adapters for external systems and communication protocols.

| Directory | Responsibility |
|---|---|
| integrations/activemq | Enterprise messaging adapters |
| integrations/ecs | Equipment Control System adapters |
| integrations/mqtt | MQTT communication adapters |
| integrations/tos | Terminal Operating System adapters |

External integrations shall remain optional.

Browser applications shall not contain private integration credentials. Connections requiring confidential credentials shall execute within an appropriate server-side context.

### 3.5 Server Layer — server/

Contains Nuxt server-side functionality.

| Directory | Responsibility |
|---|---|
| server/api | HTTP API endpoints |
| server/middleware | Server-side request processing |
| server/services | Server-side application services |
| server/utils | Server-side utility functions |

The server layer shall not become a mandatory dependency for standalone simulation execution.

### 3.6 Configuration — config/

Contains application and simulation configuration definitions.

Potential configuration categories include:

- Terminal layouts.
- Equipment specifications.
- Simulation parameters.
- Operational strategies.
- Scenario defaults.
- Engineering units.
- Feature configuration.

Configuration files shall not contain confidential credentials.

### 3.7 Public Resources — public/

Contains static resources served directly to application clients.

| Directory | Responsibility |
|---|---|
| public/models | Static 3D model files |
| public/textures | Graphical textures |
| public/sounds | Simulation audio resources |

Supported resource formats may include:

- GLTF.
- GLB.
- PNG.
- JPEG.
- WebP.
- SVG.
- WAV.
- OGG.

Resource licensing and intellectual property restrictions shall be reviewed before external assets are included in the repository.

### 3.8 Infrastructure — docker/

Contains supporting container configuration and deployment resources.

| Directory | Responsibility |
|---|---|
| docker/configs | Infrastructure configuration templates |
| docker/development | Development-specific container resources |
| docker/production | Production-specific container resources |

The root Dockerfile and Docker Compose files shall remain the primary container build and execution definitions.

### 3.9 Automation — scripts/

Contains development, maintenance and deployment automation scripts.

Potential responsibilities include:

- Environment validation.
- Project initialization.
- Development startup.
- Production validation.
- Build automation.
- Release preparation.
- Deployment verification.
- Documentation validation.

Automation scripts shall provide meaningful error messages and predictable exit codes.

### 3.10 Documentation — docs/

Contains version-controlled project documentation.

| Directory | Responsibility |
|---|---|
| docs/architecture | Software architecture and engineering standards |
| docs/adr | Architecture Decision Records |
| docs/deployment | Installation and deployment procedures |
| docs/requirements | Functional and non-functional requirements |
| docs/simulation | Simulation models and operational specifications |

Documentation shall distinguish implemented capabilities from planned capabilities.

### 3.11 Continuous Integration — .github/

Contains GitHub repository automation.

| File | Responsibility |
|---|---|
| .github/workflows/ci.yml | Automated validation and production container testing |
| .github/workflows/build.yml | Production image publication to GHCR |
| .github/workflows/deploy.yml | Future remote deployment automation |

The deployment workflow is planned and shall not be considered implemented until validated.

### 3.12 Automated Testing — tests/

Contains automated software validation.

| Directory | Responsibility |
|---|---|
| tests/unit | Isolated component and domain tests |
| tests/integration | Module and service integration tests |
| tests/e2e | End-to-end application validation |

Test organization should reflect the corresponding production module structure.

## 4. Root Configuration Files

| File | Responsibility |
|---|---|
| Dockerfile | Multi-stage Docker image definition |
| compose.dev.yaml | Local development environment |
| compose.prod.yaml | Local production validation environment |
| .dockerignore | Docker build context exclusions |
| .gitignore | Git source control exclusions |
| .env.example | Environment configuration template |
| nuxt.config.ts | Nuxt application configuration |
| package.json | Application metadata, dependencies and commands |
| package-lock.json | Reproducible dependency resolution |
| tsconfig.json | TypeScript configuration |
| vitest.config.ts | Automated test configuration |
| README.md | Project introduction and development instructions |

## 5. Source Code Placement Rules

### RS-001 — Presentation Components

Vue components shall be placed within app/components according to their functional responsibilities.

### RS-002 — Domain Entities

Operational entities shall be placed within engine/entities.

Examples:

- Container.
- Vessel.
- Terminal.
- Yard Block.
- STS Crane.
- RTG Crane.
- Terminal Truck.

### RS-003 — Simulation Events

Simulation event definitions and contracts shall be placed within engine/events.

### RS-004 — Event Scheduling

Event queue and scheduling algorithms shall be placed within engine/scheduler.

### RS-005 — Graphical Models

Three.js model factories and equipment geometry definitions shall be placed within models.

### RS-006 — External Communication

External protocol implementations shall be placed within integrations.

### RS-007 — Application State

Pinia stores shall be placed within app/stores.

Stores shall expose application state and simulation projections without becoming independent authorities over operational state.

### RS-008 — Configuration

Reusable terminal and simulation configurations shall be placed within config.

### RS-009 — Automated Tests

Automated tests shall be placed within the appropriate tests subdirectory.

### RS-010 — Documentation

Architectural decisions and significant technical changes shall be documented within docs.

## 6. Proposed Equipment Module Organization

The following RTG module organization illustrates the intended separation between operational behavior and graphical representation.

```text
engine/
└── entities/
    └── equipment/
        └── rtg/
            ├── RTGEntity.ts
            ├── RTGState.ts
            ├── RTGConfig.ts
            └── RTGBehavior.ts

models/
└── rtg/
    ├── RTGModel.ts
    ├── RTGGeometry.ts
    ├── RTGMaterials.ts
    └── RTGRenderer.ts

app/
└── components/
    └── equipment/
        └── RTGPanel.vue

tests/
└── unit/
    └── engine/
        └── entities/
            └── rtg/
                └── RTGEntity.test.ts
```

This structure is a proposed implementation pattern.

The files shall be introduced incrementally when the corresponding equipment capabilities are developed.

## 7. Dependency Direction

```mermaid
flowchart TD
    APP["app/"]
    MODELS["models/"]
    ENGINE["engine/"]
    CONFIG["config/"]
    SERVER["server/"]
    INTEGRATIONS["integrations/"]
    EXTERNAL["External Systems"]

    APP --> MODELS
    APP --> ENGINE
    APP --> CONFIG
    MODELS --> ENGINE
    SERVER --> ENGINE
    SERVER --> INTEGRATIONS
    INTEGRATIONS --> ENGINE
    INTEGRATIONS --> EXTERNAL
    ENGINE --> CONFIG
```

The diagram represents permitted architectural dependencies, not mandatory dependencies.

Configuration contracts consumed by the engine shall remain framework-independent.

The simulation engine shall never depend on the presentation or graphical model layers.

## 8. Naming Conventions

| Resource | Convention | Example |
|---|---|---|
| Directory | kebab-case | simulation-engine |
| Vue component | PascalCase | SimulationViewport.vue |
| TypeScript class file | PascalCase | SimulationClock.ts |
| TypeScript interface | PascalCase | EquipmentConfig |
| Function | camelCase | calculateTravelTime |
| Variable | camelCase | simulationTime |
| Constant | UPPER_SNAKE_CASE | DEFAULT_SPEED |
| Composable | use prefix | useSimulation.ts |
| Pinia store | use prefix and Store suffix | useSimulationStore.ts |
| Test file | .test.ts suffix | SimulationClock.test.ts |
| Documentation | kebab-case | software-architecture.md |
| Domain event identifier | UPPER_SNAKE_CASE | JOB_COMPLETED |
| Configuration property | camelCase | trolleySpeedMps |

## 9. Generated and Local Files

Generated artifacts and local environment files shall not be committed to source control.

Examples:

```text
node_modules/
.nuxt/
.output/
.nitro/
coverage/
dist/
logs/
.env
```

The package lock file shall remain version-controlled.

Production application artifacts shall be distributed through the GitHub Container Registry.

## 10. Repository Governance

New directories and significant structural changes shall have an explicit architectural purpose.

The following practices shall apply:

- Avoid unnecessary directory proliferation.
- Maintain cohesive module boundaries.
- Avoid duplicated implementations.
- Prevent circular dependencies.
- Keep confidential information outside the repository.
- Document significant structural changes.
- Introduce modules incrementally.
- Validate changes through continuous integration.

Git does not track empty directories. Directories that must exist before implementation may contain a README.md or a .gitkeep placeholder.

## 11. Future Structural Evolution

Additional modules may be introduced as the platform evolves.

Potential future modules include:

```text
engine/
├── resources/
├── metrics/
├── scenarios/
└── validation/

virtual-tos/
├── planning/
├── dispatching/
├── inventory/
└── scheduling/

shared/
├── contracts/
├── schemas/
└── constants/

benchmarks/

tools/
```

These directories represent potential architectural extensions and are not mandatory components of the current implementation.

Their introduction shall be justified by functional requirements and architectural decisions.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Repository Structure Documentation
