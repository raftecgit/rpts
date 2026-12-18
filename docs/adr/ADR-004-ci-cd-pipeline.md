# RAFTEC Port Terminal Simulator

## ADR-004 — CI/CD Pipeline

| Attribute | Description |
|---|---|
| Decision ID | ADR-004 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Continuous Integration and Continuous Delivery Strategy |
| Status | Accepted |
| Decision Version | 1.0 |
| Application Version | 0.1.0 |
| Category | Infrastructure and DevOps |
| Classification | Proprietary |
| Repository | raftecgit/rpts |
| Supersedes | None |
| Superseded By | None |

## 1. Context

The RAFTEC Port Terminal Simulator (RPTS) requires an automated software delivery pipeline capable of validating source code, executing automated tests, generating production artifacts and publishing container images.

The platform shall evolve through incremental development activities involving graphical rendering, simulation engine development, operational modeling, external integrations and infrastructure deployment.

Manual build and publication procedures introduce risks related to inconsistent environments, human errors, insufficient validation and limited artifact traceability.

An automated pipeline shall establish a consistent quality baseline and provide reliable production artifact distribution.

## 2. Decision Drivers

The following criteria drive the CI/CD strategy:

- Build reproducibility.
- Automated software validation.
- Production artifact traceability.
- Development productivity.
- Infrastructure portability.
- Container image distribution.
- Security.
- Deployment consistency.
- Operational maintainability.
- Automated regression detection.
- Integration with source control.
- Reduced manual intervention.
- Future deployment automation.
- Controlled rollback capabilities.
- Infrastructure cost.

## 3. Alternatives Considered

### 3.1 Alternative A — Manual Build and Deployment

Application validation, builds and deployments would be performed manually.

Advantages:

- Minimal automation infrastructure.
- Simple initial configuration.
- Direct control over individual operations.

Disadvantages:

- Increased human error risk.
- Inconsistent validation procedures.
- Limited reproducibility.
- Reduced artifact traceability.
- Increased operational effort.
- Limited scalability.

### 3.2 Alternative B — GitHub Actions

GitHub Actions provides automated workflows integrated with the GitHub repository.

Advantages:

- Native GitHub integration.
- Pull request validation.
- Automated workflow execution.
- Container build support.
- GitHub Container Registry integration.
- Version-controlled pipeline definitions.
- Integrated execution logs.
- Reduced infrastructure maintenance.

Disadvantages:

- Dependency on GitHub services.
- Hosted runner usage limits.
- Workflow execution time constraints.
- Potential costs associated with increased usage.

### 3.3 Alternative C — Jenkins

Jenkins provides a self-managed automation platform.

Advantages:

- Extensive customization.
- Flexible pipeline architecture.
- Self-managed infrastructure.
- Extensive plugin ecosystem.

Disadvantages:

- Additional server infrastructure.
- Increased administration requirements.
- Plugin maintenance.
- Security management responsibilities.
- Greater initial operational complexity.

### 3.4 Alternative D — GitLab CI/CD

GitLab CI/CD provides integrated source control and automation capabilities.

Advantages:

- Comprehensive CI/CD functionality.
- Integrated container registry.
- Flexible runner management.
- Advanced pipeline capabilities.

Disadvantages:

- Requires adoption of an alternative source control platform or additional integration.
- Additional migration effort.
- Reduced alignment with the existing GitHub repository strategy.

## 4. Qualitative Decision Matrix

| Criterion | Manual | GitHub Actions | Jenkins | GitLab CI/CD |
|---|---|---|---|---|
| Automation | Low | High | High | High |
| GitHub Integration | Low | High | Medium | Medium |
| Operational Simplicity | Medium | High | Low | Medium |
| Container Support | Medium | High | High | High |
| Artifact Traceability | Low | High | High | High |
| Infrastructure Maintenance | Low | Low | High | Variable |
| Initial Project Alignment | Low | High | Medium | Medium |

The classifications represent qualitative architectural assessments rather than measured performance benchmarks.

## 5. Decision

RPTS shall adopt GitHub Actions as its initial continuous integration and continuous delivery platform.

The pipeline shall validate application source code, execute automated tests, generate production builds, validate production containers and publish eligible container images to the GitHub Container Registry.

Production deployment automation shall be introduced after the remote infrastructure has been configured and validated.

## 6. Pipeline Architecture

The pipeline shall distinguish three primary automation categories.

### 6.1 Continuous Integration

Continuous Integration shall validate source code and production container behavior.

