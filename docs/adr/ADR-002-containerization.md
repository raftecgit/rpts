# RAFTEC Port Terminal Simulator

## ADR-002 — Containerization

| Attribute | Description |
|---|---|
| Decision ID | ADR-002 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Containerization and Deployment Strategy |
| Status | Accepted |
| Decision Version | 1.0 |
| Application Version | 0.1.0 |
| Category | Infrastructure and DevOps |
| Classification | Proprietary |
| Supersedes | None |
| Superseded By | None |

## 1. Context

The RAFTEC Port Terminal Simulator (RPTS) requires a consistent, portable and reproducible application execution environment.

The platform shall support local development, automated testing, production builds, container image distribution and remote production deployment.

Development and production environments shall remain isolated while maintaining compatibility with the same application source code.

The initial production deployment shall operate on a single Linux Virtual Private Server.

The architecture shall avoid unnecessary infrastructure complexity while preserving the possibility of future distributed deployment.

## 2. Decision Drivers

The following criteria drive the containerization strategy:

- Environment reproducibility.
- Deployment portability.
- Development productivity.
- Infrastructure simplicity.
- Operational maintainability.
- Application isolation.
- Automated build capabilities.
- Security.
- Resource efficiency.
- Version-controlled infrastructure configuration.
- Continuous integration compatibility.
- Container image distribution.
- Deployment traceability.
- Future scalability.
- Infrastructure cost.

## 3. Alternatives Considered

### 3.1 Alternative A — Native Application Deployment

The application would execute directly on the host operating system using Node.js and a process manager.

Advantages:

- Minimal container infrastructure.
- Direct access to host resources.
- Simple execution for small applications.

Disadvantages:

- Greater dependency on host configuration.
- Potential runtime version conflicts.
- Reduced environment isolation.
- Additional dependency management on production servers.
- Increased risk of environment inconsistencies.
- More complex artifact distribution.

### 3.2 Alternative B — Docker Engine and Docker Compose

The application executes inside Docker containers managed through Docker Compose.

Advantages:

- Reproducible application environments.
- Consistent development and production configurations.
- Version-controlled deployment definitions.
- Application isolation.
- Straightforward single-host deployment.
- Integration with container registries.
- Relatively low operational complexity.
- Compatibility with continuous integration.

Disadvantages:

- No native multi-host orchestration.
- Limited automated recovery from host-level failures.
- No native cluster scheduling.
- Additional infrastructure is required for high availability.

### 3.3 Alternative C — Docker Swarm

The application executes within a Docker Swarm cluster.

Advantages:

- Native Docker orchestration.
- Multi-host deployment.
- Service replication.
- Rolling updates.
- Overlay networking.
- Cluster-level service management.

Disadvantages:

- Additional cluster administration.
- Increased networking complexity.
- Additional infrastructure requirements.
- Cluster quorum management.
- Unnecessary complexity for the initial single-host deployment.

### 3.4 Alternative D — Kubernetes

The application executes within a Kubernetes environment.

Advantages:

- Advanced container orchestration.
- Automated scheduling.
- Horizontal scaling capabilities.
- Extensive infrastructure ecosystem.
- Declarative deployment management.
- Advanced service discovery.

Disadvantages:

- Significant operational complexity.
- Additional infrastructure requirements.
- Increased learning and maintenance costs.
- More complex deployment configuration.
- Potentially excessive resource requirements for the initial project phase.

## 4. Qualitative Decision Matrix

| Criterion | Native Deployment | Docker Compose | Docker Swarm | Kubernetes |
|---|---|---|---|---|
| Environment Isolation | Low | High | High | High |
| Reproducibility | Medium | High | High | High |
| Local Development | High | High | Medium | Medium |
| Single-Host Deployment | High | High | Medium | Medium |
| Multi-Host Orchestration | Low | Low | High | High |
| Operational Simplicity | Medium | High | Medium | Low |
| Infrastructure Efficiency | High | High | Medium | Medium |
| CI Integration | Medium | High | High | High |
| Initial Project Alignment | Medium | High | Medium | Low |

