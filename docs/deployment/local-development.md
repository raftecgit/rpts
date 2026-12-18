# RAFTEC Port Terminal Simulator

## Local Development Guide

| Attribute | Description |
|---|---|
| Document ID | RPTS-DEP-001 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Local Development Guide |
| Version | 1.0 |
| Application Version | 0.1.0 |
| Category | Deployment and Operations |
| Status | Draft |
| Classification | Proprietary |
| Repository | raftecgit/rpts |

## 1. Introduction

This document describes the procedures required to prepare, configure, execute, validate and maintain a local development environment for the RAFTEC Port Terminal Simulator.

The development environment shall support application development, three-dimensional rendering development, simulation engine development, automated testing, container validation and integration with the GitHub repository.

Docker Compose is the preferred local application execution environment.

Native Node.js execution remains available for development and diagnostic purposes.

## 2. Objectives

The local development environment shall provide:

- Reproducible development configuration.
- Source code version control.
- Isolated application execution.
- Hot module replacement.
- Automated testing.
- Production build validation.
- Container image validation.
- Development and production environment coexistence.
- Integration with GitHub Actions.
- Integration with GitHub Container Registry.
- Future simulation and rendering development capabilities.

## 3. Development Workstation Requirements

### 3.1 Proposed Hardware Baseline

| Component | Minimum Suggested | Recommended |
|---|---|---|
| Processor | 4 CPU cores | 8 or more CPU cores |
| Memory | 8 GB | 16–32 GB |
| Storage | 20 GB available | 100 GB available |
| Graphics | WebGL 2 compatible | Dedicated GPU for complex scenarios |
| Display | 1920 × 1080 | 2560 × 1440 or higher |
| Network | Internet access | Broadband connection |

These specifications represent preliminary development recommendations rather than validated minimum requirements.

Actual requirements shall be refined through rendering and simulation benchmarks.

### 3.2 Software Requirements

| Software | Baseline |
|---|---|
| Operating System | Linux |
| Node.js | 22.x |
| npm | 10.x baseline |
| Git | Compatible current version |
| GitHub CLI | Compatible current version |
| Docker Engine | 29.x baseline |
| Docker Compose | Compose plugin |
| Code Editor | Visual Studio Code or equivalent |
| Browser | Modern WebGL 2 compatible browser |

Exact application dependency versions shall be maintained through package.json and package-lock.json.

## 4. Development Environment Verification

Before preparing the application environment, verify the installed software.

```bash
uname -a

cat /etc/os-release

node --version

npm --version

git --version

gh --version

docker --version

docker compose version
```

Verify Docker availability:

```bash
docker info

docker ps
```

The developer shall have authorized access to the Docker Engine.

Docker group membership shall be treated as privileged host access.

## 5. Host Resource Verification

Verify available memory:

```bash
free -h
```

Verify available storage:

```bash
df -h
```

Verify processor configuration:

```bash
lscpu
```

Verify existing network listeners:

```bash
ss -ltn
```

Verify existing Docker containers:

```bash
docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"
```

Existing applications and containers shall not be stopped or modified without authorization.

## 6. GitHub Authentication

The developer shall have authorized access to the RPTS repository.

Verify authentication:

```bash
gh auth status
```

If authentication is required:

```bash
gh auth login
```

Complete the approved authentication procedure.

Authentication credentials shall not be stored in application source code.

## 7. Git Configuration

Verify Git identity:

```bash
git config --global user.name

git config --global user.email
```

Configure the authorized developer identity when necessary:

```bash
git config --global user.name "Developer Name"

git config --global user.email "developer@example.com"
```

The example values shall be replaced with the developer's authorized identity.

Verify the configuration:

```bash
git config --list
```

Confidential configuration values shall not be included in shared diagnostic logs.

## 8. Repository Initialization

Clone the RPTS repository:

```bash
cd ~

gh repo clone raftecgit/rpts

cd ~/rpts
```

If the repository already exists locally, do not clone it again.

Verify repository configuration:

```bash
git remote -v

git branch -a

git status
```

## 9. Development Branch Preparation

Retrieve the latest repository references:

```bash
git fetch --prune origin
```

Select the development branch:

