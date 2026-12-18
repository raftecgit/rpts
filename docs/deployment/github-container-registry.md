# RAFTEC Port Terminal Simulator

## GitHub Container Registry Guide

| Attribute | Description |
|---|---|
| Document ID | RPTS-DEP-002 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | GitHub Container Registry Guide |
| Version | 1.0 |
| Application Version | 0.1.0 |
| Category | Deployment and Software Distribution |
| Status | Draft |
| Classification | Proprietary |
| Repository | raftecgit/rpts |
| Container Registry | ghcr.io/raftecgit/rpts |

## 1. Introduction

This document defines the container image publication, distribution, authentication, versioning, inspection and lifecycle management procedures for the RAFTEC Port Terminal Simulator.

The GitHub Container Registry shall serve as the initial centralized repository for RPTS executable container artifacts.

Container-based distribution shall allow authorized environments to execute the application without requiring direct access to the application source code or local compilation procedures.

## 2. Objectives

The container registry architecture shall provide:

- Centralized software artifact distribution.
- Automated container image publication.
- Source code revision traceability.
- Controlled package access.
- Reproducible deployment references.
- Development image distribution.
- Production image distribution.
- Release management.
- Deployment rollback support.
- Infrastructure portability.
- Future enterprise software distribution.

## 3. Registry Configuration

| Attribute | Value |
|---|---|
| Registry Provider | GitHub Container Registry |
| Registry Host | ghcr.io |
| Package Owner | raftecgit |
| Package Name | rpts |
| Image Repository | ghcr.io/raftecgit/rpts |
| Source Repository | raftecgit/rpts |
| Target Architecture | linux/amd64 |
| Image Format | OCI-compatible container image |
| Publication Method | GitHub Actions |
| Intended Package Visibility | Private |
| Package Visibility Verification | Pending |

Package visibility and access permissions shall be explicitly verified before production distribution.

## 4. Registry Architecture

```mermaid
flowchart TD
    DEV[Development Workstation]
    GIT[GitHub Repository]
    CI[Continuous Integration]
    BUILD[Build and Publish]
    REGISTRY[GitHub Container Registry]
    LOCAL[Local Validation]
    VPS[Hostinger VPS]
    CUSTOMER[Future Customer Environments]

    DEV --> GIT
    GIT --> CI
    CI -->|Successful Eligible Push| BUILD
    BUILD --> REGISTRY
    REGISTRY --> LOCAL
    REGISTRY --> VPS
    REGISTRY --> CUSTOMER
```

The registry shall remain independent of the target deployment infrastructure.

## 5. Container Image Lifecycle

The container image lifecycle shall include:

1. Source code implementation.
2. Source code commit.
3. Repository integration.
4. Continuous integration.
5. Production container validation.
6. Production image publication.
7. Image inspection.
8. Deployment approval.
9. Image distribution.
10. Container execution.
11. Operational validation.
12. Image retention or retirement.

Publication shall not automatically imply production deployment.

## 6. Automated Image Publication

The publication workflow is defined in:

`.github/workflows/build.yml`

Workflow name:

`RPTS - Build and Publish`

The workflow shall publish eligible images following successful execution of the Continuous Integration workflow.

Publication eligibility shall require:

- Successful continuous integration.
- An originating push event.
- An eligible source branch.
- A matching source repository.

Eligible source branches:

- main
- develop

Pull request validation alone shall not trigger image publication.

## 7. Publication Workflow Permissions

The publication workflow shall use the GitHub-provided workflow token.

Initial permissions:

```yaml
permissions:
  contents: read
  packages: write
```

The publication workflow shall not require personal developer credentials.

Registry publication credentials shall remain separate from production deployment credentials.

## 8. Container Build Configuration

Production images shall be generated using the production target of the multi-stage Dockerfile.

| Attribute | Configuration |
|---|---|
| Build Context | Repository root |
| Dockerfile | Dockerfile |
| Build Target | production |
| Base Image | node:22-bookworm-slim |
| Application Artifact | Nuxt .output |
| Runtime User | node |
| Internal Port | 3000 |
| Health Endpoint | /api/health |
| Target Platform | linux/amd64 |
| Build Engine | Docker Buildx |

The production image shall not require the application source directory to be mounted during execution.

