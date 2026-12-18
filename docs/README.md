# RAFTEC Port Terminal Simulator

## Technical Documentation Portal

| Attribute | Description |
|---|---|
| Project | RPTS |
| Full Name | RAFTEC Port Terminal Simulator |
| Organization | RAFTEC Tecnologia |
| Document ID | RPTS-DOC-001 |
| Documentation Version | 1.0 |
| Application Version | 0.1.0 |
| Repository | raftecgit/rpts |
| Architecture | Modular Monolith |
| Classification | Proprietary |
| Status | Draft |

## 1. Welcome

Welcome to the official technical documentation portal of the RAFTEC Port Terminal Simulator.

RPTS is a modular software platform designed to support three-dimensional container terminal visualization, operational simulation, performance analysis, scenario experimentation, operational planning and future digital twin capabilities.

This documentation establishes the architectural, functional, operational and technological foundation of the platform.

## 2. Product Vision

The RPTS platform is designed to progressively support:

- Three-dimensional terminal visualization.
- Container terminal infrastructure modeling.
- Port equipment modeling.
- Discrete-event simulation.
- Operational workflow simulation.
- Virtual Terminal Operating System.
- Virtual Equipment Control System.
- Operational performance analysis.
- Equipment fleet dimensioning.
- Terminal capacity evaluation.
- Scenario experimentation.
- Operational training.
- Digital twin visualization.
- External system integration.
- Operational optimization.
- Investment planning support.

These capabilities represent the product evolution roadmap rather than currently implemented functionality.

## 3. Documentation Organization

```text
docs/
├── README.md
├── architecture/
│   ├── 01-project-overview.md
│   ├── 02-software-architecture.md
│   ├── 03-architecture-principles.md
│   ├── 04-repository-structure.md
│   ├── 05-technology-stack.md
│   └── 06-development-standards.md
├── adr/
│   ├── ADR-001-technology-stack.md
│   ├── ADR-002-containerization.md
│   ├── ADR-003-branching-strategy.md
│   ├── ADR-004-ci-cd-pipeline.md
│   ├── ADR-005-simulation-engine.md
│   └── ADR-006-3d-rendering-engine.md
├── deployment/
│   ├── local-development.md
│   ├── github-container-registry.md
│   └── hostinger-deployment.md
├── requirements/
│   ├── functional-requirements.md
│   └── non-functional-requirements.md
└── simulation/
    ├── simulation-engine.md
    ├── terminal-model.md
    └── equipment-model.md
```

## 4. Architecture Documentation

| Reference | Document | Description |
|---|---|---|
| ARCH-001 | [Project Overview](architecture/01-project-overview.md) | Product vision, objectives and scope |
| ARCH-002 | [Software Architecture](architecture/02-software-architecture.md) | Logical architecture and component responsibilities |
| ARCH-003 | [Architecture Principles](architecture/03-architecture-principles.md) | Fundamental architectural principles |
| ARCH-004 | [Repository Structure](architecture/04-repository-structure.md) | Source code organization and dependency boundaries |
| ARCH-005 | [Technology Stack](architecture/05-technology-stack.md) | Adopted and proposed technologies |
| ARCH-006 | [Development Standards](architecture/06-development-standards.md) | Engineering standards and development practices |

## 5. Architecture Decision Records

Architecture Decision Records document significant technical decisions, alternatives, rationale and consequences.

| ADR | Decision | Status |
|---|---|---|
| [ADR-001](adr/ADR-001-technology-stack.md) | Technology Stack | Accepted |
| [ADR-002](adr/ADR-002-containerization.md) | Containerization | Accepted |
| [ADR-003](adr/ADR-003-branching-strategy.md) | Branching Strategy | Accepted |
| [ADR-004](adr/ADR-004-ci-cd-pipeline.md) | CI/CD Pipeline | Accepted |
| [ADR-005](adr/ADR-005-simulation-engine.md) | Simulation Engine | Accepted |
| [ADR-006](adr/ADR-006-3d-rendering-engine.md) | 3D Rendering Engine | Accepted |

An accepted architectural decision does not necessarily indicate completed implementation.

### 5.1 ADR Lifecycle

| Status | Description |
|---|---|
| Proposed | Decision under evaluation |
| Accepted | Approved architectural direction |
| Rejected | Evaluated but not adopted |
| Deprecated | Decision no longer recommended |
| Superseded | Replaced by another ADR |

