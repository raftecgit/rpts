# RAFTEC Port Terminal Simulator

## Architecture Principles

| Attribute | Description |
|---|---|
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Document Version | 1.0 |
| Application Version | 0.1.0 |
| Status | Draft |
| Classification | Proprietary |

## 1. Purpose

This document establishes the fundamental architectural principles governing the design, development, maintenance and evolution of the RAFTEC Port Terminal Simulator (RPTS).

These principles shall guide architectural decisions, software implementation, technology selection, code reviews and future platform extensions.

## 2. Architecture Principles

### AP-001 — Separation of Concerns

**Principle**

Each software component shall have clearly defined responsibilities.

**Rationale**

Separation of concerns reduces complexity, improves maintainability and enables independent evolution of software components.

**Implications**

- Presentation logic shall remain separate from operational logic.
- Domain models shall remain independent of infrastructure.
- Integration adapters shall encapsulate external communication.
- Components shall avoid overlapping responsibilities.

### AP-002 — Simulation Engine Independence

**Principle**

The simulation engine shall remain independent of graphical rendering and user interface technologies.

**Rationale**

The platform must support interactive, accelerated and headless simulation execution.

**Implications**

- The simulation engine shall not import Three.js.
- The simulation engine shall not depend on Vue or Nuxt.
- Browser-specific APIs shall not be required by the simulation core.
- Simulation scenarios shall be executable without graphical rendering.

### AP-003 — Single Source of Truth

**Principle**

The simulation engine shall maintain the authoritative operational state.

**Rationale**

Multiple authoritative representations of operational state may introduce inconsistencies and synchronization errors.

**Implications**

- Three.js objects shall represent simulation state.
- Dashboards shall consume state projections.
- Pinia stores shall not independently modify authoritative simulation state.
- Operational changes shall be performed through controlled application commands.

### AP-004 — Deterministic Simulation

**Principle**

Identical simulation inputs shall produce identical simulation results within the same engine version and execution configuration.

**Rationale**

Deterministic execution enables reproducible experiments, automated testing and reliable scenario comparisons.

**Implications**

- Random number generation shall support configurable seeds.
- Event ordering shall follow explicit rules.
- Simulation time shall remain independent of wall clock time.
- Rendering frame rates shall not influence operational results.
- Scenario configurations shall be versioned.

### AP-005 — Event-Driven Communication

**Principle**

Significant operational state changes shall be represented through domain events.

**Rationale**

Domain events improve traceability and reduce direct coupling between software modules.

**Implications**

- Events shall follow standardized contracts.
- Events shall include unique identifiers and simulation timestamps.
- Event payloads shall be serializable.
- Event ordering shall be explicitly defined.
- Event subscribers shall not bypass simulation state ownership rules.

### AP-006 — Modular Architecture

**Principle**

The platform shall be organized into cohesive modules with explicit boundaries.

**Rationale**

Modularity supports maintainability, incremental development and future scalability.

**Implications**

- Each module shall expose well-defined interfaces.
- Internal implementation details shall remain encapsulated.
- Circular dependencies shall be avoided.
- Modules shall be independently testable.
- Distributed services shall be introduced only when justified.

### AP-007 — Domain-Driven Design

**Principle**

Software models shall reflect the operational terminology and concepts of container terminals.

**Rationale**

A domain-oriented architecture improves communication between software developers and terminal operations specialists.

**Implications**

- Domain entities shall use standardized port industry terminology.
- Operational rules shall be represented explicitly.
- Domain models shall encapsulate relevant business constraints.
- A common domain vocabulary shall be maintained.
- Technical implementation details shall not distort domain terminology.

### AP-008 — Configuration over Hardcoding

**Principle**

Terminal characteristics and operational parameters shall be configurable.

**Rationale**

RPTS must support multiple terminal layouts, equipment configurations and operational scenarios.

**Implications**