### 6.2 Continuous Delivery

Continuous Delivery shall publish validated production container images to the GitHub Container Registry.

### 6.3 Continuous Deployment

Continuous Deployment shall manage approved application deployment to remote infrastructure.

Continuous Deployment is planned and is not part of the currently validated automation baseline.

## 7. Workflow Organization

Workflow definitions shall remain version-controlled.

```text
.github/
└── workflows/
    ├── ci.yml
    ├── build.yml
    └── deploy.yml [PLANNED]
```

| Workflow | Responsibility | Status |
|---|---|---|
| ci.yml | Application and container validation | Implemented |
| build.yml | Container image build and publication | Implemented |
| deploy.yml | Remote production deployment | Planned |

## 8. Continuous Integration Workflow

Workflow name:

`RPTS - Continuous Integration`

Workflow definition:

`.github/workflows/ci.yml`

### 8.1 Workflow Triggers

The workflow shall execute for:

- Pushes to main.
- Pushes to develop.
- Pull requests targeting main.
- Pull requests targeting develop.

### 8.2 Workflow Permissions

The validation workflow shall use minimum required permissions.

Initial permission:

`contents: read`

The validation workflow shall not require container registry publication permissions.

### 8.3 Concurrency Management

Concurrent validation workflows associated with the same workflow and Git reference may cancel superseded executions.

This behavior shall reduce unnecessary resource consumption and prioritize validation of newer revisions.

### 8.4 Execution Environment

| Attribute | Definition |
|---|---|
| Runner | ubuntu-latest |
| Node.js | 22.x |
| Package Manager | npm |
| Dependency Installation | npm ci |
| Build Environment | GitHub-hosted runner |

## 9. Application Validation Job

The application validation job shall execute the following activities.

### Step 1 — Source Code Checkout

Retrieve the source revision associated with the workflow execution.

### Step 2 — Runtime Configuration

Configure the required Node.js runtime and npm dependency cache.

### Step 3 — Dependency Installation

```bash
npm ci
```

The package lock file shall provide the resolved dependency baseline.

### Step 4 — TypeScript Validation

```bash
npm run typecheck
```

TypeScript validation shall identify applicable type compatibility and compilation errors.

### Step 5 — Automated Testing

```bash
npm run test
```

The initial automated testing framework is Vitest.

### Step 6 — Production Application Build

```bash
npm run build
```

The production build shall generate the Nuxt and Nitro application artifacts.

### Step 7 — Docker Compose Validation

```bash
docker compose -f compose.dev.yaml config --quiet

docker compose -f compose.prod.yaml config --quiet
```

Invalid Docker Compose configurations shall prevent successful completion of the validation job.

## 10. Container Validation Job

The container validation job shall execute only after successful application validation.

Responsibilities:

- Configure Docker Buildx.
- Build the production Dockerfile target.
- Load the production image into the runner.
- Start a temporary production container.
- Validate the application health endpoint.
- Collect diagnostic logs.
- Remove the temporary container.

Initial validation image:

`rpts:ci`

Temporary container:

`rpts-ci`

Host binding:

`127.0.0.1:3201`

Internal application port:

`3000`

The validation container shall not be published directly to the container registry.

## 11. Health Check Validation

The application shall expose the following endpoint:

`/api/health`

The expected application status is:

`UP`

The continuous integration workflow shall perform an external HTTP availability check against the temporary production container.

The validation procedure shall account for application startup delays.

Initial validation implementation:

```bash
echo "Waiting for RPTS production server..."

for attempt in $(seq 1 30); do
  echo "Health check attempt $attempt/30"

  if curl --fail --silent --show-error \
    --connect-timeout 3 \
    --max-time 5 \
    http://127.0.0.1:3201/api/health; then

    echo ""
    echo "RPTS production server is healthy."
    exit 0
  fi

  sleep 2
done

echo "ERROR: RPTS production server failed to start."

docker ps -a
docker logs rpts-ci

exit 1
```

The current implementation validates HTTP availability.

Future improvements may additionally validate the response payload, application version and operational readiness.

## 12. Container Startup Lessons Learned

During initial continuous integration validation, the production container started successfully, but the first HTTP request encountered a connection reset while the application server was initializing.

The original health validation procedure did not adequately handle this startup condition.

The validation procedure was updated to use an explicit retry loop.

The revised workflow successfully validated application availability after an initial unsuccessful connection attempt.

This experience establishes the following engineering requirements:

- Container startup does not necessarily indicate application readiness.
- Health validation shall account for initialization delays.
- Temporary connection failures shall be handled appropriately.
- Diagnostic information shall be collected when validation fails.
- Validation shall fail after exhausting the configured retry attempts.

## 13. Continuous Delivery Workflow

Workflow name:

`RPTS - Build and Publish`

Workflow definition:

`.github/workflows/build.yml`

The publication workflow shall execute after completion of the Continuous Integration workflow.

Publication eligibility shall require:

- Successful continuous integration.
- An originating push event.
- An eligible source branch.
- A source repository matching the RPTS repository.

Eligible branches:

- main
- develop

Pull request validation alone shall not trigger production image publication.

The publication workflow shall check out the exact source commit associated with the successful continuous integration execution.

## 14. Container Registry

The GitHub Container Registry shall serve as the initial production artifact repository.

Registry:

`ghcr.io`

Image repository:

`ghcr.io/raftecgit/rpts`

Responsibilities:

- Container image storage.
- Container image distribution.
- Source revision traceability.
- Production artifact availability.
- Development artifact availability.
- Deployment rollback support.

Container package visibility and access permissions shall be explicitly reviewed.

## 15. Registry Authentication

The publication workflow shall authenticate using the GitHub-provided workflow token.

Required workflow permissions:

```yaml
permissions:
  contents: read
  packages: write
```

Authentication credentials shall not be embedded in:

- Source code.
- Dockerfiles.
- Container image layers.
- Application configuration.
- Public runtime configuration.
- Workflow logs.

Remote production infrastructure shall use appropriately authorized read-only registry credentials when required.

## 16. Image Tagging Strategy

The publication workflow shall generate source-specific and branch-specific image tags.

| Source Reference | Image Tag |
|---|---|
| main | latest |
| develop | develop |
| Full commit SHA | sha-commit |
| Formal release | Semantic version — planned |
| Published image | Content digest |

Example image references:

```text
ghcr.io/raftecgit/rpts:latest
ghcr.io/raftecgit/rpts:develop
ghcr.io/raftecgit/rpts:sha-<full-commit-sha>
ghcr.io/raftecgit/rpts:0.1.0
ghcr.io/raftecgit/rpts@sha256:<digest>
```

Semantic version tags represent planned functionality.

Branch-specific tags are mutable.

Commit-specific tags identify source revisions but are not inherently immutable.

Image digests shall be preferred when exact artifact reproducibility is required.

## 17. Container Build Architecture

Production images shall be generated using Docker Buildx and the production target of the multi-stage Dockerfile.

Initial target architecture:

`linux/amd64`

Build configuration shall include:

- Repository build context.
- Root Dockerfile.
- Production build target.
- Generated image tags.
- Image metadata.
- GitHub Actions build cache.

The publication workflow currently performs a separate production image build after successful continuous integration.

Future pipeline improvements may evaluate building once and promoting the same validated image digest.

## 18. Container Image Metadata

Published images shall include relevant Open Container Initiative metadata.

Recommended metadata:

| Metadata | Purpose |
|---|---|
| Title | Application identification |
| Description | Application description |
| Source | Source repository identification |
| Revision | Source commit SHA |
| Version | Application version |
| Created | Image creation timestamp |
| Vendor | Organization identification |
| Licenses | Applicable licensing information |

The initial publication workflow includes title, description, source and revision metadata.

Additional metadata shall be introduced as required.

## 19. Build Cache Strategy

Docker build caching shall be used to reduce repeated build operations.

The publication workflow shall use the GitHub Actions cache backend.

Initial configuration:

```yaml
cache-from: type=gha
cache-to: type=gha,mode=max
```

Cache configuration shall not compromise build correctness or dependency reproducibility.

Cache failures shall be evaluated according to their impact on build reliability.

## 20. Pipeline Execution Flow

```mermaid
flowchart TD
    SOURCE[Source Code Change]
    CI[Continuous Integration]
    TYPES[TypeScript Validation]
    TEST[Automated Tests]
    BUILD[Nuxt Production Build]
    COMPOSE[Compose Validation]
    DOCKER[Production Container Build]
    HEALTH[Container Health Validation]
    RESULT{Validation Successful}
    ELIGIBLE{Eligible Push}
    PUBLISH[Build and Publish Image]
    GHCR[GitHub Container Registry]
    DEPLOY[Approved Deployment - Planned]
    FAILURE[Failure Diagnostics]

    SOURCE --> CI
    CI --> TYPES
    TYPES --> TEST
    TEST --> BUILD
    BUILD --> COMPOSE
    COMPOSE --> DOCKER
    DOCKER --> HEALTH
    HEALTH --> RESULT
    RESULT -->|No| FAILURE
    RESULT -->|Yes| ELIGIBLE
    ELIGIBLE -->|Yes| PUBLISH
    PUBLISH --> GHCR
    GHCR --> DEPLOY
```

