# RAFTEC Port Terminal Simulator

## Hostinger Deployment Guide

| Attribute | Description |
|---|---|
| Document ID | RPTS-DEP-003 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Hostinger Deployment Guide |
| Version | 1.0 |
| Application Version | 0.1.0 |
| Category | Production Infrastructure and Deployment |
| Status | Draft |
| Classification | Proprietary |
| Infrastructure Provider | Hostinger |
| Deployment Status | Planned |
| Proposed Domain | rpts.raftec.com.br |
| Container Registry | ghcr.io/raftecgit/rpts |

## 1. Introduction

This document defines the proposed production infrastructure, installation procedures, container deployment architecture, security configuration, operational management and recovery procedures for the RAFTEC Port Terminal Simulator.

The initial remote production environment shall use a virtual private server hosted by Hostinger.

The infrastructure shall consume approved container images published to the GitHub Container Registry.

Application source code compilation shall remain the responsibility of the continuous integration and continuous delivery infrastructure.

The procedures described in this document shall be validated during the initial remote infrastructure deployment.

## 2. Objectives

The production infrastructure shall provide:

- Secure application accessibility.
- HTTPS communication.
- Container-based application execution.
- Centralized software distribution.
- Reproducible deployment procedures.
- Infrastructure portability.
- Controlled application updates.
- Operational monitoring.
- Configuration management.
- Backup and recovery capabilities.
- Deployment rollback.
- Future service expansion.
- Future enterprise deployment compatibility.

## 3. Infrastructure Architecture

```mermaid
flowchart TD
    USER[Client Browser]
    DNS[DNS Resolution]
    FIREWALL[VPS Firewall]
    TRAEFIK[Traefik Reverse Proxy]
    APP[RPTS Application Container]
    GHCR[GitHub Container Registry]
    CI[GitHub Actions]
    CONFIG[Application Configuration]
    DATA[Persistent Data - Future]
    MONITOR[Monitoring - Future]

    USER --> DNS
    DNS --> FIREWALL
    FIREWALL --> TRAEFIK
    TRAEFIK --> APP
    CI --> GHCR
    GHCR --> APP
    CONFIG --> APP
    APP -.-> DATA
    APP -.-> MONITOR
```

The production application shall execute inside an isolated Docker container.

The reverse proxy shall provide controlled external access to the application.

## 4. Infrastructure Design Principles

The production infrastructure shall follow these principles:

1. Deploy approved container images.
2. Avoid application compilation on production servers.
3. Expose only required network services.
4. Use encrypted external communication.
5. Separate infrastructure and application configuration.
6. Protect authentication credentials.
7. Preserve deployment traceability.
8. Support controlled rollback.
9. Introduce persistent services only when required.
10. Maintain infrastructure documentation.
11. Avoid unnecessary infrastructure complexity.
12. Support future scalability.

## 5. Hosting Provider

The initial infrastructure provider shall be Hostinger.

The selected service shall provide a VPS environment supporting:

- Administrative operating system access.
- Linux operating systems.
- Public network connectivity.
- Docker Engine.
- Persistent storage.
- Configurable firewall policies.
- SSH administration.
- DNS integration.
- Backup capabilities.

The infrastructure architecture shall avoid unnecessary dependence on provider-specific application services.

## 6. VPS Resource Requirements

### 6.1 Proposed Resource Profiles

| Resource | Initial | Recommended | Expanded |
|---|---:|---:|---:|
| vCPU | 2 | 4 | 8 or more |
| RAM | 4 GB | 8 GB | 16 GB or more |
| Storage | 50 GB | 100 GB | 200 GB or more |
| Architecture | AMD64 | AMD64 | AMD64 or validated alternative |
| GPU | Not required | Not required | Workload dependent |

These specifications represent preliminary infrastructure sizing recommendations.

Actual resource requirements shall be established through application load testing and simulation benchmarks.

### 6.2 Client-Side Rendering

Three.js rendering shall normally execute in the client browser.

The production server shall initially provide:

- Application delivery.
- Static asset delivery.
- Nitro server execution.
- Health endpoints.
- Future application APIs.

Dedicated server-side GPU resources shall not be required for the initial application architecture.

Future server-side rendering, specialized computation or simulation services may introduce additional requirements.

## 7. Operating System

The initial operating system shall be Ubuntu Server 24.04 LTS, using the AMD64 architecture.

Operating system selection shall consider:

- Security support lifecycle.
- Docker compatibility.
- Operational maintainability.
- Package availability.
- Infrastructure documentation.
- Hosting provider compatibility.

The actual operating system image shall be verified before deployment.

## 8. Initial Server Verification

After authorized access to the VPS has been established, verify the operating system:

```bash
cat /etc/os-release

uname -m

uname -r
```