```bash
git switch develop
```

Synchronize the local development branch:

```bash
git pull --ff-only origin develop
```

Verify the current branch:

```bash
git branch --show-current
```

Expected branch:

`develop`

New development activities should normally use a dedicated feature, fix or documentation branch.

## 10. Project Directory Structure

The development workspace shall maintain the established repository structure.

```text
~/rpts/
├── app/
├── config/
├── docker/
├── docs/
├── engine/
├── integrations/
├── models/
├── public/
├── scripts/
├── server/
├── tests/
├── .github/
├── .dockerignore
├── .env.example
├── .gitignore
├── compose.dev.yaml
├── compose.prod.yaml
├── Dockerfile
├── nuxt.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

Additional directories shall be introduced according to approved architectural requirements.

## 11. Environment Configuration

The repository shall provide an environment configuration template.

Template file:

`.env.example`

Create a local environment file if one does not already exist:

```bash
cd ~/rpts

if [ ! -f .env ]; then
    cp .env.example .env
fi
```

Initial environment configuration:

```dotenv
NUXT_PUBLIC_APP_NAME="RAFTEC Port Terminal Simulator"
NUXT_PUBLIC_APP_VERSION=0.1.0

HOST=0.0.0.0
PORT=3000
```

The local environment file shall not be committed to source control.

The current Docker Compose configurations define their container environment explicitly.

Additional variables in the local environment file shall only affect containers when referenced or explicitly passed through the Compose configuration.

Public Nuxt runtime configuration shall not contain confidential values.

## 12. Application Dependency Installation

Install local application dependencies when native development, editor integration or host-based validation is required.

```bash
cd ~/rpts

npm ci
```

The npm ci command shall install dependencies according to the package lock file.

Verify installed dependencies:

```bash
npm list --depth=0
```

Dependency installation shall not unnecessarily modify package-lock.json.

Host dependencies and container dependencies shall remain independently managed.

## 13. Application Preparation

Prepare Nuxt-generated application files when required:

```bash
npm run postinstall
```

Generated directories may include:

- .nuxt
- .output
- node_modules

Generated directories shall not be committed to source control.

## 14. Local Execution Modes

RPTS shall support the following local execution modes.

| Mode | Purpose |
|---|---|
| Native Development | Direct Node.js development |
| Docker Development | Preferred isolated development |
| Native Production Preview | Local production build inspection |
| Docker Production | Production container validation |
| GHCR Validation | Published container image verification |

The developer shall select the execution mode appropriate to the development activity.

## 15. Native Development Mode

Native development may be used for diagnostics or direct application development.

```bash
cd ~/rpts

npm run dev -- --host 127.0.0.1 --port 3000
```

Application address:

`http://localhost:3000`

If port 3000 is already occupied, select an available alternative port.

Example:

```bash
npm run dev -- --host 127.0.0.1 --port 3210
```

Do not stop unrelated applications to release a development port.

Stop the development server using Ctrl+C.

## 16. Docker Development Environment

The preferred development environment shall use:

`compose.dev.yaml`

### 16.1 Configuration

| Attribute | Value |
|---|---|
| Compose Project | rpts-development |
| Container | rpts-dev |
| Image | rpts:development |
| Dockerfile Target | development |
| Host Address | 127.0.0.1 |
| Host Port | 3200 |
| Container Port | 3000 |
| Source Code Mount | Enabled |
| Hot Module Replacement | Enabled |

### 16.2 Validate Configuration

```bash
docker compose -f compose.dev.yaml config --quiet
```

Successful execution without errors indicates that the Compose configuration passed syntax and configuration validation.

### 16.3 Build Development Image

```bash
docker compose -f compose.dev.yaml build
```

### 16.4 Start Development Environment

```bash
docker compose -f compose.dev.yaml up -d
```

Alternatively, build and start:

```bash
docker compose -f compose.dev.yaml up -d --build
```

### 16.5 Verify Container Status

```bash
docker compose -f compose.dev.yaml ps
```

### 16.6 Inspect Development Logs

```bash
docker compose -f compose.dev.yaml logs -f --tail=100
```

Ctrl+C shall stop log following without stopping the application container.

### 16.7 Access Development Application