## 21. Artifact Traceability

Production artifacts shall remain traceable to their originating source revisions.

Traceability chain:

```text
Git Commit
    |
    v
Continuous Integration Execution
    |
    v
Container Publication Execution
    |
    v
Commit-Specific Image Tag
    |
    v
Container Image Digest
    |
    v
Deployment Record
```

Deployment records shall identify the exact image digest whenever possible.

The latest branch tag shall not be considered sufficient evidence of the currently deployed production version.

## 22. Pipeline Failure Management

Failed pipeline executions shall provide sufficient information for troubleshooting.

Failure categories may include:

- Dependency installation failure.
- TypeScript validation failure.
- Automated test failure.
- Application build failure.
- Docker Compose validation failure.
- Container build failure.
- Container startup failure.
- Health check failure.
- Registry authentication failure.
- Image publication failure.
- Infrastructure failure.

Failure management requirements:

- Preserve relevant workflow logs.
- Collect temporary container logs.
- Return appropriate process exit codes.
- Prevent publication after failed validation.
- Avoid exposing confidential information.
- Remove temporary validation resources.
- Document recurring infrastructure issues.

## 23. Continuous Deployment Strategy

Remote deployment automation shall be introduced after validation of the Hostinger VPS infrastructure.

Proposed deployment workflow:

1. Identify the approved production image.
2. Resolve and record the image digest.
3. Authenticate to the container registry.
4. Pull the approved image.
5. Record the currently deployed image.
6. Validate deployment configuration.
7. Replace the application container.
8. Validate application health.
9. Validate HTTPS accessibility.
10. Record deployment results.

Production deployment shall initially require explicit approval or an authorized manual execution.

Automatic deployment of every successful main branch publication shall not be enabled without an additional architectural review.

## 24. Rollback Strategy

Rollback shall restore a previously validated production image.

Rollback requirements:

- Preserve the previous deployed image reference.
- Identify the approved rollback image digest.
- Replace the failed application container.
- Validate application availability.
- Preserve persistent application data.
- Record rollback results.
- Investigate the original deployment failure.

Automated rollback is planned.

Future database schema changes shall require additional compatibility and recovery procedures.

## 25. Pipeline Security

The pipeline shall follow least privilege principles.

Security requirements:

- Restrict workflow permissions.
- Protect registry credentials.
- Protect deployment credentials.
- Avoid unnecessary secret exposure.
- Validate workflow changes through code review.
- Restrict production deployment authorization.
- Avoid executing untrusted pull request code with privileged credentials.
- Review third-party GitHub Actions.
- Maintain source revision traceability.
- Review container base image vulnerabilities.
- Review application dependency vulnerabilities.

Future security improvements may include:

- Pinning third-party actions to reviewed commit SHAs.
- Automated dependency vulnerability scanning.
- Container image vulnerability scanning.
- Software Bill of Materials generation.
- Image signing.
- Artifact provenance.
- Protected deployment environments.

These improvements shall not be considered implemented until configured and validated.

## 26. Workflow Dependency Management

GitHub Actions dependencies shall be periodically reviewed.

Action version updates shall be validated before adoption.

The initial pipeline produced compatibility warnings related to the runtime used by certain GitHub Actions.

These warnings did not prevent successful pipeline execution.

The action versions shall be reviewed and updated through a controlled maintenance activity.

The application Node.js runtime and the runtime used internally by GitHub Actions shall be treated as separate compatibility concerns.

## 27. Future Pipeline Evolution

The CI/CD architecture may progressively introduce:

- ESLint validation.
- Formatting validation.
- Automated test coverage reporting.
- End-to-end browser testing.
- Architecture dependency validation.
- Dependency vulnerability scanning.
- Container security scanning.
- Software Bill of Materials.
- Image signing.
- Semantic version publication.
- Automated release notes.
- Deployment approvals.
- Automated deployment.
- Automated rollback.
- Performance regression testing.
- Simulation benchmark execution.
- Parallel scenario validation.

New pipeline stages shall be introduced according to validated project requirements.

## 28. Consequences

### 28.1 Positive Consequences