- Terminal dimensions shall be configurable.
- Yard block configurations shall be configurable.
- Equipment speeds and capacities shall be configurable.
- Operational rules shall support configuration where appropriate.
- Scenario parameters shall be validated before execution.
- Configuration values shall not be unnecessarily embedded in source code.

### AP-009 — Performance by Design

**Principle**

Performance and scalability shall be considered throughout the architectural lifecycle.

**Rationale**

Container terminal simulations may involve large numbers of containers, equipment, operational events and graphical objects.

**Implications**

- Rendering and simulation execution shall remain decoupled.
- Repeated graphical objects should use instancing where appropriate.
- Rendering resources shall be explicitly managed.
- Event scheduling shall use suitable data structures.
- Performance optimization shall be supported by measurements.
- Unnecessary reactive updates shall be avoided.
- Large simulation datasets shall not automatically become deeply reactive Vue objects.

### AP-010 — Testability

**Principle**

Software components shall be designed to support automated testing.

**Rationale**

Automated testing improves reliability and reduces regression risks.

**Implications**

- Domain logic shall be independently testable.
- Simulation scenarios shall support deterministic execution.
- External dependencies shall be replaceable with test implementations.
- Operational rules shall have automated tests.
- Critical workflows shall have regression tests.
- Continuous integration shall execute the required validation procedures.

### AP-011 — Integration Independence

**Principle**

External systems shall not become mandatory dependencies of the simulation core.

**Rationale**

RPTS must remain operational without requiring access to external terminal systems.

**Implications**

- External TOS communication shall use integration adapters.
- Equipment telemetry shall use standardized interfaces.
- MQTT and messaging brokers shall remain optional.
- External system failures shall be isolated where possible.
- Simulated integrations shall be supported for development and testing.

### AP-012 — Infrastructure Portability

**Principle**

The platform shall remain portable across supported deployment environments.

**Rationale**

RPTS may operate in development, cloud, enterprise and on-premises environments.

**Implications**

- Applications shall be distributed using Docker images.
- Environment-specific configuration shall remain external to the application image.
- Deployment procedures shall be documented.
- Production images shall be versioned.
- Cloud-provider-specific dependencies shall be minimized.
- Deployment shall not require rebuilding application source code on the target server.

### AP-013 — Observability

**Principle**

The platform shall provide visibility into its technical and operational behavior.

**Rationale**

Observability supports troubleshooting, simulation validation and performance analysis.

**Implications**

- Application health endpoints shall be maintained.
- Significant operational events shall be traceable.
- Errors shall include meaningful diagnostic information.
- Simulation performance metrics shall be measurable.
- Technical metrics shall remain distinguishable from operational KPIs.
- Logging shall avoid unnecessary exposure of sensitive information.

### AP-014 — Security by Design

**Principle**

Security shall be incorporated throughout the software development lifecycle.

**Rationale**

Future RPTS deployments may integrate with enterprise systems and operational terminal environments.

**Implications**

- Credentials shall not be committed to source control.
- Secrets shall be managed outside application source code.
- Production containers shall use non-root users where possible.
- Access permissions shall follow the principle of least privilege.
- External inputs shall be validated.
- Production communication shall support encrypted transport.
- Dependencies shall be periodically reviewed for security vulnerabilities.
- External integration interfaces shall enforce appropriate authentication and authorization.

### AP-015 — Incremental Evolution

**Principle**

The architecture shall evolve incrementally according to validated requirements.

**Rationale**

Premature architectural complexity increases development costs and operational risks.

**Implications**

- New infrastructure dependencies shall require technical justification.
- Microservices shall not be introduced without demonstrated requirements.
- Database technologies shall be selected according to actual persistence needs.
- Optimization shall be driven by measurable requirements.
- Architectural changes shall preserve established module boundaries where practical.

### AP-016 — Documentation as Code

**Principle**

Technical documentation shall be maintained alongside application source code.

**Rationale**

Version-controlled documentation improves traceability and alignment between architecture and implementation.

