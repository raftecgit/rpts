# RAFTEC Port Terminal Simulator

## Technology Stack

| Attribute | Description |
|---|---|
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Document Version | 1.0 |
| Application Version | 0.1.0 |
| Status | Draft |
| Classification | Proprietary |

## 1. Purpose

This document defines the technology stack adopted by the RAFTEC Port Terminal Simulator (RPTS).

It establishes technology responsibilities, selection criteria, dependency management policies, compatibility requirements and guidelines for future technological evolution.

## 2. Technology Selection Principles

Technology selection shall consider the following criteria:

- Technical maturity.
- Long-term maintainability.
- Performance and scalability.
- Community and ecosystem support.
- Security.
- Licensing compatibility.
- Deployment portability.
- Development productivity.
- Automated testing capabilities.
- Integration flexibility.
- Operational complexity.
- Total cost of ownership.

Technologies shall be introduced according to validated project requirements.

## 3. Technology Classification

| Classification | Description |
|---|---|
| Adopted | Technology selected for the platform |
| Planned | Technology intended for a future implementation phase |
| Candidate | Technology under evaluation |
| Deprecated | Technology scheduled for replacement or removal |

Technology adoption does not necessarily indicate that all associated capabilities have already been implemented.

## 4. Core Technology Stack

### 4.1 Runtime Environment

| Attribute | Definition |
|---|---|
| Technology | Node.js |
| Baseline Version | 22.x |
| Classification | Adopted |

Node.js provides the JavaScript runtime for development tooling, application builds, server-side execution and future headless simulation capabilities.

Responsibilities:

- Application development runtime.
- Dependency management.
- Build execution.
- Server-side processing.
- Automated test execution.
- Future simulation worker execution.

### 4.2 Programming Language

| Attribute | Definition |
|---|---|
| Technology | TypeScript |
| Version | Defined by package-lock.json |
| Classification | Adopted |

TypeScript shall be the primary programming language of the platform.

Responsibilities:

- Domain modeling.
- Simulation engine implementation.
- Application services.
- Integration contracts.
- Three-dimensional rendering logic.
- Automated testing.

Type safety shall be maintained across architectural boundaries.

Unnecessary use of the any type shall be avoided.

### 4.3 Application Framework

| Attribute | Definition |
|---|---|
| Technology | Nuxt |
| Baseline Version | 4.7.1 |
| Classification | Adopted |

Nuxt provides the application framework and development environment.

Responsibilities:

- Application lifecycle.
- Routing.
- Layout management.
- Build orchestration.
- Server API endpoints.
- Runtime configuration.
- Application deployment.

The initial application shall operate with server-side rendering disabled.

The simulation engine shall remain independent of Nuxt.

### 4.4 User Interface Framework

| Attribute | Definition |
|---|---|
| Technology | Vue |
| Baseline Version | 3.5.x |
| Classification | Adopted |

Vue provides the reactive user interface framework.

Responsibilities:

- Application components.
- Simulation controls.
- Operational dashboards.
- Scenario configuration.
- Equipment information panels.
- User interaction.
- Presentation state synchronization.

Vue reactivity shall not become a mandatory dependency of the simulation engine.

### 4.5 Three-Dimensional Rendering

| Attribute | Definition |
|---|---|
| Technology | Three.js |
| Baseline Version | 0.187.x |
| Classification | Adopted |

Three.js provides the three-dimensional visualization capabilities of RPTS.

Responsibilities:

- Scene management.
- Camera management.
- Lighting.
- Geometry.
- Materials.
- Textures.
- Equipment visualization.
- Container visualization.
- Terminal infrastructure visualization.
- Animation.
- Object selection.
- Visual interpolation.

Three.js shall represent simulation state without becoming the authoritative source of operational data.

Rendering implementation shall consider:

- Instanced meshes.
- Level of detail.
- Frustum culling.
- Resource reuse.
- Geometry optimization.
- Material optimization.
- Explicit resource disposal.
- Configurable rendering quality.

Performance optimization shall be supported by measurable benchmarks.

### 4.6 State Management

| Attribute | Definition |
|---|---|
| Technology | Pinia |
| Baseline Version | 4.1.x |
| Classification | Adopted |

Pinia provides application-level state management.

Responsibilities:

- User interface state.
- Simulation controls.
- Selected equipment.
- Selected containers.
- Dashboard state.
- User preferences.
- Simulation state projections.

Pinia shall not independently maintain authoritative operational state.

### 4.7 Styling Framework

| Attribute | Definition |
|---|---|
| Technology | Tailwind CSS |
| Baseline Version | 4.3.x |
| Classification | Adopted |

Tailwind CSS provides the application styling foundation.

Responsibilities:

- Responsive layouts.
- User interface