The classifications represent qualitative architectural assessments rather than measured infrastructure benchmarks.

## 5. Decision

RPTS shall adopt Docker Engine and Docker Compose as its initial containerization and deployment technologies.

The application shall use a multi-stage Dockerfile supporting development, build and production execution environments.

Production container images shall be published to the GitHub Container Registry.

The initial remote production deployment shall operate on a single Linux VPS using Docker Compose.

Docker Swarm and Kubernetes shall remain potential future alternatives when validated operational requirements justify multi-host orchestration.

## 6. Container Build Architecture

The Dockerfile shall implement three primary stages.

### 6.1 Development Stage

Responsibilities:

- Install application dependencies.
- Prepare the Nuxt development environment.
- Support source code development.
- Support hot module replacement.
- Execute the development server.

Base image:

`node:22-bookworm-slim`

### 6.2 Build Stage

Responsibilities:

- Execute the production application build.
- Generate optimized application artifacts.
- Generate the Nitro server output.
- Prepare artifacts for production execution.

The production build shall generate the `.output` directory.

### 6.3 Production Stage

Responsibilities:

- Execute the compiled application.
- Contain only required production runtime artifacts.
- Minimize unnecessary development dependencies.
- Execute using a non-root user.
- Expose the application runtime port.
- Provide container health validation.

Production entry point:

`node .output/server/index.mjs`

## 7. Multi-Stage Build Architecture

```mermaid
flowchart TD
    BASE[Node.js Base Image]
    DEV[Development Stage]
    BUILD[Build Stage]
    PROD[Production Stage]
    GHCR[GitHub Container Registry]

    BASE --> DEV
    DEV --> BUILD
    BASE --> PROD
    BUILD -->|Production Artifacts| PROD
    PROD --> GHCR
```

Development dependencies shall not be unnecessarily copied into the production image.

Production artifacts shall be generated through controlled and reproducible build procedures.

## 8. Environment Architecture

### 8.1 Local Development Environment

| Attribute | Definition |
|---|---|
| Compose File | compose.dev.yaml |
| Compose Project | rpts-development |
| Container | rpts-dev |
| Image | rpts:development |
| Host Binding | 127.0.0.1 |
| Host Port | 3200 |
| Container Port | 3000 |
| Execution Mode | Development |
| Hot Module Replacement | Enabled |
| Source Code Mount | Enabled |

The development environment shall support source code modification without requiring a complete container image rebuild for every application change.

Development dependencies shall remain isolated within the container environment.

### 8.2 Local Production Environment

| Attribute | Definition |
|---|---|
| Compose File | compose.prod.yaml |
| Compose Project | rpts-production |
| Container | rpts-prod |
| Image | rpts:production |
| Host Binding | 127.0.0.1 |
| Host Port | 3201 |
| Container Port | 3000 |
| Execution Mode | Production |
| Hot Module Replacement | Disabled |
| Source Code Mount | Disabled |

The local production environment shall validate the production build independently of the development environment.

### 8.3 Registry Validation Environment

| Attribute | Definition |
|---|---|
| Container | rpts-ghcr |
| Image | ghcr.io/raftecgit/rpts:latest |
| Host Binding | 127.0.0.1 |
| Host Port | 3202 |
| Container Port | 3000 |
| Purpose | Published image validation |

The registry validation environment is intended for temporary verification of published container images.

### 8.4 Remote Production Environment

| Attribute | Definition |
|---|---|
| Infrastructure | Linux VPS |
| Hosting Provider | Hostinger |
| Container Runtime | Docker Engine |
| Container Management | Docker Compose |
| Reverse Proxy | Traefik |
| External Protocol | HTTPS |
| External Port | 443 |
| Internal Application Port | 3000 |
| Proposed Domain | rpts.raftec.com.br |
| Deployment Status | Planned |