**Implications**

- Architecture documentation shall use Markdown.
- Architecture diagrams should use Mermaid where appropriate.
- Significant decisions shall be documented through ADRs.
- Documentation changes shall be versioned in Git.
- Documentation shall distinguish implemented capabilities from planned capabilities.

### AP-017 — Backward Compatibility

**Principle**

Changes to established contracts shall minimize unnecessary compatibility disruption.

**Rationale**

Future integrations, scenario configurations and simulation models may depend on stable interfaces.

**Implications**

- Public contracts shall be explicitly versioned when necessary.
- Breaking changes shall be documented.
- Scenario configuration migrations shall be considered.
- Deprecated interfaces shall have a defined replacement strategy.
- Semantic versioning shall guide application releases.

### AP-018 — Standardized Engineering Units

**Principle**

The platform shall use consistent engineering units and coordinate conventions.

**Rationale**

Consistent units prevent calculation errors and improve interoperability between simulation and rendering components.

**Standard Units**

| Measurement | Unit |
|---|---|
| Distance | Meter (m) |
| Mass | Kilogram (kg) |
| Time | Millisecond (ms) |
| Rotation | Radian (rad) |
| Linear Velocity | Meter per second (m/s) |
| Acceleration | Meter per second squared (m/s²) |
| Angular Velocity | Radian per second (rad/s) |
| Productivity | Moves per hour |
| Yard Capacity | TEU |
| Temperature | Degree Celsius (°C) |

**Coordinate Convention**

- X: Horizontal terminal coordinate.
- Y: Vertical elevation.
- Z: Horizontal terminal coordinate.
- Coordinate system: Right-handed.
- Vertical axis: Y-up.

**Implications**

- Unit conversions shall be explicit.
- Configuration contracts shall identify measurement units.
- Display units may differ from internal engineering units.
- Domain coordinate structures shall remain independent of Three.js.
- Time-based calculations shall explicitly convert milliseconds to seconds where required.

### AP-019 — Extensibility

**Principle**

The platform shall support the introduction of new terminal models, equipment types and operational strategies.

**Rationale**

Container terminals differ in infrastructure, equipment technologies and operational procedures.

**Implications**

- Equipment behavior shall support extensible contracts.
- Terminal layouts shall support configurable components.
- Operational strategies shall be replaceable where appropriate.
- Rendering implementations shall remain separate from equipment behavior.
- New equipment types should minimize modifications to existing modules.

### AP-020 — Dependency Governance

**Principle**

Software dependencies shall be introduced and maintained through controlled technical decisions.

**Rationale**

Uncontrolled dependencies increase security exposure, maintenance complexity and deployment risks.

**Implications**

- Dependencies shall have a documented technical purpose.
- Package lock files shall be maintained in source control.
- Production dependencies shall be distinguished from development dependencies.
- Unnecessary dependencies shall be avoided.
- Significant technology changes shall be documented through ADRs.
- Dependency updates shall be validated through continuous integration.

## 3. Architectural Compliance

All new modules and significant software changes shall be evaluated against these architecture principles.

Architectural exceptions shall be documented and justified.

An exception shall identify:

- Affected architecture principle.
- Technical justification.
- Expected benefits.
- Potential risks.
- Mitigation measures.
- Review conditions.

## 4. Architecture Review Checklist

Before introducing significant changes, the following questions shall be considered:

- Does the implementation respect module boundaries?
- Does the simulation engine remain independent of rendering?
- Is authoritative simulation state properly protected?
- Are operational rules independently testable?
- Are engineering units consistent?
- Are external dependencies justified?
- Are security implications understood?
- Are performance implications measurable?
- Is the implementation adequately documented?
- Is an Architecture Decision Record required?

## 5. Governance

These architecture principles shall remain under version control.

Changes to established principles shall be evaluated according to their technical, operational and architectural impact.

The principles shall evolve together with the RPTS platform.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Architecture Principles Documentation
