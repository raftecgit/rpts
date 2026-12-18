# RAFTEC Port Terminal Simulator

## ADR-001 — Technology Stack

| Attribute | Description |
|---|---|
| Decision ID | ADR-001 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Technology Stack Selection |
| Status | Accepted |
| Decision Version | 1.0 |
| Application Version | 0.1.0 |
| Category | Software Architecture |
| Classification | Proprietary |
| Supersedes | None |
| Superseded By | None |

## 1. Context

The RAFTEC Port Terminal Simulator (RPTS) requires a modern software technology foundation capable of supporting three-dimensional container terminal visualization, discrete event simulation, operational dashboards, scenario management and future integration with external terminal systems.

The platform must support incremental development while maintaining clear separation between operational simulation logic and graphical visualization.

The initial implementation shall operate as a web-based application, accessible through supported desktop browsers without requiring dedicated client application installation.

The selected technology stack must support both interactive simulation and future headless simulation execution.

The architecture must also support containerized deployment, automated testing, continuous integration and future enterprise integration capabilities.

## 2. Decision Drivers

The following criteria drive the technology selection:

- Web-based application accessibility.
- Three-dimensional rendering capabilities.
- Simulation engine independence.
- Strong type safety.
- Development productivity.
- Modular architecture.
- Automated testing support.
- Deployment portability.
- Integration flexibility.
- Long-term maintainability.
- Community and ecosystem support.
- Licensing compatibility.
- Operational simplicity.
- Infrastructure cost.
- Future scalability.
- Support for operational dashboards.
- Support for headless simulation.

## 3. Alternatives Considered

### 3.1 Alternative A — Nuxt, Vue, TypeScript and Three.js

Technology components:

- Node.js.
- TypeScript.
- Nuxt.
- Vue.
- Three.js.
- Pinia.
- Tailwind CSS.
- Vitest.

Advantages:

- Integrated web application architecture.
- Browser-based accessibility.
- Flexible three-dimensional rendering.
- Strong TypeScript support.
- Independent simulation engine implementation.
- Integrated HTTP API capabilities.
- Suitable for operational dashboards.
- Straightforward containerized deployment.
- Modular application organization.
- Compatibility with automated testing.

Disadvantages:

- Advanced simulation capabilities must be developed.
- Complex equipment models require custom implementation.
- Rendering performance depends on browser and client hardware capabilities.
- Large-scale visualization requires explicit optimization.
- No integrated industrial simulation editor is provided by default.

### 3.2 Alternative B — React, Next.js and React Three Fiber

Technology components:

- Node.js.
- TypeScript.
- React.
- Next.js.
- Three.js.
- React Three Fiber.

Advantages:

- Extensive ecosystem.
- Declarative three-dimensional scene development.
- Strong community support.
- Suitable for web-based applications.
- TypeScript compatibility.

Disadvantages:

- Requires adoption of an alternative frontend ecosystem.
- Introduces additional rendering abstractions.
- Requires architectural conventions different from the selected Vue-based approach.
- Does not eliminate the need for a dedicated simulation engine.

### 3.3 Alternative C — Vue, Vite and Babylon.js

Technology components:

- Node.js.
- TypeScript.
- Vue.
- Vite.
- Babylon.js.

Advantages:

- Comprehensive three-dimensional rendering capabilities.
- Integrated graphical development features.
- Web-based execution.
- TypeScript support.
- Support for advanced graphical effects.

Disadvantages:

- Requires additional application architecture decisions outside the Nuxt framework.
- Introduces a different rendering ecosystem.
- May require broader engine-specific abstractions.
- Does not eliminate the need for independent operational simulation logic.

### 3.4 Alternative D — Unity

Technology components:

- Unity Engine.
- C#.
- Unity Editor.

Advantages:

- Mature three-dimensional development environment.
- Integrated graphical editor.
- Animation and physics capabilities.
- Extensive asset ecosystem.
- Support for interactive simulation.

Disadvantages:

- Additional deployment considerations for browser-based execution.
- Greater dependence on a dedicated graphical development environment.
- Additional integration effort for conventional web dashboards.
- Licensing conditions require evaluation.
- Headless operational simulation requires explicit architectural separation.

### 3.5 Alternative E — Unreal Engine

Technology components:

- Unreal Engine.
- C++.
- Blueprints.

Advantages:

- Advanced graphical rendering.
- High visual fidelity.
- Comprehensive three-dimensional development environment.
- Advanced animation and physical simulation capabilities.

Disadvantages:

- Greater development and infrastructure complexity.
- Higher graphical hardware requirements for typical high-fidelity deployments.
- Browser-based accessibility requires additional deployment strategies.
- Increased complexity for conventional enterprise web integration.
- Visual capabilities may exceed initial project requirements.

### 3.6 Alternative F — Godot Engine

Technology components:

- Godot Engine.
- GDScript or C#.

Advantages:

- Open-source development environment.
- Integrated scene editor.
- Three-dimensional rendering capabilities.
- Support for interactive applications.
- Flexible licensing.

Disadvantages:

- Requires adoption of a dedicated game development environment.
- Additional integration effort for conventional enterprise web interfaces.
- Requires evaluation of browser deployment compatibility.
- Operational simulation architecture must still be developed independently.

## 4. Qualitative Decision Matrix

The following matrix represents an architectural assessment based on initial project requirements.

| Criterion | Nuxt / Three.js | React / R3F | Vue / Babylon.js | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| Browser Accessibility | High | High | High | Medium | Low | Medium |
| Enterprise Web Integration | High | High | High | Medium | Medium | Medium |
| Dashboard Development | High | High | High | Medium | Medium | Medium |
| Rendering Capabilities | High | High | High | High | High | High |
| TypeScript Compatibility | High | High | High | N/A | N/A | N/A |
| Deployment Simplicity | High | High | High | Medium | Low | Medium |
| Integrated Graphical Editor | Low | Low | Medium | High | High | High |
| Alignment with Selected Architecture | High | Medium | Medium | Medium | Low | Medium |

These classifications represent qualitative architectural judgments rather than measured benchmark results.

## 5. Decision

RPTS shall adopt the following initial technology stack:

| Architectural Component | Selected Technology |
|---|---|
| Runtime | Node.js |
| Programming Language | TypeScript |
| Application Framework | Nuxt |
| User Interface | Vue |
| Rendering Engine | Three.js |
| State Management | Pinia |
| Styling | Tailwind CSS |
| Icon Library | Lucide |
| Build Tool | Vite |
| Server Engine | Nitro |
| Automated Testing | Vitest |
| Package Management | npm |
| Containerization | Docker |
| Container Management | Docker Compose |
| Source Control | Git |
| Repository Hosting | GitHub |
| Continuous Integration | GitHub Actions |
| Container Registry | GitHub Container Registry |

The operational simulation engine shall be implemented as a dedicated framework-independent TypeScript module.

Three.js shall provide graphical visualization without becoming responsible for authoritative operational simulation state.

## 6. Decision Rationale

The selected technology stack provides an appropriate balance between web application development, three-dimensional rendering, operational simulation, enterprise integration and deployment simplicity.

The selection supports the following architectural objectives:

- Independent simulation engine development.
- Browser-based application distribution.
- Integrated operational dashboards.
- Configurable terminal visualization.
- Modular equipment implementations.
- Type-safe operational contracts.
- Automated domain and simulation testing.
- Containerized application deployment.
- Incremental architectural evolution.
- Future integration with external terminal systems.

The platform shall prioritize operational simulation accuracy and architectural maintainability over maximum graphical fidelity during the initial development phases.

## 7. Architectural Constraints

The following constraints shall apply:

1. The simulation engine shall not depend on Nuxt.
2. The simulation engine shall not depend on Vue.
3. The simulation engine shall not depend on Three.js.
4. The simulation engine shall not depend on Pinia.
5. Operational domain entities shall remain framework-independent.
6. Graphical models shall represent operational state.
7. External integrations shall use dedicated adapters.
8. Infrastructure dependencies shall be introduced incrementally.
9. Confidential credentials shall remain outside client-side application code.
10. Technology changes shall respect established architecture principles.

## 8. Consequences

### 8.1 Positive Consequences

- Unified TypeScript development environment.
- Browser-based application accessibility.
- Simplified application distribution.
- Flexible three-dimensional visualization.
- Independent operational simulation testing.
- Integrated dashboard development.
- Modular equipment visualization.
- Containerized deployment portability.
- Reduced initial infrastructure complexity.
- Support for future headless simulation.

### 8.2 Negative Consequences

- Custom simulation engine development is required.
- Equipment geometry and animation require dedicated implementation.
- Advanced rendering optimization requires engineering effort.
- Browser and GPU capabilities may limit visualization performance.
- Graphical resource lifecycle management must be explicitly implemented.
- Dedicated scenario editing capabilities must be developed.