Verify computational resources:

```bash
lscpu

free -h

df -h
```

Verify network configuration:

```bash
ip address

ip route

ss -ltn
```

Verify the hostname:

```bash
hostnamectl
```

Expected initial processor architecture:

`x86_64`

The currently published RPTS container images target linux/amd64.

## 9. Server Hostname

Proposed production hostname:

`raftec-rpts-prod01`

Configure the hostname when appropriate:

```bash
sudo hostnamectl set-hostname raftec-rpts-prod01
```

Hostname changes shall be reviewed against the hosting provider configuration and local name resolution requirements.

## 10. Administrative Access

Production infrastructure shall use authorized administrative accounts.

A dedicated administrative identity may be created during initial server configuration.

Illustrative account:

`rptsadmin`

Example configuration:

```bash
sudo adduser rptsadmin

sudo usermod -aG sudo rptsadmin
```

Administrative accounts shall use strong authentication and appropriate access restrictions.

Routine application execution shall not require root privileges.

## 11. SSH Security

SSH administration shall preferably use public key authentication.

Security requirements:

- Protect private SSH keys.
- Use passphrase-protected keys where appropriate.
- Restrict administrative access.
- Review authorized public keys.
- Disable direct root login after alternative access is validated.
- Disable password authentication after key-based access is validated.
- Maintain a documented emergency access procedure.

Proposed SSH configuration:

```text
PermitRootLogin no
PubkeyAuthentication yes
PasswordAuthentication no
```

Before applying SSH configuration changes:

1. Confirm access using the authorized administrative account.
2. Confirm that sudo privileges operate.
3. Verify the effective SSH configuration.
4. Preserve an active administrative session.
5. Confirm access to the hosting provider recovery console.

Validate SSH configuration:

```bash
sudo sshd -t
```

Reload the SSH service only after successful validation:

```bash
sudo systemctl reload ssh
```

A separate SSH connection shall be tested before closing the original administrative session.

## 12. Operating System Maintenance

Refresh the operating system package inventory:

```bash
sudo apt update
```

Review available package updates:

```bash
apt list --upgradable
```

Apply approved updates during an appropriate maintenance window:

```bash
sudo apt upgrade
```

Operating system upgrades and required restarts shall be planned according to production availability requirements.

## 13. Firewall Architecture

The production infrastructure shall expose only required external network services.

| Port | Protocol | Purpose | Exposure |
|---|---|---|---|
| 22 | TCP | SSH Administration | Restricted where possible |
| 80 | TCP | HTTP and certificate validation | Public |
| 443 | TCP | HTTPS | Public |
| 3000 | TCP | RPTS application | Internal Docker network |
| 8080 | TCP | Potential Traefik dashboard | Not publicly exposed |
| 5432 | TCP | Future PostgreSQL | Private |
| 6379 | TCP | Future Redis | Private |

The hosting provider firewall and operating system firewall shall be configured consistently.

Docker-published ports may interact with operating system firewall rules differently from ordinary host services.

Therefore, the RPTS application container shall not publish port 3000 directly to the public network.

## 14. Operating System Firewall

Ubuntu UFW may be used as the initial host firewall.

Inspect the current firewall configuration:

```bash
sudo ufw status verbose
```

Allow the required SSH service before enabling the firewall:

```bash
sudo ufw allow OpenSSH
```

Allow public HTTP and HTTPS:

```bash
sudo ufw allow 80/tcp

sudo ufw allow 443/tcp
```

Enable the firewall only after confirming administrative access and reviewing existing service requirements:

```bash
sudo ufw enable
```

Verify the resulting configuration:

```bash
sudo ufw status numbered
```

SSH access should additionally be restricted to approved administrative source addresses or a validated private management network when practical.

## 15. Docker Engine Installation

Docker Engine shall be installed using the supported installation procedure for the selected Ubuntu release.

Required components:

- Docker Engine.
- Docker CLI.
- containerd.
- Docker Buildx plugin.
- Docker Compose plugin.

The official Docker package repository shall be preferred.

The installation procedure shall be reviewed against the current Docker documentation during infrastructure provisioning.

Verify installation:

```bash
docker --version

docker compose version

docker info
```

Verify service availability:

```bash
sudo systemctl status docker
```

Docker shall be configured to start automatically with the operating system.

```bash
sudo systemctl enable docker
```

## 16. Docker Administrative Permissions

Authorized infrastructure operators may receive access to the Docker Engine.

Docker group membership shall be treated as effectively equivalent to privileged host access.

Only approved administrative accounts shall receive such permissions.

The application container shall execute using its configured non-root runtime identity.

The Docker API shall not be exposed through an unsecured public TCP endpoint.

## 17. Container Orchestration Strategy