Accepted ADRs shall not be silently rewritten to conceal architectural changes.

Significant changes shall be documented through new ADRs referencing the decisions they replace.

## 6. Deployment Documentation

| Reference | Document | Description |
|---|---|---|
| DEP-001 | [Local Development](deployment/local-development.md) | Development environment and local execution |
| DEP-002 | [GitHub Container Registry](deployment/github-container-registry.md) | Container publication and distribution |
| DEP-003 | [Hostinger Deployment](deployment/hostinger-deployment.md) | Proposed remote production infrastructure |

Local development and container publication have established initial working baselines.

Remote production deployment remains pending verification.

## 7. Requirements Documentation

| Reference | Document | Description |
|---|---|---|
| REQ-001 | [Functional Requirements](requirements/functional-requirements.md) | Required platform capabilities and operational behavior |
| REQ-002 | [Non-Functional Requirements](requirements/non-functional-requirements.md) | Quality attributes and engineering targets |

Requirements shall maintain stable identifiers and traceable acceptance criteria.

Quantitative performance objectives shall remain proposed targets until supported by reproducible verification evidence.

## 8. Simulation Architecture

| Reference | Document | Description |
|---|---|---|
| SIM-001 | [Simulation Engine](simulation/simulation-engine.md) | Computational engine, event processing and execution architecture |
| SIM-002 | [Terminal Model](simulation/terminal-model.md) | Logical, spatial and operational terminal infrastructure |
| SIM-003 | [Equipment Model](simulation/equipment-model.md) | Common equipment framework and operational behavior |

These documents establish the technical foundation for the future simulation implementation.

## 9. Documentation Inventory

| Category | Documents |
|---|---:|
| Architecture | 6 |
| Architecture Decision Records | 6 |
| Deployment | 3 |
| Requirements | 2 |
| Simulation Architecture | 3 |
| Documentation Index | 1 |
| **Total** | **21** |

Document completion and implementation completion shall be tracked independently.

## 10. Platform Architecture

```mermaid
flowchart TD
    UI[Presentation Layer]
    APP[Application Layer]
    TOS[Virtual TOS]
    ECS[Virtual ECS]
    ENG[Simulation Engine]
    DOM[Domain Model]
    TRM[Terminal Model]
    EQP[Equipment Model]
    MET[Metrics and Analytics]
    INT[Integration Layer]
    INF[Infrastructure]

    UI --> APP
    APP --> ENG
    APP --> TOS
    TOS --> ECS
    ECS --> ENG
    ENG --> DOM
    DOM --> TRM
    DOM --> EQP
    ENG --> MET
    INT --> APP
    INF -. Supports .-> UI
    INF -. Supports .-> APP
```

Virtual TOS, Virtual ECS, operational analytics and external integration components represent planned architectural capabilities.

## 11. Core Architectural Principles

The RPTS platform shall follow these fundamental principles:

1. Separation of concerns.
2. Framework-independent simulation logic.
3. Single authoritative operational state.
4. Deterministic simulation execution.
5. Event-driven operational behavior.
6. Modular equipment architecture.
7. Configuration-driven terminal infrastructure.
8. Rendering-independent operational processing.
9. Controlled external integration.
10. Infrastructure portability.
11. Automated verification.
12. Documentation as code.
13. Incremental development.
14. Explicit architectural governance.
15. Measurable engineering performance.

## 12. Technology Stack

### 12.1 Application Technologies

| Technology | Responsibility |
|---|---|
| TypeScript | Primary programming language |
| Nuxt | Application framework |
| Vue | User interface framework |
| Three.js | Three-dimensional rendering |
| Pinia | Presentation state management |
| Tailwind CSS | Interface styling |
| Lucide | Interface icons |
| Vite | Development and build tooling |
| Nitro | Application server runtime |
| Node.js | JavaScript execution environment |
| Vitest | Automated testing |

### 12.2 Infrastructure Technologies

| Technology | Responsibility | Status |
|---|---|---|
| Linux | Development and production operating environment | Adopted |
| Docker | Application containerization | Adopted |
| Docker Compose | Container orchestration | Adopted |
| Git | Source version control | Adopted |
| GitHub | Repository management | Adopted |
| GitHub Actions | Continuous integration and artifact publication | Adopted |
| GitHub Container Registry | Container image distribution | Adopted |
| Traefik | Reverse proxy and HTTPS | Planned |
| Hostinger VPS | Initial remote production environment | Planned |