## 9. Image Tagging Strategy

The initial publication workflow shall generate branch-specific and commit-specific image tags.

| Tag | Responsibility | Status |
|---|---|---|
| latest | Latest successfully published main revision | Implemented |
| develop | Latest successfully published develop revision | Implemented |
| sha-commit | Source commit identification | Implemented |
| 0.1.0 | Formal semantic version | Planned |
| 0.2.0-beta.1 | Pre-release version | Planned |
| sha256 digest | Content-addressed image identification | Available |

Branch-specific tags are mutable references.

Commit-specific tags provide source traceability but may technically be overwritten unless additional controls are implemented.

Image digests shall be preferred for exact deployment identification.

## 10. Main Branch Images

Images generated from the main branch shall receive:

```text
ghcr.io/raftecgit/rpts:latest
ghcr.io/raftecgit/rpts:sha-<full-commit-sha>
```

The latest tag shall represent the most recently published eligible main revision.

It shall not be interpreted as proof that the corresponding image is currently deployed.

Concurrent publication workflows may require additional ordering controls to prevent an older build from overwriting a newer branch tag.

## 11. Develop Branch Images

Images generated from the develop branch shall receive:

```text
ghcr.io/raftecgit/rpts:develop
ghcr.io/raftecgit/rpts:sha-<full-commit-sha>
```

Development images shall support integration testing and controlled demonstrations.

Development images shall not be deployed to production without explicit authorization.

## 12. Commit-Specific Images

Each eligible publication shall include the full source commit SHA.

Example reference:

```text
ghcr.io/raftecgit/rpts:sha-<full-commit-sha>
```

Retrieve the current local commit SHA:

```bash
git rev-parse HEAD
```

Retrieve the corresponding image when that commit has been successfully published:

```bash
COMMIT_SHA=$(git rev-parse HEAD)

docker pull "ghcr.io/raftecgit/rpts:sha-${COMMIT_SHA}"
```

Not every Git commit shall necessarily have a published container image.

Only eligible and successfully validated revisions shall be published by the initial workflow.

## 13. Semantic Versioning

Formal releases shall progressively adopt Semantic Versioning.

Version format:

`MAJOR.MINOR.PATCH`

Examples:

```text
ghcr.io/raftecgit/rpts:0.1.0
ghcr.io/raftecgit/rpts:0.2.0
ghcr.io/raftecgit/rpts:1.0.0
```

Pre-release examples:

```text
ghcr.io/raftecgit/rpts:0.2.0-alpha.1
ghcr.io/raftecgit/rpts:0.2.0-beta.1
ghcr.io/raftecgit/rpts:0.2.0-rc.1
```

Semantic version publication is not implemented in the initial workflow.

A future release workflow shall associate formal version tags with approved source revisions and image digests.

## 14. Image Digest Architecture

Container image digests provide content-addressed artifact identification.

Reference format:

```text
ghcr.io/raftecgit/rpts@sha256:<digest>
```

Unlike mutable tags, a digest identifies specific image or manifest content.

The deployment architecture shall record the exact digest associated with each approved deployment.

Digest-based deployment shall support:

- Reproducible execution.
- Artifact traceability.
- Controlled rollback.
- Deployment auditing.
- Environment consistency.

## 15. Registry Authentication

Authorized users shall authenticate to the registry when accessing private packages.

Verify GitHub CLI authentication:

```bash
gh auth status
```

If the authenticated token lacks package read access, an appropriate scope may be required.

For compatible GitHub CLI authentication configurations:

```bash
gh auth refresh -h github.com -s read:packages
```

Authenticate Docker:

```bash
gh auth token | docker login ghcr.io \
  -u "$(gh api user --jq .login)" \
  --password-stdin
```

The authenticated account must have permission to access the RPTS package.

Authentication tokens shall never be displayed in terminal screenshots, documentation or shared diagnostic logs.

## 16. Personal Access Tokens

Where dedicated registry credentials are required, an appropriately scoped GitHub personal access token may be used.

For GHCR authentication using a personal access token, the supported token type and permissions shall be verified against the applicable GitHub configuration.

The initial dedicated deployment credential strategy shall evaluate personal access tokens with the minimum required package permissions.