The initial production environment shall use Docker Compose.

Docker Swarm and Kubernetes shall not be required for the initial single-server deployment.

Docker Compose shall provide:

- Declarative service configuration.
- Container lifecycle management.
- Network management.
- Restart policies.
- Environment configuration.
- Service isolation.
- Future persistent volume management.

Distributed orchestration may be evaluated when availability or scaling requirements justify additional infrastructure complexity.

## 18. Production Directory Structure

The proposed production directory structure is:

```text
/opt/raftec/rpts/
├── compose.yaml
├── .env
├── config/
│   ├── application/
│   └── terminal/
├── infrastructure/
│   └── traefik/
│       ├── compose.yaml
│       ├── .env
│       └── acme/
├── data/
│   ├── scenarios/
│   ├── simulations/
│   └── exports/
├── logs/
├── backups/
├── releases/
├── scripts/
├── monitoring/
└── docs/
```

Directories shall be introduced according to implementation requirements.

Production directories shall not contain unnecessary application development dependencies.

## 19. Directory Initialization

Create the proposed directory structure:

```bash
sudo mkdir -p /opt/raftec/rpts

cd /opt/raftec/rpts

sudo mkdir -p \
  config/application \
  config/terminal \
  infrastructure/traefik/acme \
  data/scenarios \
  data/simulations \
  data/exports \
  logs \
  backups \
  releases \
  scripts \
  monitoring \
  docs
```

Assign directory ownership to the authorized infrastructure operator where appropriate.

For a dedicated RPTS installation:

```bash
sudo chown -R rptsadmin:rptsadmin /opt/raftec/rpts
```

The account must exist before executing the ownership command.

Sensitive configuration files and application data shall receive appropriate individual permissions.

## 20. Production Configuration

The production environment shall maintain a dedicated configuration file.

File:

`/opt/raftec/rpts/.env`

Illustrative configuration:

```dotenv
RPTS_IMAGE=ghcr.io/raftecgit/rpts@sha256:<approved-digest>

RPTS_DOMAIN=rpts.raftec.com.br

NUXT_PUBLIC_APP_NAME="RAFTEC Port Terminal Simulator"
NUXT_PUBLIC_APP_VERSION=0.1.0
```

The image digest placeholder shall be replaced with an actual approved registry digest.

The application version shall correspond to the deployed release.

Protect the configuration file:

```bash
chmod 600 /opt/raftec/rpts/.env
```

Confidential values shall not be stored in public Nuxt runtime configuration.

## 21. GitHub Container Registry Authentication

Production infrastructure shall authenticate to GHCR using an authorized deployment identity with minimum required package access.

The deployment credential shall normally require read:packages permission.

Authenticate interactively:

```bash
read -rsp "GHCR token: " GHCR_TOKEN
echo

printf '%s' "$GHCR_TOKEN" | docker login ghcr.io \
  -u "<authorized-github-user>" \
  --password-stdin

unset GHCR_TOKEN
```

Replace the username placeholder with the authorized identity.

Registry credentials shall not be embedded in Compose files or committed to Git.

Docker credential storage shall be protected.

## 22. Approved Image Retrieval

The production infrastructure shall retrieve an approved container image.

Example:

```bash
docker pull "ghcr.io/raftecgit/rpts@sha256:<approved-digest>"
```

The digest shall be replaced with an actual approved image digest.

Verify the downloaded image:

```bash
docker image ls --digests ghcr.io/raftecgit/rpts
```

The production deployment shall not depend exclusively on the mutable latest tag.

## 23. Docker Network Architecture

The initial production architecture shall use a dedicated Docker bridge network shared by the reverse proxy and application container.

Proposed network name:

`rpts-proxy`

Create the network if it does not already exist:

```bash
docker network inspect rpts-proxy >/dev/null 2>&1 \
  || docker network create rpts-proxy
```

The network shall provide internal communication between Traefik and RPTS.

Future database and integration services should use additional private networks where appropriate.

## 24. Reverse Proxy Architecture

Traefik shall serve as the initial reverse proxy.

Responsibilities:

- HTTP request routing.
- HTTPS termination.
- TLS certificate management.
- Domain-based routing.
- HTTP-to-HTTPS redirection.
- Application service discovery.
- Future routing of additional RAFTEC services.

The Traefik administrative dashboard shall not be exposed publicly in the initial configuration.

## 25. Traefik Configuration

The reverse proxy shall maintain an independent Docker Compose configuration.

File:

`/opt/raftec/rpts/infrastructure/traefik/compose.yaml`

Proposed configuration:

```yaml
name: rpts-infrastructure

services:
  traefik:
    image: ${TRAEFIK_IMAGE:?Set an approved Traefik image}
    container_name: rpts-traefik

    restart: unless-stopped

    command:
      - "--api.dashboard=false"
      - "--providers.docker=true"
      - "--providers.docker.exposedbydefault=false"
      - "--providers.docker.network=rpts-proxy"

      - "--entrypoints.web.address=:80"
      - "--entrypoints.websecure.address=:443"

      - "--entrypoints.web.http.redirections.entrypoint.to=websecure"
      - "--entrypoints.web.http.redirections.entrypoint.scheme=https"

      - "--certificatesresolvers.letsencrypt.acme.email=${ACME_EMAIL}"
      - "--certificatesresolvers.letsencrypt.acme.storage=/letsencrypt/acme.json"
      - "--certificatesresolvers.letsencrypt.acme.httpchallenge=true"
      - "--certificatesresolvers.letsencrypt.acme.httpchallenge.entrypoint=web"

      - "--log.level=INFO"
      - "--accesslog=true"

    ports:
      - "80:80"
      - "443:443"

    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - ./acme:/letsencrypt

    networks:
      - rpts-proxy

networks:
  rpts-proxy:
    external: true
```

The Traefik image version shall be explicitly selected and validated before deployment.

Direct Docker socket access represents a privileged infrastructure security concern, even when mounted read-only.

A restricted Docker socket proxy or alternative configuration provider should be evaluated before expanding the production infrastructure.

## 26. Traefik Environment Configuration

File:

`/opt/raftec/rpts/infrastructure/traefik/.env`

Illustrative configuration:

```dotenv
TRAEFIK_IMAGE=traefik:<approved-version>
ACME_EMAIL=<authorized-administrative-email>
```

Placeholder values shall be replaced before deployment.

An approved version or digest shall be selected rather than relying on an unrestricted latest tag.

## 27. TLS Certificate Storage

Create the certificate storage file if it does not exist:

```bash
cd /opt/raftec/rpts/infrastructure/traefik

touch acme/acme.json

chmod 600 acme/acme.json
```

The certificate storage file may contain confidential private key material.

It shall be protected from unauthorized access and included only in appropriately secured backup procedures.

Existing certificate storage shall not be overwritten during routine deployment.

## 28. Reverse Proxy Initialization

Validate the Traefik configuration:

```bash
cd /opt/raftec/rpts/infrastructure/traefik

docker compose config --quiet
```

Start the reverse proxy after confirming that ports 80 and 443 are available:

```bash
docker compose up -d
```

Verify container status:

```bash
docker compose ps
```

Inspect logs:

```bash
docker compose logs --tail=100
```

Certificate issuance shall require successful domain resolution and applicable external network accessibility.

## 29. RPTS Production Compose Configuration

File:

`/opt/raftec/rpts/compose.yaml`

Proposed configuration:

```yaml
name: rpts-remote-production

services:
  rpts:
    image: ${RPTS_IMAGE:?Set an approved RPTS image}

    container_name: rpts-production

    restart: unless-stopped

    environment:
      NODE_ENV: production
      HOST: 0.0.0.0
      PORT: 3000

      NUXT_PUBLIC_APP_NAME: ${NUXT_PUBLIC_APP_NAME}
      NUXT_PUBLIC_APP_VERSION: ${NUXT_PUBLIC_APP_VERSION}

    expose:
      - "3000"

    labels:
      - "traefik.enable=true"

      - "traefik.http.routers.rpts.rule=Host(`${RPTS_DOMAIN}`)"
      - "traefik.http.routers.rpts.entrypoints=websecure"
      - "traefik.http.routers.rpts.tls=true"
      - "traefik.http.routers.rpts.tls.certresolver=letsencrypt"

      - "traefik.http.services.rpts.loadbalancer.server.port=3000"

      - "traefik.docker.network=rpts-proxy"

    networks:
      - rpts-proxy

networks:
  rpts-proxy:
    external: true
```

The production application shall inherit the health check defined in its container image.

The application port shall not be published directly on the VPS.

## 30. DNS Configuration

Proposed application domain:

`rpts.raftec.com.br`

The DNS provider shall be identified before modifying DNS records.

Initial DNS record:

| Attribute | Value |
|---|---|
| Record Type | A |
| Name | rpts |
| Destination | Public VPS IPv4 address |
| TTL | 300 seconds, where supported |

An AAAA record may be introduced only when IPv6 connectivity has been configured and validated.

Existing RAFTEC DNS records shall not be modified unnecessarily.

## 31. DNS Validation

Verify domain resolution:

```bash
dig +short A rpts.raftec.com.br

dig +short AAAA rpts.raftec.com.br
```

Alternatively:

```bash
getent hosts rpts.raftec.com.br
```

The returned address shall correspond to the approved infrastructure configuration.