The final remote deployment configuration shall be validated during the VPS implementation phase.

## 9. Network Architecture

Local development and production environments shall use isolated Docker Compose project networks.

The initial network configuration shall use Docker bridge networking.

Network requirements:

- Avoid unnecessary public port exposure.
- Bind local application ports to the loopback interface.
- Maintain separation between development and production environments.
- Use container networking for internal service communication.
- Avoid unnecessary host networking.
- Introduce additional networks only when justified.
- Protect administrative interfaces.

Remote production traffic shall be routed through the configured reverse proxy.

The RPTS application container shall not require direct public exposure of its internal application port.

## 10. Port Allocation

| Environment | Host Port | Container Port | Exposure |
|---|---:|---:|---|
| Local Development | 3200 | 3000 | Loopback |
| Local Production | 3201 | 3000 | Loopback |
| Registry Validation | 3202 | 3000 | Loopback |
| Remote HTTP | 80 | Proxy-dependent | Public, when required |
| Remote HTTPS | 443 | Proxy-dependent | Public |
| Remote Application | Not published directly | 3000 | Internal |

Port allocation shall avoid conflicts with existing host applications and services.

## 11. Container Storage Strategy

The initial RPTS application shall not require persistent operational database storage.

Development volumes may be used for:

- Node.js dependencies.
- Nuxt generated development artifacts.
- Development cache.

The development environment currently uses dedicated volumes for node_modules and Nuxt-generated files.

Production containers shall remain replaceable.

Future persistent storage may include:

- Terminal configurations.
- Scenario definitions.
- Simulation snapshots.
- Simulation results.
- Operational event history.
- User preferences.
- Uploaded graphical assets.

Persistent data shall remain independent of replaceable application containers.

Future persistence requirements shall be documented through appropriate architectural decisions.

## 12. Environment Configuration

Environment-specific configuration shall remain external to the application source code where appropriate.

Example configuration variables:

| Variable | Purpose |
|---|---|
| NODE_ENV | Application execution mode |
| HOST | Application listening interface |
| PORT | Internal application port |
| NUXT_PUBLIC_APP_NAME | Public application name |
| NUXT_PUBLIC_APP_VERSION | Public application version |

The `.env.example` file shall provide a version-controlled configuration template.

Environment files containing confidential values shall not be committed to source control.

Public Nuxt runtime configuration shall not contain confidential information.

## 13. Container Image Distribution

Production images shall be published to:

`ghcr.io/raftecgit/rpts`

The container registry shall serve as the primary distribution mechanism for production application artifacts.

### 13.1 Image Tagging Strategy

| Tag | Purpose |
|---|---|
| latest | Latest successfully published main branch image |
| develop | Latest successfully published develop branch image |
| sha-<commit> | Commit-specific image |
| Semantic version | Future formal release |
| Image digest | Immutable deployment reference |

Commit-specific tags shall identify the source revision associated with an image.

Image digests shall be preferred when strict deployment immutability is required.

### 13.2 Image Architecture

The initial publication workflow shall target:

`linux/amd64`

Additional processor architectures may be supported when required.

The target VPS processor architecture shall be verified before deployment.

### 13.3 Registry Security

Registry access shall follow least privilege principles.

Requirements:

- Use authorized registry credentials.
- Protect registry access tokens.
- Avoid embedding credentials inside container images.
- Restrict image publication permissions.
- Verify container package visibility.
- Maintain traceability between source revisions and published images.

Production deployment credentials should require read access only.

## 14. Continuous Integration

The continuous integration pipeline shall validate application and container behavior before production image publication.

Validation activities:

1. Source code checkout.
2. Dependency installation.
3. TypeScript validation.
4. Automated tests.
5. Production application build.
6. Docker Compose configuration validation.
7. Production container image build.
8. Production container startup.
9. Application health endpoint validation.
10. Temporary container cleanup.

Container images shall be published only after successful validation of an eligible source revision.

## 15. Health Check Strategy

The production container shall provide an application health check.