### 12.3 Future Technology Candidates

| Technology | Potential Responsibility |
|---|---|
| PostgreSQL | Persistent application data |
| Redis | Caching and supporting runtime services |
| MQTT | Equipment telemetry |
| ActiveMQ | Enterprise messaging |
| Grafana | Operational monitoring |
| Prometheus | Infrastructure and application metrics |
| Loki | Centralized logging |
| Web Workers | Browser simulation isolation |
| Node.js Worker Threads | Parallel independent simulations |

Future technology candidates shall require architectural evaluation before adoption.

## 13. Development Roadmap

| Sprint | Title | Primary Objective |
|---|---|---|
| 00 | Foundation & DevOps | Establish development and deployment foundation |
| 01 | 3D Rendering Foundation | Establish the graphical rendering environment |
| 02 | Terminal Infrastructure | Generate configurable terminal layouts |
| 03 | Container Model | Represent container geometry and inventory |
| 04 | Equipment Framework | Establish reusable equipment contracts |
| 05 | STS Model | Develop ship-to-shore crane simulation models |
| 06 | RTG Model | Develop yard crane simulation models |
| 07 | Truck Model | Develop terminal transportation models |
| 08 | Simulation Engine | Implement authoritative simulation execution |
| 09 | Virtual TOS | Implement virtual planning and dispatching |
| 10 | Operational Workflows | Integrate terminal operational processes |
| 11 | Analytics & KPI | Measure operational performance |
| 12 | Scenario Editor | Configure and manage simulation scenarios |
| 13 | Integration Framework | Establish external integration adapters |
| 14 | Digital Twin | Introduce authorized operational visualization |
| 15 | Optimization | Evaluate alternative operational strategies |

Sprint scope, dependencies and priorities shall be reviewed throughout development.

The roadmap does not represent a fixed delivery schedule.

## 14. Development Status

### 14.1 Sprint 00 Foundation

| Component | Status |
|---|---|
| Local development environment | Validated |
| Nuxt application foundation | Validated |
| Repository directory structure | Established |
| Git repository | Established |
| GitHub repository | Established |
| Docker development image | Validated |
| Docker production image | Validated |
| Docker Compose development | Validated |
| Docker Compose production | Validated |
| Application health endpoint | Validated |
| Environment configuration baseline | Established |
| TypeScript validation | Validated |
| Automated unit testing baseline | Validated |
| GitHub Actions CI | Validated |
| GitHub Container Registry publication | Validated |
| Published image execution | Confirmed |
| Architecture documentation | Draft pending final review |
| Hostinger VPS deployment | Pending |

### 14.2 Operational Platform

| Component | Status |
|---|---|
| 3D Rendering Framework | Planned |
| Terminal Infrastructure | Planned |
| Container Model | Planned |
| Equipment Framework | Planned |
| STS Model | Planned |
| RTG Model | Planned |
| Truck Model | Planned |
| Simulation Engine | Planned |
| Virtual TOS | Planned |
| Virtual ECS | Future |
| Operational Analytics | Planned |
| Scenario Editor | Planned |
| Integration Framework | Planned |
| Digital Twin | Planned |
| Optimization | Planned |

## 15. Development Environment

The reference development environment uses:

- Linux.
- Node.js 22.
- npm.
- Git.
- GitHub CLI.
- Docker Engine.
- Docker Compose.
- A compatible source code editor.
- A WebGL2-capable desktop browser.

Exact dependency versions shall be obtained from the project manifests and lockfiles.

## 16. Quick Start

Clone the repository:

```bash
gh repo clone raftecgit/rpts
cd rpts
```

Select the development branch:

```bash
git switch develop
git pull --ff-only origin develop
```

Install dependencies:

```bash
npm ci
```

Start the containerized development environment:

```bash
docker compose -f compose.dev.yaml up -d --build
```

Validate application availability:

```bash
curl --fail http://127.0.0.1:3200/api/health
```

Access the application using localhost port 3200.

Refer to the Local Development Guide for complete instructions.

## 17. Application Endpoints