DNS propagation delays shall be considered.

## 32. HTTPS Architecture

HTTPS shall be provided through Traefik and Let's Encrypt.

The initial certificate validation method shall use ACME HTTP-01.

Requirements:

- Valid public DNS resolution.
- External accessibility of port 80.
- External accessibility of port 443.
- Valid administrative email configuration.
- Persistent certificate storage.
- Correct system time.

Certificate issuance and renewal shall be monitored.

If a DNS proxy or CDN is introduced, its TLS configuration and ACME compatibility shall be validated separately.

## 33. Initial Application Deployment

Navigate to the production directory:

```bash
cd /opt/raftec/rpts
```

Validate configuration:

```bash
docker compose config --quiet
```

Retrieve the approved image:

```bash
docker compose pull
```

Start the application:

```bash
docker compose up -d
```

Inspect service status:

```bash
docker compose ps
```

Inspect application logs:

```bash
docker compose logs --tail=100
```

The application shall not be considered operational until health and external accessibility have been validated.

## 34. Production Health Validation

Inspect Docker health status:

```bash
docker inspect \
  --format='{{.State.Health.Status}}' \
  rpts-production
```

Expected status after initialization:

`healthy`

Validate the external application endpoint:

```bash
curl --fail --show-error \
  https://rpts.raftec.com.br/api/health
```

The response shall identify the RPTS application and its operational status.

Expected application status:

`UP`

The health endpoint shall not be interpreted as complete validation of simulation or rendering capabilities.

## 35. HTTPS Validation

Verify HTTPS response headers:

```bash
curl -I https://rpts.raftec.com.br
```

Verify HTTP redirection:

```bash
curl -I http://rpts.raftec.com.br
```

Verify certificate information:

```bash
openssl s_client \
  -connect rpts.raftec.com.br:443 \
  -servername rpts.raftec.com.br \
  </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates
```

The certificate shall correspond to the approved application domain.

Certificate validity and expiration shall be reviewed.

## 36. Production Deployment Procedure

Subsequent application deployments shall follow a controlled procedure.

1. Identify the approved release.
2. Identify its source commit.
3. Resolve its container image digest.
4. Verify registry availability.
5. Record the currently deployed image.
6. Preserve the previous deployment configuration.
7. Retrieve the approved image.
8. Update the production image reference.
9. Validate Compose configuration.
10. Replace the application container.
11. Validate Docker health status.
12. Validate external HTTPS accessibility.
13. Validate application behavior.
14. Record deployment results.

Production deployment shall initially require an authorized manual execution.

## 37. Deployment Configuration Backup

Before replacing the production application, preserve the current configuration.

Example:

```bash
cd /opt/raftec/rpts

DEPLOYMENT_ID=$(date -u +%Y%m%dT%H%M%SZ)

mkdir -p "releases/${DEPLOYMENT_ID}"

cp -p compose.yaml "releases/${DEPLOYMENT_ID}/"

cp -p .env "releases/${DEPLOYMENT_ID}/"
```

Record the current configured image reference:

```bash
docker inspect \
  --format='{{.Config.Image}}' \
  rpts-production \
  > "releases/${DEPLOYMENT_ID}/previous-image.txt"
```

Record the actual local image identifier:

```bash
docker inspect \
  --format='{{.Image}}' \
  rpts-production \
  > "releases/${DEPLOYMENT_ID}/previous-image-id.txt"
```

This procedure applies when an existing production container is available.

Deployment records containing confidential configuration shall remain access restricted.

## 38. Application Update

After updating the approved image reference in the production environment file:

```bash
cd /opt/raftec/rpts

docker compose config --quiet

docker compose pull

docker compose up -d
```

Validate the resulting application:

```bash
docker compose ps

docker compose logs --tail=100
```

Verify external health:

```bash
curl --fail --show-error \
  https://rpts.raftec.com.br/api/health
```

A single-container replacement may introduce temporary application unavailability.

Zero-downtime deployment is not guaranteed by the initial architecture.

## 39. Rollback Procedure

If a deployment fails, the previous approved image shall be restored.

Rollback activities:

1. Identify the previous approved deployment.
2. Verify its image digest.
3. Restore the applicable environment configuration.
4. Restore compatible Compose configuration when required.
5. Retrieve the previous image if it is not locally available.
6. Recreate the application container.
7. Validate Docker health status.
8. Validate HTTPS accessibility.
9. Record rollback results.

Example configuration restoration:

```bash
cd /opt/raftec/rpts

cp -p "releases/<deployment-id>/.env" .env
```

Replace the deployment identifier with the appropriate backup record.

Restore the matching Compose configuration if it changed.

Then execute:

```bash
docker compose config --quiet

docker compose up -d
```

The previous image shall remain locally available or accessible through the registry.