| Permission | Responsibility |
|---|---|
| read:packages | Download authorized container images |
| write:packages | Publish authorized container images |
| delete:packages | Delete authorized packages or versions |

Production deployment credentials shall normally require read-only package access.

Write and delete permissions shall not be granted to deployment infrastructure unless explicitly required.

Token expiration, organization policies and account authorization shall be considered.

## 17. Credential Separation

The platform shall distinguish credential responsibilities.

| Credential | Purpose |
|---|---|
| GitHub Actions Token | Automated publication |
| Developer Credential | Authorized development access |
| Deployment Credential | Production image retrieval |
| Administrative Credential | Package administration |
| Customer Credential | Authorized customer distribution — future |

Credentials shall not be shared unnecessarily between environments.

Credential revocation shall be supported through the applicable identity and access management procedures.

## 18. Registry Login Security

Docker authentication shall use standard input for token submission.

Example interactive authentication:

```bash
read -rsp "GHCR token: " GHCR_TOKEN
echo

printf '%s' "$GHCR_TOKEN" | docker login ghcr.io \
  -u "<authorized-github-user>" \
  --password-stdin

unset GHCR_TOKEN
```

Replace the example username with the authorized GitHub account.

Credentials shall not be embedded in shell scripts, Dockerfiles or Compose files.

Docker credential storage shall be reviewed because registry authentication may otherwise be stored in the local Docker configuration.

An appropriate credential helper or protected credential storage mechanism should be used where available.

## 19. Downloading Container Images

Download the production candidate:

```bash
docker pull ghcr.io/raftecgit/rpts:latest
```

Download the development image:

```bash
docker pull ghcr.io/raftecgit/rpts:develop
```

Download an approved commit-specific image:

```bash
docker pull ghcr.io/raftecgit/rpts:sha-<full-commit-sha>
```

Download an approved digest:

```bash
docker pull ghcr.io/raftecgit/rpts@sha256:<digest>
```

Placeholder values shall be replaced with actual published references before execution.

## 20. Local Image Inventory

List downloaded RPTS images:

```bash
docker image ls ghcr.io/raftecgit/rpts
```

Display image digests:

```bash
docker image ls --digests ghcr.io/raftecgit/rpts
```

Display image information:

```bash
docker image inspect ghcr.io/raftecgit/rpts:latest
```

Local image identifiers and registry manifest digests shall not be treated as interchangeable values.

## 21. Image Digest Inspection

Inspect locally recorded repository digests:

```bash
docker image inspect \
  --format='{{json .RepoDigests}}' \
  ghcr.io/raftecgit/rpts:latest
```

Inspect the remote image manifest:

```bash
docker buildx imagetools inspect \
  ghcr.io/raftecgit/rpts:latest
```

The remote manifest may contain an image index and platform-specific manifests.

Deployment records shall identify which digest is being recorded and deployed.

## 22. Image Metadata

Published images shall include relevant Open Container Initiative metadata.

Initial metadata:

| OCI Label | Responsibility |
|---|---|
| org.opencontainers.image.title | Application identification |
| org.opencontainers.image.description | Application description |
| org.opencontainers.image.source | Source repository |
| org.opencontainers.image.revision | Source commit SHA |

Future metadata:

| OCI Label | Responsibility |
|---|---|
| org.opencontainers.image.version | Application version |
| org.opencontainers.image.created | Image creation timestamp |
| org.opencontainers.image.vendor | Organization identification |
| org.opencontainers.image.licenses | Applicable licensing information |

Metadata shall remain consistent with the published artifact.

## 23. Source Revision Verification

Inspect the source revision recorded in the image:

```bash
docker image inspect \
  --format='{{index .Config.Labels "org.opencontainers.image.revision"}}' \
  ghcr.io/raftecgit/rpts:latest
```

Inspect the source repository:

```bash
docker image inspect \
  --format='{{index .Config.Labels "org.opencontainers.image.source"}}' \
  ghcr.io/raftecgit/rpts:latest
```

Inspect all configured labels:

```bash
docker image inspect \
  --format='{{json .Config.Labels}}' \
  ghcr.io/raftecgit/rpts:latest
```

The source revision shall correspond to the approved publication workflow execution.

## 24. Platform Architecture Verification

