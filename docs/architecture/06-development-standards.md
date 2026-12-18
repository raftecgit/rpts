# RAFTEC Port Terminal Simulator

## Development Standards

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

This document establishes the software engineering standards applicable to the development, testing, maintenance and delivery of the RAFTEC Port Terminal Simulator (RPTS).

These standards shall ensure consistency, reliability, maintainability, security and architectural compliance throughout the software development lifecycle.

## 2. Development Standards

### DS-001 — General Development Standards

All software components shall follow established engineering practices.

General requirements:

- Maintain clear separation of concerns.
- Follow established architectural principles.
- Prefer simple and maintainable implementations.
- Avoid unnecessary abstraction.
- Avoid duplicated business logic.
- Maintain explicit module responsibilities.
- Minimize coupling between components.
- Use English for source code, technical documentation and commit messages.
- Remove obsolete and unused code.
- Introduce new dependencies only when justified.
- Maintain compatibility with the continuous integration pipeline.

### DS-002 — TypeScript Standards

TypeScript shall be the primary programming language of RPTS.

Requirements:

- Maintain strict type checking.
- Avoid unnecessary use of the any type.
- Prefer unknown when handling unvalidated external data.
- Define explicit contracts at architectural boundaries.
- Use interfaces and types according to their intended responsibilities.
- Prefer immutable data where appropriate.
- Avoid unnecessary type assertions.
- Validate external data at runtime.
- Use asynchronous operations consistently.
- Handle rejected promises appropriately.
- Avoid non-null assertions unless technically justified.

Example:

```typescript
export interface Position3D {
  readonly x: number
  readonly y: number
  readonly z: number
}

export interface EquipmentConfig {
  readonly id: string
  readonly maxSpeedMps: number
  readonly accelerationMps2: number
  readonly initialPosition: Position3D
}
```

Domain contracts shall remain independent of presentation frameworks.

### DS-003 — Naming Conventions

Naming conventions shall remain consistent throughout the repository.

| Resource | Convention | Example |
|---|---|---|
| Directory | kebab-case | simulation-engine |
| Class | PascalCase | SimulationClock |
| Interface | PascalCase | EquipmentConfig |
| Type | PascalCase | EquipmentState |
| Function | camelCase | calculateTravelTime |
| Variable | camelCase | simulationTime |
| Constant | UPPER_SNAKE_CASE | MAX_SPEED |
| Vue component | PascalCase | SimulationViewport.vue |
| Composable | camelCase with use prefix | useSimulation.ts |
| Pinia store | use prefix and Store suffix | useSimulationStore.ts |
| Event identifier | UPPER_SNAKE_CASE | JOB_COMPLETED |
| Test file | .test.ts suffix | SimulationClock.test.ts |
| Documentation | kebab-case | development-standards.md |
| Environment variable | UPPER_SNAKE_CASE | NUXT_PUBLIC_APP_VERSION |
| Docker image | lowercase | rpts |
| Git branch | category/kebab-case | feature/simulation-clock |

Names shall communicate technical or operational intent.

Measurement units should be included in property names when ambiguity is possible.

Examples:

```typescript
const travelDistanceM = 120
const maximumSpeedMps = 6
const simulationTimeMs = 30000
const containerWeightKg = 28000
const rotationRad = Math.PI / 2
```

### DS-004 — Vue and Nuxt Standards

Vue components shall use the Composition API.

The preferred component structure shall use:

```vue
<script setup lang="ts">
interface Props {
  equipmentId: string
  equipmentName: string
  operationalState: string
}

defineProps<Props>()
</script>

<template>
  <section>
    <h2>{{ equipmentName }}</h2>
    <p>{{ equipmentId }}</p>
    <p>{{ operationalState }}</p>
  </section>
</template>
```

Requirements:

- Use typed component properties.
- Define component events explicitly.
- Maintain focused component responsibilities.
- Extract reusable application logic into composables.
- Avoid embedding operational simulation rules in Vue components.
- Avoid unnecessary watchers.
- Clean up event listeners and timers.
- Dispose of graphical resources when components are unmounted.
- Use computed properties for derived presentation state.
- Keep confidential configuration outside client-side runtime configuration.

### DS-005 — Three.js Standards

Three.js shall be used exclusively for graphical visualization and related presentation behavior.

Requirements:

- Separate scene initialization from simulation execution.
- Maintain explicit ownership of graphical resources.
- Dispose of geometries, materials and textures when no longer required.
- Reuse graphical resources where appropriate.
- Use instanced meshes for repeated objects when beneficial.
- Avoid unnecessary object allocation inside rendering loops.
- Maintain configurable rendering quality.
- Use the established Y-up coordinate convention.
- Use meters as the standard graphical distance unit.
- Separate graphical animation from operational simulation logic.
- Avoid creating multiple uncontrolled animation loops.
- Cancel animation callbacks when rendering components are destroyed.

Example:

```typescript
import * as THREE from 'three'

export function createContainerMesh(): THREE.Mesh {
  const geometry = new THREE.BoxGeometry(
    6.058,
    2.591,
    2.438
  )

  const material = new THREE.MeshStandardMaterial({
    color: 0x2563eb
  })

  return new THREE.Mesh(geometry, material)
}
```

Graphical objects shall not become authoritative operational entities.

Resource disposal shall consider whether geometries, materials and textures are shared by other objects.

### DS-006 — Simulation Engine Standards

The simulation engine shall remain independent of graphical rendering, browser APIs and user interface frameworks.

Requirements:

- Use framework-independent TypeScript.
- Maintain authoritative simulation state.
- Use explicit simulation timestamps.
- Support deterministic random number generation.
- Define event ordering rules.
- Separate simulation time from wall clock time.
- Avoid direct use of Date.now() for operational simulation decisions.
- Avoid uncontrolled use of Math.random().
- Maintain serializable simulation contracts.
- Support automated headless execution.
- Validate operational state transitions.
- Maintain explicit resource allocation rules.
- Prevent uncontrolled mutation of simulation state.

Example event contract:

```typescript
export interface SimulationEvent<TPayload = unknown> {
  readonly id: string
  readonly type: string
  readonly simulationTimeMs: number
  readonly sequence: number
  readonly payload: TPayload
}
```

Events scheduled for identical simulation timestamps shall follow a documented and deterministic ordering policy.

### DS-007 — State Management

Pinia shall manage application and presentation state.

State ownership shall remain explicitly defined.

| State Category | Owner |
|---|---|
| Simulation time | Simulation Engine |
| Container inventory | Simulation Engine |
| Equipment operational state | Simulation Engine |
| Operational jobs | Simulation Engine / Virtual TOS contracts |
| Selected equipment | Presentation Layer |
| Camera position | Rendering Layer |
| User preferences | Application Layer |
| Dashboard projections | Presentation Layer |

Requirements:

- Avoid duplicated authoritative state.
- Use controlled commands to modify simulation state.
- Maintain read-only state projections where appropriate.
- Avoid deep reactivity for large simulation datasets.
- Avoid storing large Three.js object graphs in reactive stores.
- Use shallowRef or markRaw when appropriate for graphical objects.

### DS-008 — Configuration Management

Operational and environment-specific parameters shall remain configurable.

Configuration categories may include:

- Terminal dimensions.
- Yard layouts.
- Equipment specifications.
- Operational rules.
- Simulation parameters.
- Rendering quality.
- Integration settings.
- Environment configuration.

Configuration files shall be validated before use.

Example:

```typescript
export const defaultSimulationConfig = {
  randomSeed: 12345,
  initialSpeedMultiplier: 1,
  maximumSpeedMultiplier: 100
} as const
```

Example configuration values shall not be interpreted as validated performance limits.

Confidential credentials shall not be stored in version-controlled configuration files.

### DS-009 — API Standards