### 8.3 Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Rendering performance degradation | Instancing, resource reuse, culling and benchmarking |
| Simulation and rendering coupling | Explicit architectural boundaries |
| Excessive browser memory consumption | Resource management and controlled state projections |
| Main thread contention | Evaluate Web Workers |
| Dependency incompatibility | Controlled upgrades and automated validation |
| Large-scale scenario limitations | Headless execution and performance testing |
| Technology obsolescence | Periodic dependency and architecture reviews |
| External asset licensing issues | Asset inventory and licensing review |
| Browser compatibility limitations | Supported browser definition and compatibility testing |

## 9. Implementation Strategy

The selected technology stack shall be implemented incrementally.

### Phase 1 — Foundation

- Nuxt application initialization.
- TypeScript configuration.
- Dependency installation.
- Docker development environment.
- Docker production environment.
- Automated testing foundation.
- Continuous integration.
- Container image publication.

### Phase 2 — Rendering Foundation

- Three.js scene initialization.
- Camera management.
- Lighting.
- Rendering lifecycle.
- Resource management.
- Basic graphical objects.
- Rendering diagnostics.

### Phase 3 — Terminal and Equipment Models

- Terminal infrastructure.
- Yard blocks.
- Containers.
- Vessels.
- STS cranes.
- RTG cranes.
- Terminal trucks.

### Phase 4 — Simulation Engine

- Simulation clock.
- Event scheduler.
- Event queue.
- Domain entities.
- Resource management.
- Operational rules.
- Equipment behavior.
- Deterministic execution.

### Phase 5 — Operational Intelligence

- Virtual TOS.
- Job planning.
- Equipment dispatching.
- Operational workflows.
- Performance indicators.
- Scenario analysis.

### Phase 6 — Integration and Evolution

- External system adapters.
- Real-time communication.
- Headless execution.
- Parallel scenario processing.
- Digital twin capabilities.
- Enterprise deployment capabilities.

The implementation sequence may evolve according to project requirements.

## 10. Acceptance Criteria

The initial technology foundation shall satisfy the following criteria:

| ID | Acceptance Criterion | Initial Status |
|---|---|---|
| AC-001 | Nuxt application starts successfully | Validated |
| AC-002 | TypeScript validation completes successfully | Validated |
| AC-003 | Automated unit tests execute successfully | Validated |
| AC-004 | Production application build succeeds | Validated |
| AC-005 | Development Docker container starts successfully | Validated |
| AC-006 | Production Docker container starts successfully | Validated |
| AC-007 | Application health endpoint responds successfully | Validated |
| AC-008 | GitHub Actions validation succeeds | Validated |
| AC-009 | Production image is published to GHCR | Validated |
| AC-010 | Published container image executes successfully | Validated |
| AC-011 | Three.js rendering foundation operates successfully | Pending |
| AC-012 | Simulation engine executes independently of rendering | Pending |
| AC-013 | Remote production deployment succeeds | Pending |

Validation status shall be maintained according to actual implementation and testing evidence.

## 11. Technology Review Triggers

This architectural decision shall be reviewed if:

- A selected technology reaches end of support.
- Critical security vulnerabilities cannot be adequately mitigated.
- Rendering performance fails validated project requirements.
- Browser execution becomes incompatible with operational requirements.
- Simulation scalability requires architectural changes.
- Licensing conditions introduce unacceptable restrictions.
- Integration requirements cannot be satisfied.
- Maintenance costs become unacceptable.
- A replacement technology provides demonstrable architectural benefits.

Technology replacement shall require a new Architecture Decision Record.

## 12. Related Documents

- [Project Overview](../architecture/01-project-overview.md)
- [Software Architecture](../architecture/02-software-architecture.md)
- [Architecture Principles](../architecture/03-architecture-principles.md)
- [Repository Structure](../architecture/04-repository-structure.md)
- [Technology Stack](../architecture/05-technology-stack.md)
- [Development Standards](../architecture/06-development-standards.md)
- [ADR-002 — Containerization](ADR-002-containerization.md)
- [ADR-005 — Simulation Engine](ADR-005-simulation-engine.md)
- [ADR-006 — 3D Rendering Engine](ADR-006-3d-rendering-engine.md)

## 13. Decision Summary

RPTS shall use a web-native, TypeScript-based technology architecture combining Nuxt, Vue and Three.js with an independent operational simulation engine.

The selected architecture establishes the foundation for an extensible container terminal simulation platform supporting visualization, operational analysis, training, optimization and future digital twin capabilities.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Architecture Decision Record — ADR-001