The initial publication workflow targets:

`linux/amd64`

Verify local host architecture:

```bash
uname -m
```

Inspect image architecture:

```bash
docker image inspect \
  --format='{{.Os}}/{{.Architecture}}' \
  ghcr.io/raftecgit/rpts:latest
```

Expected initial image platform:

`linux/amd64`

Future ARM64 support may require multi-platform image publication and additional validation.

## 25. Local Published Image Validation

Before deploying an image remotely, it may be validated in an isolated local container.

Verify port availability:

```bash
ss -ltn 'sport = :3202'
```

Verify whether the validation container already exists:

```bash
docker ps -a --filter name=rpts-ghcr
```

Create the validation container when its name and port are available:

```bash
docker run -d \
  --name rpts-ghcr \
  -p 127.0.0.1:3202:3000 \
  ghcr.io/raftecgit/rpts:latest
```

The validation container shall remain isolated from unrelated applications.

## 26. Published Image Health Validation

Inspect container status:

```bash
docker ps --filter name=rpts-ghcr
```

Validate application availability:

```bash
curl --fail --show-error \
  http://127.0.0.1:3202/api/health
```

Inspect Docker health status:

```bash
docker inspect \
  --format='{{.State.Health.Status}}' \
  rpts-ghcr
```

Expected status after initialization:

`healthy`

Inspect application logs:

```bash
docker logs --tail=100 rpts-ghcr
```

Application initialization delays shall be considered before reporting a validation failure.

## 27. Published Image Resource Monitoring

Inspect resource consumption:

```bash
docker stats --no-stream rpts-ghcr
```

Relevant metrics:

- CPU utilization.
- Memory utilization.
- Network input and output.
- Storage input and output.
- Process count.

Resource measurements shall identify the tested image revision and execution environment.

## 28. Validation Container Cleanup

When the temporary validation container is no longer required:

```bash
docker stop rpts-ghcr

docker rm rpts-ghcr
```

Removing a validation container shall not automatically remove its downloaded image.

Unrelated containers shall not be modified.

## 29. Package Visibility

The intended RPTS package visibility is private.

Package visibility shall be verified through GitHub package settings.

The following attributes shall be reviewed:

- Package ownership.
- Package visibility.
- Linked source repository.
- Repository permission inheritance.
- Authorized users.
- Authorized repositories.
- GitHub Actions access.
- Administrative permissions.

Private package visibility shall not replace application-level authentication or authorization.

A private container image may still be inspected by an authorized recipient.

## 30. Package Administration

Package administration shall be restricted to authorized personnel.

Administrative responsibilities:

- Manage package access.
- Review package visibility.
- Review published versions.
- Review image metadata.
- Manage package lifecycle.
- Investigate publication failures.
- Review storage consumption.
- Maintain approved release references.
- Authorize image deletion.

Package administration procedures shall preserve required deployment and rollback artifacts.

## 31. Image Retention Policy

The registry shall adopt a controlled retention policy as the number of published images increases.

Proposed initial policy:

| Image Category | Proposed Retention |
|---|---|
| Active Production Image | While deployed |
| Previous Production Images | At least 5 approved versions |
| Formal Release Images | According to product support policy |
| Development Images | Latest 20 eligible revisions |
| Non-release Commit Images | 90 days, subject to review |
| Incident Investigation Images | Until investigation closure |
| Untagged Images | Review after 30 days |

The policy represents an initial proposal.

Automated registry cleanup shall not be enabled until retention requirements and deployment dependencies have been validated.

Images referenced by active deployments, supported releases or rollback procedures shall be excluded from routine deletion.

## 32. Image Deletion Governance

Before deleting a registry image version, administrators shall verify:

- Whether the image is currently deployed.
- Whether the image is required for rollback.
- Whether the image represents a supported release.
- Whether the image is required for incident investigation.
- Whether other tags reference the same image.
- Whether customer environments depend on the image.
- Whether retention requirements have been satisfied.

Registry deletion shall be treated as a controlled administrative operation.

Local Docker image removal shall not be confused with remote registry image deletion.

## 33. Local Image Cleanup

Inspect local image inventory:

```bash
docker image ls --digests ghcr.io/raftecgit/rpts
```