Application address:

`http://localhost:3200`

Health endpoint:

`http://localhost:3200/api/health`

Validate application availability:

```bash
curl --fail --show-error \
  http://127.0.0.1:3200/api/health
```

## 17. Development Volume Architecture

The development environment shall use source code mounting and dedicated Docker volumes.

| Mount | Purpose |
|---|---|
| Project directory to /app | Application source code |
| rpts_node_modules | Container Node.js dependencies |
| rpts_nuxt | Container Nuxt-generated files |

Docker Compose may prefix actual volume names with the Compose project name.

Verify existing volumes:

```bash
docker volume ls
```

Container-specific dependency volumes shall prevent unnecessary sharing of host-installed Node.js dependencies.

## 18. Hot Module Replacement

The development environment shall support automatic application updates following supported source code modifications.

Typical workflow:

1. Start the development container.
2. Open the project in the code editor.
3. Open the application in the browser.
4. Modify an application component.
5. Save the source file.
6. Verify the application update.
7. Inspect development logs when required.

Dependency changes and certain configuration changes may require a container restart or image rebuild.

## 19. Development Container Access

Access the development container shell:

```bash
docker compose -f compose.dev.yaml exec rpts sh
```

Verify the container environment:

```bash
pwd

node --version

npm --version

ls -la
```

Exit the container shell:

```bash
exit
```

Source code changes should normally be performed through the host development workspace.

## 20. Automated Testing

The application shall use Vitest as its initial automated testing framework.

Execute all configured tests:

```bash
npm run test
```

Execute unit tests:

```bash
npm run test:unit
```

Execute tests in watch mode:

```bash
npm run test:watch
```

Tests may also be executed inside the development container:

```bash
docker compose -f compose.dev.yaml exec rpts npm run test
```

The initial foundation tests do not represent complete simulation or rendering validation.

Additional tests shall be introduced as application functionality evolves.

## 21. TypeScript Validation

Execute TypeScript validation:

```bash
npm run typecheck
```

Alternatively:

```bash
docker compose -f compose.dev.yaml exec rpts npm run typecheck
```

TypeScript errors shall be resolved before integrating development changes.

## 22. Production Application Build

Generate the production application:

```bash
npm run build
```

Expected production output:

`.output/`

Verify generated artifacts:

```bash
ls -la .output

ls -la .output/server
```

The production output shall include the Nitro server entry point:

`.output/server/index.mjs`

## 23. Native Production Preview

A production build may be inspected without Docker.

```bash
HOST=127.0.0.1 PORT=3211 npm run preview
```

Alternatively, execute the generated server directly:

```bash
HOST=127.0.0.1 PORT=3211 \
  node .output/server/index.mjs
```

Use an available port.

Native production preview shall not replace production container validation.

## 24. Docker Production Environment

The local production environment shall use:

`compose.prod.yaml`

### 24.1 Configuration

| Attribute | Value |
|---|---|
| Compose Project | rpts-production |
| Container | rpts-prod |
| Image | rpts:production |
| Dockerfile Target | production |
| Host Address | 127.0.0.1 |
| Host Port | 3201 |
| Container Port | 3000 |
| Source Code Mount | Disabled |
| Runtime User | node |
| Health Check | Enabled |

### 24.2 Validate Configuration

```bash
docker compose -f compose.prod.yaml config --quiet
```

### 24.3 Build Production Image

```bash
docker compose -f compose.prod.yaml build
```

### 24.4 Start Production Environment

```bash
docker compose -f compose.prod.yaml up -d
```

Alternatively:

```bash
docker compose -f compose.prod.yaml up -d --build
```

### 24.5 Verify Production Container

```bash
docker compose -f compose.prod.yaml ps
```

### 24.6 Inspect Production Logs

```bash
docker compose -f compose.prod.yaml logs --tail=100
```

### 24.7 Access Production Application

Application address:

`http://localhost:3201`

Health endpoint:

`http://localhost:3201/api/health`

Validate application availability:

```bash
curl --fail --show-error \
  http://127.0.0.1:3201/api/health
```

Allow sufficient initialization time before evaluating application availability.

## 25. Production Health Check

Inspect the Docker health status:

```bash
docker inspect \
  --format='{{.State.Health.Status}}' \
  rpts-prod
```

Expected status after successful initialization:

`healthy`

Inspect detailed health information:

```bash
docker inspect \
  --format='{{json .State.Health}}' \
  rpts-prod
```

A healthy status indicates successful execution of the configured application health check.

It does not guarantee the correctness of every simulation capability.

## 26. Application Health Endpoint

The initial application health endpoint is:

`/api/health`

Illustrative response:

```json
{
  "application": "RPTS",
  "company": "RAFTEC Tecnologia",
  "version": "0.1.0",
  "status": "UP",
  "timestamp": "2026-01-01T00:00:00.000Z"
}
```

The timestamp above is illustrative.

The actual response shall contain the timestamp generated by the running application.

## 27. Development and Production Coexistence

The development and production containers may execute simultaneously.

```bash
docker compose -f compose.dev.yaml up -d

docker compose -f compose.prod.yaml up -d
```

Verify both environments:

```bash
docker ps \
  --filter name=rpts \
  --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"
```

The environments shall maintain separate host ports and project networks.

Source code modifications shall affect the development environment through the configured source mount.

The production environment shall require a new production build to incorporate source code changes.

## 28. Published Container Image Validation

Published images may be downloaded from the GitHub Container Registry.

Verify GitHub authentication:

```bash
gh auth status
```

Authenticate Docker to the registry when required:

```bash
gh auth token | docker login ghcr.io \
  -u "$(gh api user --jq .login)" \
  --password-stdin
```

The authenticated identity and token must have the required package access.

Pull the main branch image:

```bash
docker pull ghcr.io/raftecgit/rpts:latest
```

Pull the development branch image:

```bash
docker pull ghcr.io/raftecgit/rpts:develop
```

Verify downloaded images:

```bash
docker image ls ghcr.io/raftecgit/rpts
```

Check whether the temporary validation port is available:

```bash
ss -ltn 'sport = :3202'
```

Start a temporary validation container if its name and port are available:

```bash
docker run -d \
  --name rpts-ghcr \
  -p 127.0.0.1:3202:3000 \
  ghcr.io/raftecgit/rpts:latest
```

Validate the application:

```bash
curl --fail --show-error \
  http://127.0.0.1:3202/api/health
```

Remove the temporary validation container when it is no longer required:

```bash
docker stop rpts-ghcr

docker rm rpts-ghcr
```

Detailed registry procedures shall be maintained in the GitHub Container Registry deployment guide.

## 29. Container Resource Monitoring

Inspect RPTS container resource consumption:

```bash
docker stats --no-stream rpts-dev rpts-prod
```

Execute this command when both containers are running.

Relevant metrics:

- CPU utilization.
- Memory utilization.
- Network input and output.
- Storage input and output.
- Process count.

Inspect RPTS images:

```bash
docker image ls | grep rpts
```

Inspect Docker storage utilization:

```bash
docker system df
```

Development and production resource measurements shall be evaluated separately.

## 30. Network Management

Inspect available Docker networks:

```bash
docker network ls
```

Inspect the development network:

```bash
docker network inspect rpts-development_rpts-net
```

Inspect the production network:

```bash
docker network inspect rpts-production_rpts-net
```

These network names correspond to the initial Compose project configuration.

Verify actual network names if the Compose project configuration has changed.

Local application ports shall remain bound to the loopback interface unless authorized remote development access is required.

## 31. Environment Restart Procedures

Restart development:

```bash
docker compose -f compose.dev.yaml restart
```

Restart production:

```bash
docker compose -f compose.prod.yaml restart
```

Restarting a production container does not rebuild its application artifacts.

Rebuild production after source code changes:

```bash
docker compose -f compose.prod.yaml up -d --build
```

## 32. Environment Shutdown

Stop the development environment:

```bash
docker compose -f compose.dev.yaml stop
```

Stop the production environment:

```bash
docker compose -f compose.prod.yaml stop
```

Stopped containers may be restarted using the corresponding Compose start command.

Remove development containers and project networks:

```bash
docker compose -f compose.dev.yaml down
```

Remove production containers and project networks:

```bash
docker compose -f compose.prod.yaml down
```