Health endpoint:

`/api/health`

Expected application status:

`UP`

The health endpoint shall provide basic application availability information.

Container health checks shall include:

- Configurable startup grace period.
- Periodic health validation.
- Request timeout.
- Configurable retry count.

The initial Dockerfile health check configuration is:

| Parameter | Value |
|---|---|
| Interval | 30 seconds |
| Timeout | 5 seconds |
| Start Period | 30 seconds |
| Retries | 3 |

Continuous integration shall additionally validate application availability through an external HTTP request with retries.

A healthy container indicates that the application responds to its health check. It does not guarantee the correctness of every operational capability.

Docker health status alone shall not be interpreted as an automatic container restart mechanism.

## 16. Container Security

Production containers shall follow appropriate security practices.

Requirements:

- Execute using a non-root user.
- Minimize unnecessary runtime dependencies.
- Avoid privileged container execution.
- Avoid unnecessary Linux capabilities.
- Avoid mounting the Docker socket into application containers.
- Avoid unnecessary public network exposure.
- Protect confidential environment configuration.
- Review base image security updates.
- Review application dependency vulnerabilities.
- Validate external inputs.
- Use encrypted transport for remote production access.

Additional hardening measures may include:

- Read-only root filesystem.
- Explicit capability restrictions.
- Resource limits.
- Container vulnerability scanning.
- Software Bill of Materials.
- Image signing.
- Build provenance verification.

These additional measures shall be evaluated and implemented according to validated security requirements.

## 17. Container Resource Management

Container resource consumption shall be monitored during development and production validation.

Relevant metrics include:

- CPU utilization.
- Memory utilization.
- Container image size.
- Container startup duration.
- Network utilization.
- Container process count.
- Health check status.

Resource limits shall be established according to measured application behavior and available infrastructure capacity.

Development resource consumption shall not be interpreted as representative of production resource consumption.

Three-dimensional rendering shall initially execute on the client browser.

The VPS shall not require a dedicated GPU for the initial browser-based rendering architecture.

Future server-side rendering or specialized simulation workloads may introduce additional infrastructure requirements.

## 18. Deployment Architecture

```mermaid
flowchart TD
    DEV[Developer Workstation]
    GIT[GitHub Repository]
    CI[Continuous Integration]
    BUILD[Container Build and Publication]
    REGISTRY[GitHub Container Registry]
    VPS[Hostinger Linux VPS]
    PROXY[Traefik Reverse Proxy]
    APP[RPTS Production Container]
    USER[Web Browser]

    DEV --> GIT
    GIT --> CI
    CI --> BUILD
    BUILD --> REGISTRY
    REGISTRY -->|Pull Image| VPS
    VPS --> APP
    USER -->|HTTPS| PROXY
    PROXY -->|Internal HTTP| APP
```

The remote deployment shall consume published production images rather than rebuilding application source code directly on the VPS.

## 19. Deployment and Rollback Strategy

Remote production deployment shall follow a controlled procedure.

Proposed deployment sequence:

1. Identify the approved production image.
2. Record the currently deployed image reference.
3. Authenticate to the container registry.
4. Pull the approved image.
5. Validate deployment configuration.
6. Replace the application container.
7. Validate container health.
8. Validate HTTPS application accessibility.
9. Record deployment results.

Rollback shall use a previously validated container image.

The deployment process shall preserve any future persistent application data.

Zero-downtime deployment shall not be assumed for the initial single-container production architecture.

## 20. Operational Recovery

The initial container restart policy shall use:

`unless-stopped`

The restart policy shall support recovery from applicable container process failures and Docker daemon restarts.

Host-level infrastructure failures shall require appropriate infrastructure recovery procedures.

Future high-availability requirements may justify:

- Multiple application instances.
- Load balancing.
- Multi-host container orchestration.
- Automated failover.
- External persistent storage.
- Disaster recovery procedures.

## 21. Consequences

### 21.1 Positive Consequences