Inspect Docker storage utilization:

```bash
docker system df
```

Remove a specific local image reference when no longer required:

```bash
docker image rm ghcr.io/raftecgit/rpts:develop
```

Before removing an image, verify that it is not required by active containers or local rollback procedures.

Global Docker cleanup operations shall not be used as routine RPTS maintenance on shared Docker hosts.

## 34. Production Distribution Architecture

Production environments shall consume approved container images.

The target server shall not require:

- Application source code.
- Nuxt development dependencies.
- TypeScript compilation.
- Local application build procedures.
- GitHub repository cloning.
- Three.js graphical rendering infrastructure.

The production image shall contain the required application runtime artifacts.

Three-dimensional rendering shall normally execute in the client browser.

The production server shall provide application delivery and applicable backend services.

## 35. Hostinger Deployment Integration

The initial remote deployment environment shall use a Hostinger VPS.

Proposed architecture:

```mermaid
flowchart LR
    GHCR[GitHub Container Registry]
    VPS[Hostinger VPS]
    DOCKER[Docker Engine]
    APP[RPTS Container]
    PROXY[Traefik Reverse Proxy]
    CLIENT[Client Browser]

    GHCR -->|Approved Image Pull| VPS
    VPS --> DOCKER
    DOCKER --> APP
    CLIENT -->|HTTPS| PROXY
    PROXY -->|Internal HTTP| APP
```

The production deployment shall use an approved image reference.

The application container shall not require direct public exposure of port 3000.

Detailed infrastructure configuration shall be defined in the Hostinger Deployment Guide.

## 36. Proposed Production Compose Integration

The remote production environment shall reference a published image rather than build the application locally.

Illustrative Compose configuration:

```yaml
name: rpts-remote-production

services:
  rpts:
    image: ${RPTS_IMAGE:?Set an approved image reference}
    container_name: rpts-production
    restart: unless-stopped

    environment:
      NODE_ENV: production
      HOST: 0.0.0.0
      PORT: 3000

    expose:
      - "3000"

    networks:
      - rpts-net

networks:
  rpts-net:
    driver: bridge
```

Example environment configuration:

```dotenv
RPTS_IMAGE=ghcr.io/raftecgit/rpts@sha256:<approved-digest>
```

This configuration is illustrative and has not been deployed.

Reverse proxy integration, network configuration and HTTPS settings shall be defined in the remote deployment procedure.

## 37. Deployment Records

Each approved production deployment shall maintain a deployment record.

Recommended attributes:

| Attribute | Responsibility |
|---|---|
| Deployment ID | Unique deployment identification |
| Environment | Target environment |
| Application Version | Formal application version |
| Git Commit SHA | Source revision |
| Image Repository | Container registry reference |
| Image Tag | Associated release or branch tag |
| Image Digest | Exact deployed artifact |
| Deployment Timestamp | Execution date and time |
| Previous Image Digest | Rollback reference |
| Deployment Operator | Authorized responsible identity |
| Health Validation | Application availability result |
| Deployment Status | Final execution outcome |

Deployment records may initially be maintained through controlled operational documentation.

Future deployment automation shall generate these records automatically.

## 38. Rollback Architecture

Rollback shall restore a previously approved container image.

The rollback procedure shall identify:

- Currently deployed image.
- Previous approved image.
- Previous image digest.
- Deployment configuration.
- Persistent data requirements.
- Application compatibility requirements.

Conceptual rollback flow:

```mermaid
flowchart TD
    DEPLOY[Deploy Approved Image]
    HEALTH{Health Validation}
    SUCCESS[Record Successful Deployment]
    PREVIOUS[Select Previous Approved Digest]
    RESTORE[Restore Previous Container]
    VALIDATE{Rollback Validation}
    RECOVERED[Record Successful Rollback]
    INCIDENT[Escalate Operational Incident]

    DEPLOY --> HEALTH
    HEALTH -->|Success| SUCCESS
    HEALTH -->|Failure| PREVIOUS
    PREVIOUS --> RESTORE
    RESTORE --> VALIDATE
    VALIDATE -->|Success| RECOVERED
    VALIDATE -->|Failure| INCIDENT
```

Rollback shall not depend exclusively on mutable latest tags.