HTTP APIs shall follow consistent resource naming and response conventions.

Future public API endpoints should use explicit versioning where required.

Examples:

```text
GET    /api/health
GET    /api/v1/terminals
GET    /api/v1/equipment
GET    /api/v1/containers
GET    /api/v1/simulations
POST   /api/v1/simulations
POST   /api/v1/simulations/{id}/start
POST   /api/v1/simulations/{id}/pause
POST   /api/v1/simulations/{id}/resume
POST   /api/v1/simulations/{id}/stop
```

Standard HTTP status codes:

| Status | Meaning |
|---|---|
| 200 | Successful operation |
| 201 | Resource created |
| 202 | Operation accepted for processing |
| 204 | Successful operation without response body |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Access forbidden |
| 404 | Resource not found |
| 409 | Resource or state conflict |
| 422 | Semantic validation error |
| 429 | Too many requests |
| 500 | Internal server error |
| 503 | Service unavailable |

External input shall be validated before processing.

Operational errors shall use consistent response contracts.

The existing health endpoint shall remain compatible with infrastructure monitoring requirements.

All API endpoints other than the existing health endpoint represent proposed future interfaces.

### DS-010 — Error Handling

Errors shall be handled consistently across architectural layers.

Error categories:

- Validation errors.
- Configuration errors.
- Domain errors.
- Simulation errors.
- Integration errors.
- Infrastructure errors.
- Unexpected application errors.

Example:

```typescript
export class SimulationError extends Error {
  constructor(
    public readonly code: string,
    message: string
  ) {
    super(message)
    this.name = 'SimulationError'
  }
}
```

Requirements:

- Provide meaningful error messages.
- Use machine-readable error codes where appropriate.
- Avoid silently ignoring exceptions.
- Preserve relevant diagnostic context.
- Avoid exposing internal stack traces to external clients.
- Avoid exposing credentials or confidential information.
- Distinguish recoverable errors from fatal errors.
- Maintain valid simulation state after rejected commands.

### DS-011 — Logging Standards

The platform shall progressively adopt structured logging.

Standard logging levels:

| Level | Purpose |
|---|---|
| TRACE | Detailed execution diagnostics |
| DEBUG | Development and troubleshooting information |
| INFO | Significant application events |
| WARN | Recoverable abnormal conditions |
| ERROR | Failed operations |
| FATAL | Critical unrecoverable failures |

Proposed structured log:

```json
{
  "timestamp": "2026-01-01T10:00:00.000Z",
  "level": "INFO",
  "application": "RPTS",
  "module": "simulation-engine",
  "event": "JOB_COMPLETED",
  "simulationTimeMs": 120000,
  "equipmentId": "RTG-001",
  "jobId": "JOB-000001"
}
```

Requirements:

- Use UTC for wall clock timestamps.
- Distinguish simulation timestamps from wall clock timestamps.
- Include correlation identifiers where appropriate.
- Avoid logging confidential information.
- Avoid excessive logging inside rendering loops.
- Separate technical logs from operational simulation events.

A dedicated logging implementation shall be selected when justified.

### DS-012 — Testing Standards

Automated testing shall be an integral part of software development.

Testing categories:

| Category | Responsibility |
|---|---|
| Unit | Isolated functions and components |
| Domain | Operational rules and entity behavior |
| Simulation | Event processing and scenario execution |
| Integration | Communication between modules |
| E2E | Complete application workflows |
| Regression | Prevention of previously identified defects |
| Performance | Execution and rendering performance |

Example:

```typescript
import { describe, expect, it } from 'vitest'

describe('Equipment travel duration', () => {
  it('calculates duration at constant speed', () => {
    const distanceM = 120
    const speedMps = 6

    const durationMs = (distanceM / speedMps) * 1000

    expect(durationMs).toBe(20000)
  })
})
```

Testing requirements:

- Test critical operational rules.
- Test valid and invalid inputs.
- Test boundary conditions.
- Use deterministic simulation scenarios.
- Avoid unnecessary dependencies on external systems.
- Maintain independent and repeatable tests.
- Add regression tests when correcting significant defects.
- Avoid relying exclusively on code coverage percentages.

Required validation commands:

```bash
npm run typecheck
npm run test
npm run build
```

Additional testing requirements shall be introduced as the platform evolves.

### DS-013 — Git Branching Strategy

RPTS shall adopt a simplified Git Flow strategy.

| Branch | Responsibility |
|---|---|
| main | Stable production baseline |
| develop | Integrated development baseline |
| feature/* | New functionality |
| fix/* | Defect corrections |
| hotfix/* | Urgent production corrections |
| docs/* | Documentation changes |
| release/* | Future release preparation |

Example feature workflow:

```bash
git checkout develop
git pull --ff-only origin develop

git checkout -b feature/simulation-clock
```

After implementation and validation:

```bash
git add <changed-files>

git commit -m "feat(engine): implement simulation clock"

git push -u origin feature/simulation-clock
```

Changes should be integrated through pull requests.

Direct modifications to the main branch should be avoided.

Production hotfixes shall also be integrated into develop to prevent branch divergence.

### DS-014 — Conventional Commits

Commit messages shall follow Conventional Commits.

Format:

```text
type(scope): description
```

Supported commit types:

| Type | Purpose |
|---|---|
| feat | New functionality |
| fix | Defect correction |
| docs | Documentation |
| style | Formatting changes |
| refactor | Internal restructuring |
| perf | Performance improvement |
| test | Automated testing |
| build | Build configuration |
| ci | Continuous integration |
| chore | Maintenance activities |
| revert | Reversion of previous changes |

Examples:

```text
feat(engine): implement event scheduler
feat(rendering): initialize Three.js scene
feat(rtg): implement equipment state machine
fix(simulation): correct event ordering
fix(rendering): dispose unused geometries
docs(architecture): update repository structure
test(engine): validate simulation clock
perf(rendering): introduce container instancing
ci(docker): improve container health check
chore(deps): update development dependencies
```

Breaking changes shall be explicitly identified.

### DS-015 — Code Review

Significant changes shall be evaluated through code review.

Review criteria:

- Functional correctness.
- Architectural compliance.
- Type safety.
- Maintainability.
- Security.
- Performance implications.
- Error handling.
- Test coverage of relevant behavior.
- Documentation consistency.
- Dependency impact.
- Backward compatibility.

Simulation-specific review criteria:

- Correct engineering units.
- Valid operational state transitions.
- Deterministic event ordering.
- Correct resource ownership.
- Separation between rendering and simulation.
- Consistent simulation timestamps.

Review requirements may be adapted according to team size, project maturity and risk.

### DS-016 — Security Standards

Security shall be incorporated throughout the development lifecycle.

Requirements:

- Never commit passwords, tokens or private keys.
- Maintain environment-specific secrets outside source control.
- Validate external inputs.
- Apply least privilege.
- Use non-root production containers.
- Review third-party dependencies.
- Protect administrative interfaces.
- Use HTTPS in remote production environments.
- Avoid exposing unnecessary network ports.
- Restrict access to external integrations.
- Review generated code for security vulnerabilities.

Sensitive values shall never be included in public Nuxt runtime configuration.

### DS-017 — Performance Standards

Performance optimization shall be based on measurable results.

Rendering metrics may include:

- Frames per second.
- Frame duration.
- Draw calls.
- Triangle count.
- Visible objects.
- GPU resource consumption where measurable.
- Texture and geometry counts.

Simulation metrics may include:

- Events processed per second.
- Simulation execution duration.
- Simulation speed multiplier.
- Event queue size.
- Active entity count.
- Memory consumption.
- Scenario execution throughput.

Infrastructure metrics may include:

- CPU utilization.
- Memory utilization.
- Container health.
- HTTP response duration.
- Application startup duration.

Performance targets shall be established through representative benchmarks.

The platform shall avoid speculative performance guarantees before validation.

### DS-018 — Documentation Standards

Documentation shall be maintained as part of the source repository.

Requirements:

- Use Markdown for technical documentation.
- Use Mermaid for compatible architecture diagrams.
- Maintain documentation in English.
- Document significant architectural decisions.
- Document configuration parameters.
- Document public interfaces.
- Document deployment procedures.
- Distinguish implemented capabilities from planned capabilities.
- Update documentation when related functionality changes.

Architecture Decision Records shall include:

- Title.
- Status.
- Context.
- Decision.
- Alternatives considered.
- Consequences.

### DS-019 — AI-Assisted Development

Artificial intelligence tools may support software design, implementation, documentation and testing.

AI-generated contributions shall remain subject to the same engineering standards as manually developed contributions.

Requirements:

- Respect existing architecture principles.
- Respect repository structure.
- Respect established naming conventions.
- Review generated source code before integration.
- Validate generated code through automated tests.
- Verify dependency compatibility.
- Avoid introducing unauthorized architectural changes.
- Avoid unnecessary dependency installation.
- Avoid uncontrolled modifications to existing modules.
- Protect confidential project information.
- Verify licensing implications when applicable.
- Distinguish proposed implementations from verified implementations.
- Never assume generated code is correct without validation.

AI-assisted changes shall not bypass continuous integration or established review procedures.

### DS-020 — Software Delivery Standards

Software delivery shall follow controlled validation and publication procedures.

The delivery pipeline shall include:

1. Source code modification.
2. Local validation.
3. Automated testing.
4. Git commit.
5. Remote repository synchronization.
6. Continuous integration.
7. Production container build.
8. Container health validation.
9. Container image publication.
10. Deployment validation when applicable.

Production artifacts shall be distributed through the GitHub Container Registry.

Commit-specific image tags or immutable image digests shall be preferred for reproducible deployments.

## 3. Definition of Ready

A development activity should satisfy the following conditions before implementation begins:

- The objective is clearly defined.
- Functional requirements are understood.
- Acceptance criteria are documented.
- Architectural responsibilities are identified.
- Dependencies are understood.
- Technical risks are identified.
- Expected deliverables are defined.
- Required configuration is understood.
- Testing requirements are identified.

## 4. Definition of Done

A development activity shall be considered complete when all applicable conditions are satisfied:

- Required functionality has been implemented.
- Acceptance criteria have been satisfied.
- Architectural principles have been respected.
- TypeScript validation has passed.
- Relevant automated tests have passed.
- Production build has completed successfully.
- Security implications have been reviewed.
- Documentation has been updated.
- Source code has been committed.
- Changes have been integrated into the intended branch.
- Continuous integration has completed successfully.
- Container image publication has succeeded when applicable.
- Known limitations have been documented.
- Deployment validation has been completed when required.

## 5. Development Validation Checklist

Before submitting significant changes:

```bash
npm run typecheck

npm run test

npm run build

docker compose -f compose.dev.yaml config --quiet

docker compose -f compose.prod.yaml config --quiet

git diff --check

git status --short
```

The validation procedure shall evolve according to project requirements.

## 6. Quality Governance

Development standards shall remain under version control.

Exceptions shall be documented and technically justified.

Automated enforcement mechanisms may be introduced progressively, including:

- ESLint.
- Prettier.
- Commit message validation.
- Git hooks.
- Dependency vulnerability scanning.
- Architecture dependency validation.
- Automated code coverage reporting.
- Container vulnerability scanning.
- Performance regression testing.

These mechanisms represent potential improvements and shall not be considered implemented until configured and validated.

## 7. Continuous Improvement

Development standards shall evolve according to:

- Project maturity.
- Operational requirements.
- Architectural evolution.
- Technical discoveries.
- Performance measurements.
- Security requirements.
- Development team feedback.
- Lessons learned from implementation.

Changes to established standards shall be documented and reviewed.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Development Standards Documentation