- Automated application validation.
- Consistent build procedures.
- Reduced manual intervention.
- Improved artifact traceability.
- Automated production image distribution.
- Early regression detection.
- Controlled publication eligibility.
- Reproducible deployment references.
- Improved operational diagnostics.
- Foundation for future deployment automation.

### 28.2 Negative Consequences

- Dependency on external GitHub infrastructure.
- Pipeline execution consumes computational resources.
- Workflow definitions require maintenance.
- Third-party action compatibility requires monitoring.
- Separate validation and publication builds introduce additional execution time.
- Registry availability affects new image distribution.

### 28.3 Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Failed application build | Automated validation |
| Undetected regression | Incremental automated testing |
| Container startup failure | External health validation |
| Incorrect source revision | Exact commit checkout |
| Credential exposure | Restricted permissions and secret management |
| Incorrect image deployment | Digest-based deployment references |
| Mutable tag overwrite | Commit and digest traceability |
| Registry unavailability | Retain previously validated images |
| Deployment failure | Controlled rollback |
| Action incompatibility | Periodic dependency review |
| Untrusted workflow changes | Code review and permission restrictions |
| Duplicate build inconsistency | Evaluate validated artifact promotion |

## 29. Acceptance Criteria

| ID | Acceptance Criterion | Initial Status |
|---|---|---|
| AC-001 | CI workflow executes on develop | Validated |
| AC-002 | CI workflow executes on main | Validated |
| AC-003 | Pull request validation executes | Validated |
| AC-004 | Dependency installation succeeds | Validated |
| AC-005 | TypeScript validation succeeds | Validated |
| AC-006 | Automated tests succeed | Validated |
| AC-007 | Nuxt production build succeeds | Validated |
| AC-008 | Docker Compose validation succeeds | Validated |
| AC-009 | Production container builds successfully | Validated |
| AC-010 | Temporary validation container starts | Validated |
| AC-011 | External health validation succeeds | Validated |
| AC-012 | Health validation tolerates startup delays | Validated |
| AC-013 | GHCR authentication succeeds | Validated |
| AC-014 | Main image publication succeeds | Validated |
| AC-015 | Develop image publication succeeds | Validated |
| AC-016 | Published image executes successfully | Validated |
| AC-017 | Registry package visibility is verified | Pending |
| AC-018 | Semantic version publication succeeds | Pending |
| AC-019 | Container vulnerability scanning executes | Pending |
| AC-020 | Remote production deployment succeeds | Pending |
| AC-021 | Remote HTTPS validation succeeds | Pending |
| AC-022 | Automated rollback succeeds | Pending |
| AC-023 | Protected production deployment is configured | Pending |
| AC-024 | GitHub Actions runtime warnings are resolved | Pending |

Acceptance status shall be maintained according to actual implementation and validation evidence.

## 30. Architecture Review Triggers

This decision shall be reviewed if:

- Pipeline execution becomes operationally inefficient.
- Build execution costs become unacceptable.
- GitHub-hosted runner capabilities become insufficient.
- Security requirements require dedicated build infrastructure.
- Enterprise customers require alternative automation platforms.
- Deployment frequency increases significantly.
- Multiple deployment environments become necessary.
- Artifact signing becomes mandatory.
- Distributed simulation requires specialized validation infrastructure.
- Build reproducibility requirements become more restrictive.

Significant changes to the automation platform shall require a new Architecture Decision Record.

## 31. Related Documents

- [Software Architecture](../architecture/02-software-architecture.md)
- [Architecture Principles](../architecture/03-architecture-principles.md)
- [Repository Structure](../architecture/04-repository-structure.md)
- [Technology Stack](../architecture/05-technology-stack.md)
- [Development Standards](../architecture/06-development-standards.md)
- [ADR-001 — Technology Stack](ADR-001-technology-stack.md)
- [ADR-002 — Containerization](ADR-002-containerization.md)
- [ADR-003 — Branching Strategy](ADR-003-branching-strategy.md)
- [Local Development](../deployment/local-development.md)
- [GitHub Container Registry](../deployment/github-container-registry.md)
- [Hostinger Deployment](../deployment/hostinger-deployment.md)

## 32. Decision Summary

RPTS shall adopt GitHub Actions as its continuous integration and continuous delivery platform.

The pipeline shall provide automated source code validation, automated testing, production container validation, controlled image publication and source revision traceability.

The architecture establishes a foundation for future secure production deployment, release automation, operational monitoring and rollback capabilities.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Architecture Decision Record — ADR-004