- Consistent development environments.
- Reproducible production builds.
- Simplified application distribution.
- Application dependency isolation.
- Reduced host configuration requirements.
- Independent development and production containers.
- Controlled production artifact publication.
- Deployment portability.
- Simplified rollback using previous images.
- Reduced initial operational complexity.

### 21.2 Negative Consequences

- Additional container infrastructure must be maintained.
- Container images consume local storage.
- Development dependency volumes require maintenance.
- Container networking introduces additional configuration.
- Single-host deployment does not provide host-level high availability.
- Application availability may be interrupted during container replacement.

### 21.3 Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Host failure | Document recovery and backup procedures |
| Image vulnerabilities | Periodic image rebuilds and security reviews |
| Credential exposure | External secret management |
| Port conflicts | Documented port allocation |
| Container startup failure | Health checks and diagnostic logging |
| Incorrect image deployment | Explicit tags or immutable digests |
| Registry unavailability | Retain previously validated local images |
| Excessive resource consumption | Monitoring and measured resource limits |
| Data loss | External persistence and backup strategy |
| Deployment interruption | Controlled deployment and rollback procedures |

## 22. Acceptance Criteria

| ID | Acceptance Criterion | Initial Status |
|---|---|---|
| AC-001 | Docker Engine is operational | Validated |
| AC-002 | Docker Compose is operational | Validated |
| AC-003 | Development container builds successfully | Validated |
| AC-004 | Development container starts successfully | Validated |
| AC-005 | Production container builds successfully | Validated |
| AC-006 | Production container starts successfully | Validated |
| AC-007 | Development and production environments coexist | Validated |
| AC-008 | Production health check succeeds | Validated |
| AC-009 | GitHub Actions builds the production image | Validated |
| AC-010 | Production image is published to GHCR | Validated |
| AC-011 | Published image can be downloaded and executed | Validated |
| AC-012 | Remote VPS deployment succeeds | Pending |
| AC-013 | Reverse proxy configuration succeeds | Pending |
| AC-014 | HTTPS application access succeeds | Pending |
| AC-015 | Remote rollback procedure is validated | Pending |
| AC-016 | Registry package visibility is verified | Pending |

Acceptance status shall be updated according to implementation and validation evidence.

## 23. Architecture Review Triggers

This decision shall be reviewed if:

- Single-host infrastructure becomes insufficient.
- High availability becomes mandatory.
- Multiple application instances are required across hosts.
- Resource utilization exceeds available infrastructure capacity.
- Deployment downtime becomes unacceptable.
- Enterprise customers require a specific orchestration platform.
- Security requirements cannot be satisfied by the existing architecture.
- Distributed simulation execution requires additional infrastructure.
- Operational complexity justifies a dedicated orchestration platform.

Migration to Docker Swarm or Kubernetes shall require a new Architecture Decision Record.

## 24. Related Documents

- [Software Architecture](../architecture/02-software-architecture.md)
- [Architecture Principles](../architecture/03-architecture-principles.md)
- [Repository Structure](../architecture/04-repository-structure.md)
- [Technology Stack](../architecture/05-technology-stack.md)
- [Development Standards](../architecture/06-development-standards.md)
- [ADR-001 — Technology Stack](ADR-001-technology-stack.md)
- [ADR-004 — CI/CD Pipeline](ADR-004-ci-cd-pipeline.md)
- [Local Development](../deployment/local-development.md)
- [GitHub Container Registry](../deployment/github-container-registry.md)
- [Hostinger Deployment](../deployment/hostinger-deployment.md)

## 25. Decision Summary

RPTS shall adopt Docker Engine and Docker Compose as the initial containerization and deployment foundation.

The application shall use multi-stage container builds, isolated development and production environments, automated validation and centralized container image distribution through the GitHub Container Registry.

The initial deployment architecture shall prioritize simplicity, reproducibility, security and portability while preserving the possibility of future distributed infrastructure.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Architecture Decision Record — ADR-002