## 39. Build Once, Deploy Many

The future software distribution architecture should evaluate a Build Once, Deploy Many strategy.

Under this strategy:

1. A production artifact is built.
2. The exact artifact is validated.
3. The validated artifact is published.
4. The artifact digest is recorded.
5. The same artifact is promoted between authorized environments.

The current CI and publication workflows perform separate production builds.

Therefore, exact artifact promotion has not yet been implemented.

Future improvements shall evaluate promotion of the same validated image digest without rebuilding.

## 40. Registry Availability

Registry availability shall be considered during deployment planning.

Operational requirements:

- Preserve currently deployed images.
- Preserve approved rollback images.
- Avoid unnecessary container replacement.
- Verify image availability before deployment.
- Maintain documented recovery procedures.
- Avoid dependence on mutable tags for recovery.

A registry outage shall not normally interrupt an already running application container.

However, it may prevent image downloads, new deployments or recovery operations requiring unavailable artifacts.

## 41. Software Supply Chain Security

The container distribution architecture shall progressively introduce software supply chain controls.

Potential controls:

- Dependency vulnerability scanning.
- Container vulnerability scanning.
- Software Bill of Materials.
- Image signing.
- Artifact provenance.
- Build attestation.
- Approved base image policies.
- Dependency license review.
- Deployment artifact verification.

Candidate technologies:

| Technology | Potential Responsibility |
|---|---|
| Trivy | Container vulnerability scanning |
| Grype | Vulnerability scanning |
| Syft | Software Bill of Materials |
| Cosign | Container image signing |
| GitHub Artifact Attestations | Artifact provenance |

These technologies represent candidates rather than implemented dependencies.

Selection shall depend on project security requirements and operational compatibility.

## 42. Enterprise Distribution Evolution

Future RPTS enterprise distribution may support:

- Customer on-premises environments.
- Private cloud environments.
- Public cloud environments.
- Dedicated customer environments.
- Offline deployment packages.
- Customer-specific configurations.
- Controlled release channels.
- Enterprise support releases.

The registry architecture shall remain independent of individual customer infrastructure.

Customer distribution shall require explicit authorization, licensing and credential management policies.

## 43. Proposed Release Channels

Future release channels may include:

| Channel | Responsibility |
|---|---|
| Development | Internal integration builds |
| Alpha | Early controlled functionality |
| Beta | Expanded evaluation |
| Release Candidate | Pre-production validation |
| Stable | Approved production releases |
| LTS | Long-term support releases |
| Customer-Specific | Authorized dedicated distributions |

Only the main and develop publication channels are currently implemented.

Additional release channels shall be introduced according to product maturity.

## 44. Registry Monitoring

Registry operations shall be periodically reviewed.

Potential monitoring indicators:

- Published image count.
- Publication success rate.
- Publication failure rate.
- Image build duration.
- Image size.
- Storage consumption.
- Package access configuration.
- Credential expiration.
- Vulnerability status.
- Release availability.
- Deployment artifact availability.

Monitoring automation may be introduced in future infrastructure development activities.

## 45. Troubleshooting Guide

### 45.1 Authentication Failure

Verify GitHub authentication:

```bash
gh auth status
```

Verify:

- Account authorization.
- Token validity.
- Required package permissions.
- Package visibility.
- Organization restrictions.

Authentication credentials shall not be included in diagnostic reports.

### 45.2 Image Not Found

Verify:

- Image repository name.
- Requested tag.
- Source commit publication eligibility.
- Publication workflow status.
- Package access permissions.

Inspect the remote manifest:

```bash
docker buildx imagetools inspect \
  ghcr.io/raftecgit/rpts:latest
```

### 45.3 Publication Failure

Inspect recent publication workflows:

```bash
gh run list --workflow build.yml --limit 5
```

Inspect failed workflow logs:

```bash
gh run view <run-id> --log-failed
```

Verify registry permissions and build configuration.

### 45.4 Architecture Mismatch

Verify host architecture:

```bash
uname -m
```

Inspect remote image platforms:

```bash
docker buildx imagetools inspect \
  ghcr.io/raftecgit/rpts:latest
```

The deployment environment shall support the published image architecture.

### 45.5 Unexpected Application Version

Inspect the running container image:

```bash
docker inspect \
  --format='{{.Config.Image}}' \
  rpts-ghcr
```

Inspect its actual local image identifier:

```bash
docker inspect \
  --format='{{.Image}}' \
  rpts-ghcr
```

Inspect source revision metadata and application health information.

A mutable tag may have changed since the container was created.

### 45.6 Container Health Failure

Inspect container logs:

```bash
docker logs --tail=200 rpts-ghcr
```

Inspect health information:

```bash
docker inspect \
  --format='{{json .State.Health}}' \
  rpts-ghcr
```

Validate the configured application port and initialization status.

### 45.7 Insufficient Storage

Inspect host storage:

```bash
df -h
```

Inspect Docker storage:

```bash
docker system df
```

Review unused RPTS artifacts before performing controlled cleanup.

## 46. Security Requirements

The container distribution architecture shall follow the following requirements:

- Use authorized registry identities.
- Apply least privilege permissions.
- Protect authentication tokens.
- Avoid embedding credentials in images.
- Review package visibility.
- Restrict image deletion.
- Maintain source revision traceability.
- Validate deployment artifact references.
- Protect approved rollback images.
- Review third-party dependencies.
- Maintain appropriate credential expiration policies.
- Document security incidents.
- Review customer distribution authorization.

Production images shall not contain development secrets or confidential configuration files.

## 47. Registry Logout

When registry authentication is no longer required:

```bash
docker logout ghcr.io
```

Logout shall remove the applicable local Docker registry authentication configuration.

It shall not revoke the underlying GitHub token.

Credential revocation shall be performed through the appropriate GitHub account or administrative controls.

## 48. Acceptance Checklist

| ID | Validation | Initial Status |
|---|---|---|
| AC-001 | GitHub Container Registry selected | Validated |
| AC-002 | RPTS package publication operational | Validated |
| AC-003 | GitHub Actions registry authentication operational | Validated |
| AC-004 | Main image publication operational | Validated |
| AC-005 | Develop image publication operational | Validated |
| AC-006 | Commit-specific image tagging configured | Validated |
| AC-007 | Published image download operational | Validated |
| AC-008 | Published image execution operational | Validated |
| AC-009 | Published image health validation operational | Validated |
| AC-010 | OCI source metadata configured | Validated |
| AC-011 | OCI revision metadata configured | Validated |
| AC-012 | Package visibility verified | Pending |
| AC-013 | Package access policy reviewed | Pending |
| AC-014 | Digest-based deployment validated | Pending |
| AC-015 | Dedicated deployment credential configured | Pending |
| AC-016 | Semantic version publication operational | Pending |
| AC-017 | Image retention policy approved | Pending |
| AC-018 | Automated registry cleanup operational | Pending |
| AC-019 | Container vulnerability scanning operational | Pending |
| AC-020 | Software Bill of Materials generated | Pending |
| AC-021 | Image signing operational | Pending |
| AC-022 | Hostinger image distribution validated | Pending |
| AC-023 | Production rollback validated | Pending |
| AC-024 | Build Once, Deploy Many implemented | Pending |

Acceptance status shall be updated according to actual implementation and validation evidence.

## 49. Related Documents

- [Project Overview](../architecture/01-project-overview.md)
- [Software Architecture](../architecture/02-software-architecture.md)
- [Technology Stack](../architecture/05-technology-stack.md)
- [Development Standards](../architecture/06-development-standards.md)
- [ADR-002 — Containerization](../adr/ADR-002-containerization.md)
- [ADR-003 — Branching Strategy](../adr/ADR-003-branching-strategy.md)
- [ADR-004 — CI/CD Pipeline](../adr/ADR-004-ci-cd-pipeline.md)
- [Local Development Guide](local-development.md)
- [Hostinger Deployment Guide](hostinger-deployment.md)

## 50. Conclusion

The GitHub Container Registry provides the initial centralized software distribution architecture for the RAFTEC Port Terminal Simulator.

The registry shall support automated publication, controlled image access, source revision traceability, reproducible deployment references and future enterprise distribution.

Container image management shall evolve according to product maturity, security requirements, deployment infrastructure and customer distribution requirements.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

GitHub Container Registry Guide — RPTS-DEP-002