Named development volumes shall normally be preserved.

## 33. Development Dependency Recovery

If the development dependency volume becomes inconsistent, first attempt dependency installation inside the development container.

```bash
docker compose -f compose.dev.yaml exec rpts npm ci
```

Restart the development environment if necessary.

If dependency problems persist, a controlled recreation of the development environment may be required.

Before removing volumes:

- Identify the affected volumes.
- Verify their contents and purpose.
- Confirm that no required persistent data is stored.
- Obtain authorization when required.

Global Docker cleanup commands shall not be used as routine project recovery procedures.

Other applications may share the same Docker Engine.

## 34. Dependency Updates

Application dependencies shall be updated through controlled development activities.

Inspect outdated dependencies:

```bash
npm outdated
```

Review application dependency security information:

```bash
npm audit
```

Dependency updates shall be evaluated for:

- Application compatibility.
- TypeScript compatibility.
- Rendering compatibility.
- Simulation engine compatibility.
- Security impact.
- Build compatibility.
- Licensing impact.

Automatic forced dependency upgrades shall not be performed without reviewing their consequences.

Changes to package.json and package-lock.json shall be committed together when applicable.

## 35. Daily Development Workflow

The recommended daily development workflow is:

1. Verify repository status.
2. Synchronize the appropriate branch.
3. Start the development container.
4. Open the development workspace.
5. Implement the assigned activity.
6. Validate application behavior.
7. Execute automated tests.
8. Execute TypeScript validation.
9. Review source code changes.
10. Commit and publish the changes.
11. Monitor applicable continuous integration results.

Example environment startup:

```bash
cd ~/rpts

git status

docker compose -f compose.dev.yaml up -d

docker compose -f compose.dev.yaml ps
```

## 36. Development Branch Workflow

Create a focused feature branch:

```bash
git switch develop

git pull --ff-only origin develop

git switch -c feature/example-feature
```

Implement the required functionality.

Execute validation:

```bash
npm run typecheck

npm run test

npm run build

git diff --check
```

Review changes:

```bash
git status

git diff
```

Commit the reviewed files:

```bash
git add <changed-files>

git commit -m "feat(app): implement example feature"
```

Publish the branch:

```bash
git push -u origin feature/example-feature
```

Create a pull request targeting develop.

The example branch and commit message shall be replaced with the actual development activity.

## 37. Continuous Integration Verification

Verify available GitHub workflows:

```bash
gh workflow list
```

Inspect recent executions:

```bash
gh run list --limit 10
```

Inspect continuous integration executions:

```bash
gh run list --workflow ci.yml --limit 5
```

Inspect container publication executions:

```bash
gh run list --workflow build.yml --limit 5
```

Inspect failed execution logs when required:

```bash
gh run view <run-id> --log-failed
```

Replace the example run identifier with the applicable execution identifier.

## 38. Browser Development Tools

Browser development tools shall support application diagnostics.

Relevant capabilities:

- JavaScript console.
- Network request inspection.
- Performance profiling.
- Memory profiling.
- Application storage inspection.
- WebGL diagnostics.
- Rendering performance inspection.

Future rendering development shall include graphical performance monitoring.

Browser diagnostics shall not expose confidential application information in shared reports.

## 39. Troubleshooting Guide

### 39.1 Docker Engine Unavailable

Verify Docker service status:

```bash
systemctl status docker
```

Verify Docker access:

```bash
docker info
```

Investigate service availability and authorized user permissions before changing host configuration.

### 39.2 Port Already in Use

Inspect listening ports:

```bash
ss -ltnp
```

Inspect published container ports:

```bash
docker ps --format "table {{.Names}}\t{{.Ports}}"
```

Identify the application using the conflicting port.

Do not terminate unrelated services without authorization.

### 39.3 Development Container Not Starting

Inspect container status:

```bash
docker compose -f compose.dev.yaml ps -a
```

Inspect logs:

```bash
docker compose -f compose.dev.yaml logs --tail=200
```

Validate Compose configuration:

```bash
docker compose -f compose.dev.yaml config --quiet
```

### 39.4 Production Container Unhealthy

Inspect logs:

```bash
docker logs --tail=200 rpts-prod
```

Inspect health information:

```bash
docker inspect \
  --format='{{json .State.Health}}' \
  rpts-prod
```

Verify application availability:

```bash
curl -v http://127.0.0.1:3201/api/health
```

### 39.5 Dependency Installation Failure

Verify runtime versions:

```bash
node --version

npm --version
```

Verify available storage:

```bash
df -h
```

Review dependency installation errors before modifying the package lock file.

### 39.6 Production Build Failure

Execute:

```bash
npm run typecheck

npm run test

npm run build
```

Resolve the first relevant application or configuration error.

### 39.7 GHCR Authentication Failure

Verify authentication:

```bash
gh auth status
```

Confirm that the authorized account has access to the RPTS container package.

Review token permissions and registry package visibility.

Never include authentication tokens in diagnostic reports.

### 39.8 Hot Module Replacement Failure

Verify:

- Development container status.
- Source code mount configuration.
- File permissions.
- Development server logs.
- Browser connection status.
- Dependency compatibility.

Restart the development container when appropriate.

### 39.9 Future WebGL Initialization Failure

Verify:

- Browser compatibility.
- WebGL 2 availability.
- Hardware acceleration configuration.
- Graphics driver compatibility.
- Browser console errors.

Three-dimensional rendering diagnostics shall be expanded during the rendering foundation implementation.

## 40. Security Requirements

The development environment shall follow appropriate security practices.

Requirements:

- Protect GitHub credentials.
- Protect registry credentials.
- Exclude confidential environment files from Git.
- Avoid unnecessary public port exposure.
- Avoid privileged application containers.
- Avoid mounting the Docker socket into application containers.
- Review application dependencies.
- Review external graphical asset licenses.
- Use authorized repository access.
- Protect confidential terminal operational data.

Production credentials shall not be required for routine local development.

## 41. Development Environment Acceptance Checklist

| ID | Validation | Baseline Status |
|---|---|---|
| AC-001 | Git installed | Validated |
| AC-002 | GitHub CLI operational | Validated |
| AC-003 | Repository access operational | Validated |
| AC-004 | Node.js installed | Validated |
| AC-005 | npm installed | Validated |
| AC-006 | Docker Engine operational | Validated |
| AC-007 | Docker Compose operational | Validated |
| AC-008 | Application dependencies installed | Validated |
| AC-009 | TypeScript validation succeeds | Validated |
| AC-010 | Automated tests succeed | Validated |
| AC-011 | Production build succeeds | Validated |
| AC-012 | Development container starts | Validated |
| AC-013 | Production container starts | Validated |
| AC-014 | Development health endpoint responds | Validated |
| AC-015 | Production health endpoint responds | Validated |
| AC-016 | Development and production coexist | Validated |
| AC-017 | Published GHCR image executes | Validated |
| AC-018 | Three-dimensional rendering initializes | Pending |
| AC-019 | Simulation engine executes | Pending |
| AC-020 | Fresh workstation setup procedure validated | Pending |

Baseline validation status refers to the initial RPTS development workstation.

Each new workstation shall undergo its own environment validation.

## 42. Related Documents

- [Project Overview](../architecture/01-project-overview.md)
- [Software Architecture](../architecture/02-software-architecture.md)
- [Repository Structure](../architecture/04-repository-structure.md)
- [Technology Stack](../architecture/05-technology-stack.md)
- [Development Standards](../architecture/06-development-standards.md)
- [ADR-002 — Containerization](../adr/ADR-002-containerization.md)
- [ADR-003 — Branching Strategy](../adr/ADR-003-branching-strategy.md)
- [ADR-004 — CI/CD Pipeline](../adr/ADR-004-ci-cd-pipeline.md)
- [GitHub Container Registry](github-container-registry.md)
- [Hostinger Deployment](hostinger-deployment.md)

## 43. Conclusion

The RPTS local development environment provides a structured and reproducible foundation for application development, three-dimensional visualization, simulation engine development, automated validation and production container preparation.

Docker Compose shall remain the preferred local execution environment.

The development procedures shall evolve according to project requirements, infrastructure changes and validated operational experience.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Local Development Guide — RPTS-DEP-001