Future persistent data and database migrations shall require additional rollback compatibility procedures.

## 40. Production Directory Responsibilities

| Directory | Responsibility |
|---|---|
| config/application | Application-specific configuration |
| config/terminal | Terminal layout and operational configuration |
| infrastructure/traefik | Reverse proxy configuration |
| infrastructure/traefik/acme | TLS certificate storage |
| data/scenarios | Future scenario definitions |
| data/simulations | Future simulation persistence |
| data/exports | Future generated reports and exports |
| logs | Operational log exports |
| backups | Controlled backup artifacts |
| releases | Deployment history and rollback configuration |
| scripts | Infrastructure administration scripts |
| monitoring | Future observability configuration |
| docs | Infrastructure operating procedures |

Directory existence shall not imply that the corresponding functionality has already been implemented.

## 41. Persistent Data Strategy

The initial RPTS application does not require an external database.

Future persistent data may include:

- Terminal configurations.
- Equipment configurations.
- User preferences.
- Simulation scenarios.
- Simulation snapshots.
- Operational metrics.
- Generated reports.
- Integration configuration.
- Audit records.

Persistent application data shall remain independent of disposable application containers.

Future persistence requirements shall be documented before introducing database infrastructure.

## 42. Backup Strategy

The production environment shall maintain appropriate backups of:

- Production Compose configuration.
- Application configuration.
- Reverse proxy configuration.
- TLS certificate storage.
- Deployment records.
- Persistent application data.
- Future database contents.
- Infrastructure administration scripts.

Backup artifacts shall be encrypted or otherwise appropriately protected when containing confidential information.

Backups shall not depend exclusively on the same VPS storage device.

Provider snapshots may complement application-level backups.

## 43. Proposed Backup Policy

| Backup Category | Proposed Frequency | Proposed Retention |
|---|---|---|
| Infrastructure configuration | Daily and before changes | 30 days |
| Application configuration | Daily and before changes | 30 days |
| Deployment records | Every deployment | 90 days minimum |
| TLS certificate storage | After relevant changes | 30 days |
| Persistent application data | Daily, when introduced | 30 days |
| Provider snapshots | Weekly, where available | 4 weeks |
| Recovery validation | Quarterly | Validation records retained |

This policy represents a preliminary proposal.

Final backup frequency and retention shall depend on operational requirements, recovery objectives and available infrastructure services.

## 44. Disaster Recovery

The infrastructure shall support reconstruction on a replacement VPS.

Conceptual recovery procedure:

1. Provision a compatible Linux VPS.
2. Configure administrative access.
3. Configure firewall policies.
4. Install Docker Engine and Docker Compose.
5. Recreate production directories.
6. Restore infrastructure configuration.
7. Restore application configuration.
8. Restore persistent data when applicable.
9. Retrieve the approved application image.
10. Initialize Traefik.
11. Initialize the RPTS application.
12. Update DNS when required.
13. Validate HTTPS accessibility.
14. Validate application behavior.
15. Record recovery results.

Recovery Time Objectives and Recovery Point Objectives shall be established after infrastructure and persistence requirements have been validated.

## 45. Container Resource Monitoring

Inspect application and reverse proxy resource consumption:

```bash
docker stats --no-stream \
  rpts-production \
  rpts-traefik
```

Monitor:

- CPU utilization.
- Memory utilization.
- Network input and output.
- Storage input and output.
- Process count.

Inspect host resource availability:

```bash
free -h

df -h

uptime
```

Inspect Docker storage consumption:

```bash
docker system df
```

Resource thresholds shall be established after baseline measurements.

## 46. Application Logging

Inspect application logs:

```bash
docker logs --tail=200 rpts-production
```

Follow application logs:

```bash
docker logs -f rpts-production
```

Inspect reverse proxy logs:

```bash
docker logs --tail=200 rpts-traefik
```

Logging configuration shall prevent uncontrolled storage consumption.

A controlled Docker logging rotation policy should be introduced during infrastructure provisioning.

Illustrative service configuration:

```yaml
logging:
  driver: json-file
  options:
    max-size: "10m"
    max-file: "5"
```

Log retention shall be adjusted according to operational and diagnostic requirements.

Confidential values shall not be written unnecessarily to logs.

## 47. Future Observability Architecture

The production infrastructure may progressively introduce dedicated monitoring services.

Candidate components:

| Component | Potential Responsibility |
|---|---|
| Prometheus | Infrastructure and application metrics |
| Grafana | Operational dashboards |
| Loki | Centralized log storage |
| Grafana Alloy | Metrics and log collection |
| Node Exporter | Host metrics |
| cAdvisor | Container metrics |
| Alertmanager | Operational alert management |
| Blackbox Exporter | External endpoint monitoring |