| Environment | Host | Port | Status |
|---|---|---:|---|
| Native development | localhost | 3000 | Default, subject to availability |
| Docker development | localhost | 3200 | Validated |
| Docker production | localhost | 3201 | Validated |
| GHCR validation | localhost | 3202 | Temporary validation |
| Remote production | rpts.raftec.com.br | 443 | Proposed |

The application container shall use internal port 3000.

Remote production shall use HTTPS through the approved reverse proxy configuration.

## 18. Repository Management

| Branch | Responsibility |
|---|---|
| main | Stable integrated release candidates |
| develop | Active development integration |
| feature/* | New functionality |
| fix/* | Defect correction |
| docs/* | Documentation changes |
| refactor/* | Internal improvements |
| hotfix/* | Urgent production corrections |
| release/* | Optional release preparation |

Permanent branches shall follow the approved branching strategy.

Temporary branches shall be associated with identifiable development objectives.

## 19. Continuous Integration

The CI pipeline shall validate:

- Dependency installation.
- TypeScript type checking.
- Automated tests.
- Production application build.
- Docker Compose configuration.
- Production container image build.
- Production container execution.
- Application health endpoint.

Local validation commands:

```bash
npm run typecheck
npm run test
npm run build

docker compose -f compose.dev.yaml config --quiet
docker compose -f compose.prod.yaml config --quiet
```

## 20. Container Distribution

Container registry:

```text
ghcr.io/raftecgit/rpts
```

| Image Reference | Responsibility |
|---|---|
| latest | Main branch publication |
| develop | Development branch publication |
| sha-<commit> | Source revision traceability |
| Image digest | Immutable artifact reference |
| Semantic version tags | Future formal releases |

Production deployment should reference an approved image digest.

Registry credentials shall not be stored in source control.

## 21. Infrastructure Architecture

```mermaid
flowchart LR
    DEV[Developer Workstation]
    GIT[GitHub Repository]
    CI[GitHub Actions]
    REG[GitHub Container Registry]
    VPS[Hostinger VPS]
    PROXY[Traefik HTTPS]
    APP[RPTS Container]
    USER[Browser]

    DEV --> GIT
    GIT --> CI
    CI --> REG
    REG -. Planned Deployment .-> VPS
    VPS --> PROXY
    PROXY --> APP
    USER --> PROXY
```

The remote infrastructure components represent the proposed deployment architecture.

## 22. Documentation Reading Guide

| Audience | Recommended Documents |
|---|---|
| New Developer | Project Overview, Repository Structure, Development Standards, Local Development |
| Software Architect | Software Architecture, Architecture Principles, ADRs |
| Simulation Engineer | Simulation Engine, Terminal Model, Equipment Model |
| 3D Developer | ADR-006, Terminal Model, Equipment Model |
| DevOps Engineer | ADR-002, ADR-004, Deployment Guides |
| Business Analyst | Project Overview, Functional Requirements |
| Quality Engineer | Functional Requirements, Non-Functional Requirements, Development Standards |
| Product Manager | Project Overview, Requirements, Development Roadmap |
| Integration Engineer | Software Architecture, Simulation Engine, Equipment Model |

## 23. Documentation Governance

All project documentation shall be maintained under version control.

Documentation changes shall:

- Follow the established directory structure.
- Use English as the primary technical documentation language.
- Maintain stable document identifiers.
- Identify significant architectural changes.
- Preserve requirement traceability.
- Distinguish implemented and planned functionality.
- Identify assumptions and limitations.
- Maintain valid relative references.
- Avoid confidential credentials.
- Be reviewed alongside relevant implementation changes.

## 24. Document Lifecycle

| Status | Description |
|---|---|
| Draft | Initial content under development |
| Under Review | Content undergoing technical review |
| Approved | Accepted documentation baseline |
| Active | Current maintained reference |
| Deprecated | No longer recommended |
| Archived | Retained for historical reference |

Document status shall not be confused with software implementation status.

## 25. Document Versioning

Documentation versions shall follow an identifiable revision policy.

| Change | Example |
|---|---|
| Initial baseline | 1.0 |
| Minor revision | 1.1 |
| Significant architectural revision | 2.0 |

Application releases shall follow Semantic Versioning when formal release management is introduced.

Documentation versions and application versions may evolve independently.

## 26. Requirements Traceability

The project shall progressively establish traceability between:

```text
Product Objectives
        |
        v
Functional Requirements
        |
        v
Non-Functional Requirements
        |
        v
Architecture Decisions
        |
        v
Development Activities
        |
        v
Source Code
        |
        v
Automated Tests
        |
        v
Acceptance Evidence
        |
        v
Release Artifacts
```

A formal requirements traceability matrix may be introduced as implementation progresses.

## 27. Engineering Quality Gates

Before implementation changes are integrated, applicable quality gates shall include:

- Successful type checking.
- Successful automated tests.
- Successful production build.
- Valid container configuration.
- Successful CI execution.
- Architecture compliance.
- Documentation consistency.
- Security review where applicable.
- Requirement verification where applicable.

A successful build alone shall not constitute operational acceptance.

## 28. Simulation Governance

Simulation models shall maintain identifiable:

- Operational assumptions.
- Configuration versions.
- Entity definitions.
- Resource capacities.
- Random seeds.
- Event ordering policies.
- Measurement definitions.
- Scenario parameters.
- Model limitations.
- Validation evidence.

Simulation results shall not be interpreted as guaranteed real-world operational performance.

## 29. Security and Confidentiality

RPTS source code, internal documentation and associated project artifacts shall be managed according to applicable intellectual property and confidentiality arrangements.

The repository shall not contain:

- Authentication credentials.
- Private encryption keys.
- Registry access tokens.
- Confidential customer datasets without authorization.
- Unapproved third-party assets.
- Sensitive infrastructure configuration.

External integrations shall use controlled permissions and validated interfaces.

## 30. Product Scope Limitations

The initial RPTS platform shall not be represented as:

- A certified physical equipment control system.
- A safety-critical operational control system.
- A certified collision avoidance system.
- A certified autonomous vehicle controller.
- A guaranteed terminal productivity prediction system.
- A formally certified high-availability platform.

Operational models shall be evaluated according to documented assumptions and verification evidence.

## 31. Glossary

| Term | Definition |
|---|---|
| RPTS | RAFTEC Port Terminal Simulator |
| TOS | Terminal Operating System |
| ECS | Equipment Control System |
| DES | Discrete-Event Simulation |
| FSM | Finite State Machine |
| STS | Ship-to-Shore Crane |
| RTG | Rubber-Tyred Gantry Crane |
| RMG | Rail-Mounted Gantry Crane |
| ASC | Automated Stacking Crane |
| AGV | Automated Guided Vehicle |
| TEU | Twenty-foot Equivalent Unit |
| FEU | Forty-foot Equivalent Unit |
| MPH | Moves per Hour |
| MTBF | Mean Time Between Failures |
| MTTR | Mean Time to Repair or Restore, according to the measurement definition |
| MMBF | Mean Moves Between Failures |
| KPI | Key Performance Indicator |
| ADR | Architecture Decision Record |
| FR | Functional Requirement |
| NFR | Non-Functional Requirement |
| CI | Continuous Integration |
| CD | Continuous Delivery or Continuous Deployment |
| GHCR | GitHub Container Registry |
| VPS | Virtual Private Server |
| LOD | Level of Detail |
| FPS | Frames per Second |
| RTO | Recovery Time Objective |
| RPO | Recovery Point Objective |
| CAPEX | Capital Expenditure |
| OPEX | Operating Expenditure |

## 32. Documentation Evolution

Future documentation may include:

```text
docs/
├── api/
├── integration/
├── operations/
├── security/
├── testing/
├── benchmarks/
├── user-guide/
├── administration/
├── release-notes/
└── troubleshooting/
```

These directories shall be introduced when corresponding implementation requirements justify their creation.

## 33. Documentation Baseline

The initial documentation baseline establishes:

| Category | Baseline |
|---|---|
| Architecture | Six documents |
| Architectural Decisions | Six ADRs |
| Deployment | Three guides |
| Requirements | Two specifications |
| Simulation | Three technical models |
| Documentation Portal | One index |
| Total | Twenty-one documents |

The baseline shall become approved only after content review, reference validation and repository integration.

## 34. Conclusion

The RPTS Technical Documentation Portal provides a centralized reference for the architecture, development, deployment and evolution of the RAFTEC Port Terminal Simulator.

The documentation shall evolve alongside the software implementation, preserving architectural consistency, engineering traceability and operational clarity throughout the product lifecycle.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Technical Documentation Portal — RPTS-DOC-001

Documentation Baseline 1.0

Proprietary Software Project