These services are not required for the initial application deployment.

Additional infrastructure shall be introduced according to operational requirements and available VPS resources.

## 48. Production Monitoring Indicators

Potential monitoring indicators include:

- VPS CPU utilization.
- VPS memory utilization.
- Available storage.
- Container availability.
- Container restart count.
- Application health status.
- HTTP response latency.
- HTTP error rate.
- TLS certificate expiration.
- Registry availability.
- Application deployment version.
- Future simulation worker utilization.
- Future operational job processing.

Monitoring thresholds shall be based on measured behavior and service requirements.

## 49. Production Security Requirements

The production infrastructure shall follow these requirements:

- Use authorized administrative identities.
- Protect SSH private keys.
- Restrict unnecessary public ports.
- Require HTTPS for external application communication.
- Protect registry credentials.
- Execute application containers without unnecessary privileges.
- Avoid public Docker API exposure.
- Avoid public database exposure.
- Protect configuration files.
- Protect certificate storage.
- Review operating system updates.
- Review container vulnerabilities.
- Review third-party dependencies.
- Protect customer operational data.
- Maintain controlled deployment records.

Application authentication and authorization shall be implemented before exposing confidential operational data or restricted functionality.

The initial foundation application shall not be considered a complete production security boundary.

## 50. Future Application Services

The infrastructure may progressively introduce additional services.

| Service | Potential Responsibility |
|---|---|
| PostgreSQL | Persistent application data |
| Redis | Caching and transient coordination |
| MQTT Broker | Equipment telemetry |
| ActiveMQ | Enterprise messaging |
| Simulation Workers | Headless scenario execution |
| Integration Gateway | External system integration |
| Object Storage | Models, reports and simulation artifacts |
| Authentication Service | Identity and access management |

No additional service shall be introduced without a validated architectural requirement.

## 51. Future Simulation Worker Architecture

Server-side simulation execution may eventually require dedicated worker processes.

```mermaid
flowchart TD
    USER[Client Browser]
    PROXY[Traefik]
    APP[RPTS Application]
    API[Simulation API]
    QUEUE[Scenario Queue]
    W1[Simulation Worker 01]
    W2[Simulation Worker 02]
    W3[Simulation Worker N]
    DATA[Simulation Results]

    USER --> PROXY
    PROXY --> APP
    APP --> API
    API --> QUEUE
    QUEUE --> W1
    QUEUE --> W2
    QUEUE --> W3
    W1 --> DATA
    W2 --> DATA
    W3 --> DATA
```

This architecture represents a future capability.

The initial deployment shall not require distributed simulation workers.

## 52. Scalability Strategy

The infrastructure may evolve through multiple stages.

| Stage | Architecture |
|---|---|
| Stage 1 | Single VPS with Docker Compose |
| Stage 2 | VPS with application and persistent services |
| Stage 3 | Dedicated simulation worker services |
| Stage 4 | Separate application and data infrastructure |
| Stage 5 | Multi-node container orchestration |
| Stage 6 | Distributed enterprise simulation infrastructure |

Scaling decisions shall be based on measured workloads, operational requirements and availability objectives.

## 53. Availability Strategy

The initial deployment shall use a single VPS.

The infrastructure shall not be considered highly available.

Potential single points of failure include:

- VPS host.
- Operating system.
- Docker Engine.
- Reverse proxy.
- Application container.
- Local storage.
- Network connectivity.

Restart policies shall improve process recovery but shall not provide infrastructure-level redundancy.

Docker health checks alone shall not automatically restart unhealthy containers.

Future high availability requirements may justify redundant infrastructure.

## 54. Future Automated Deployment

A dedicated GitHub Actions deployment workflow may be introduced.

Proposed workflow:

```text
.github/workflows/deploy.yml
```

Potential responsibilities:

- Validate deployment authorization.
- Identify the approved image digest.
- Connect to authorized infrastructure.
- Preserve current deployment configuration.
- Retrieve the approved image.
- Execute application replacement.
- Validate application health.
- Validate HTTPS accessibility.
- Record deployment results.
- Execute controlled rollback when required.

Deployment credentials shall be protected through approved secret management mechanisms.

The workflow shall not deploy arbitrary unvalidated source revisions.

Automated deployment is not currently implemented.

## 55. Deployment Records

Each deployment shall record:

| Attribute | Description |
|---|---|
| Deployment ID | Unique deployment reference |
| Environment | Target environment |
| Hostname | Target server |
| Application Version | Deployed application version |
| Git Commit | Source revision |
| Image Digest | Exact deployed artifact |
| Previous Image Digest | Rollback artifact |
| Deployment Timestamp | UTC deployment time |
| Operator | Authorized deployment identity |
| Docker Health | Container health result |
| HTTPS Validation | External accessibility result |
| Functional Validation | Application verification result |
| Deployment Status | Final outcome |

Deployment records shall remain available for operational auditing and troubleshooting.

## 56. Troubleshooting Guide

### 56.1 Application Unavailable

Verify container status:

```bash
docker ps -a
```

Inspect application logs:

```bash
docker logs --tail=200 rpts-production
```

Inspect reverse proxy logs:

```bash
docker logs --tail=200 rpts-traefik
```

### 56.2 DNS Resolution Failure

Verify DNS records:

```bash
dig +short A rpts.raftec.com.br

dig +short AAAA rpts.raftec.com.br
```

Confirm the approved public server address.

### 56.3 HTTPS Certificate Failure

Verify:

- DNS configuration.
- Public HTTP accessibility.
- Public HTTPS accessibility.
- ACME email configuration.
- Certificate storage permissions.
- Reverse proxy logs.
- Certificate issuance limits.
- System time.

Do not delete existing certificate storage as a routine troubleshooting procedure.

### 56.4 Reverse Proxy Routing Failure

Verify the shared Docker network:

```bash
docker network inspect rpts-proxy
```

Review application routing labels.

Verify that the internal application port is 3000.

### 56.5 Container Health Failure

Inspect health details:

```bash
docker inspect \
  --format='{{json .State.Health}}' \
  rpts-production
```

Inspect application startup logs and resource availability.

### 56.6 Registry Authentication Failure

Verify:

- Deployment identity.
- Token validity.
- Package permissions.
- Package visibility.
- Registry availability.

Do not include registry credentials in shared diagnostic reports.

### 56.7 Insufficient Storage

Inspect available storage:

```bash
df -h

docker system df
```

Review obsolete images and logs through controlled maintenance procedures.

Do not perform indiscriminate Docker cleanup on shared infrastructure.

### 56.8 High Resource Consumption

Inspect:

```bash
docker stats --no-stream

free -h

uptime
```

Identify the affected service before modifying resource allocations.

## 57. Production Acceptance Checklist

| ID | Validation | Initial Status |
|---|---|---|
| AC-001 | Hosting provider selected | Planned |
| AC-002 | VPS provisioned | Pending |
| AC-003 | Ubuntu Server configured | Pending |
| AC-004 | AMD64 architecture verified | Pending |
| AC-005 | Administrative account configured | Pending |
| AC-006 | SSH key authentication validated | Pending |
| AC-007 | Firewall configured | Pending |
| AC-008 | Docker Engine installed | Pending |
| AC-009 | Docker Compose installed | Pending |
| AC-010 | Production directories created | Pending |
| AC-011 | GHCR deployment authentication validated | Pending |
| AC-012 | Approved image retrieved | Pending |
| AC-013 | Docker network configured | Pending |
| AC-014 | Traefik operational | Pending |
| AC-015 | DNS configured | Pending |
| AC-016 | TLS certificate issued | Pending |
| AC-017 | RPTS container operational | Pending |
| AC-018 | Docker health check successful | Pending |
| AC-019 | HTTPS health endpoint accessible | Pending |
| AC-020 | Application interface accessible | Pending |
| AC-021 | Deployment record generated | Pending |
| AC-022 | Backup procedure validated | Pending |
| AC-023 | Rollback procedure validated | Pending |
| AC-024 | Resource baseline established | Pending |
| AC-025 | Security configuration reviewed | Pending |
| AC-026 | Recovery procedure validated | Pending |
| AC-027 | Automated deployment implemented | Future |

Acceptance status shall be updated according to actual deployment evidence.

## 58. Related Documents

- [Project Overview](../architecture/01-project-overview.md)
- [Software Architecture](../architecture/02-software-architecture.md)
- [Architecture Principles](../architecture/03-architecture-principles.md)
- [Technology Stack](../architecture/05-technology-stack.md)
- [ADR-002 — Containerization](../adr/ADR-002-containerization.md)
- [ADR-004 — CI/CD Pipeline](../adr/ADR-004-ci-cd-pipeline.md)
- [Local Development Guide](local-development.md)
- [GitHub Container Registry Guide](github-container-registry.md)

## 59. Conclusion

The proposed Hostinger production infrastructure establishes a secure, modular and portable deployment foundation for the RAFTEC Port Terminal Simulator.

Docker Compose, Traefik, GitHub Container Registry and HTTPS shall provide the initial application delivery architecture.

The infrastructure shall evolve progressively to support persistent data, operational monitoring, enterprise integration, headless simulation workers and future distributed simulation capabilities.

All proposed infrastructure components and deployment procedures shall be validated before being classified as operational.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Hostinger Deployment Guide — RPTS-DEP-003
