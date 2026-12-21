# RPTS — Sprint 02 — Consolidated Validation Report

## Status

Implementation baseline for the Simulation Engine Foundation is
complete for the eleven planned development activities. This is a
release-candidate report, not a claim that production deployment or
all planned simulation features have been validated.

Target release: RPTS v0.2.0 — Simulation Engine Foundation.
Reference validation date: 2026-12-21.
Reference Sprint 01 source: Git commit
`017814c8e8cc1a2c76d4d07e89659ace55b41f13` (v0.1.0).

Local installation, complete-repository checks, pull requests, image
publication and release tag must still be verified by the repository owner.

## Implemented checkpoints

| Checkpoint | Activity | Validation detail |
| --- | --- | --- |
| 01 | 02.02 Simulation Clock | [Clock](./sprint-02-simulation-clock.md) |
| 02 | 02.03 Simulation Configuration | [Configuration](./sprint-02-simulation-configuration.md) |
| 03 | 02.04 Simulation Events | [Event contract](./sprint-02-simulation-event.md) |
| 04 | 02.05 Priority Event Queue | [Priority queue](./sprint-02-priority-event-queue.md) |
| 05 | 02.06 Event Scheduler | [Scheduler](./sprint-02-event-scheduler.md) |
| 06 | 02.07 Event Bus and Dispatcher | [Dispatcher](./sprint-02-event-dispatcher.md) |
| 07 | 02.08 Entity Manager | [Entity registry](./sprint-02-entity-manager.md) |
| 08 | 02.09 Resource Manager | [Resource ledger](./sprint-02-resource-manager.md) |
| 09 | 02.10 Job Manager | [Job lifecycle](./sprint-02-job-manager.md) |
| 10 | 02.11 Simulation Controller | [Controller](./sprint-02-simulation-controller.md) |

Activity 02.01 prepared the environment and feature branch.
All checkpoint source is delivered in the previous ten ZIP packages.

## Reference validation evidence

| Check | Result |
| --- | --- |
| Standalone strict ES2022 engine and engine test TypeScript | PASS |
| Unit suites | 33 files / 1,267 tests passed |
| Integration suites (including Sprint 01 rendering) | 7 files / 38 tests passed |
| Full Vitest coverage regression | 40 files / 1,305 tests passed |
| Global line coverage | 91.83% |
| Global statement coverage | 91.01% |
| Global function coverage | 91.29% |
| Global branch coverage | 85.49% |
| Final checkpoint files | 60 matched SHA-256 hashes against delivered ZIPs |

The reference environment used Node.js 24.24.0, TypeScript 6.0.3 and
Vitest 5.1.2 with dependencies from the supplied lockfile, prior
rendering/application exports and all ten simulation checkpoints.
The full Ubuntu repository, Nuxt build, browser Playwright suite,
Docker daemon/containers, Actions workflows and published images were
not available for reproduction in the reference validation environment.

Coverage is measured on available source and tests. A high percentage
does not establish complete operational correctness or performance.

## Baseline integrity

The companion manifest `sprint-02-checkpoint-files.sha256` lists the
60 final files distributed by Checkpoints 01–10 (31 engine, 2
config, 17 test and 10 documentation files). Where successive ZIPs
updated the same export barrel or other path, the manifest contains
the last delivered revision.

Run from the repository root:

```bash
sha256sum --check docs/testing/sprint-02-checkpoint-files.sha256
```

A mismatch can indicate a missing file, an old barrel export, a local
edit or formatting/line-ending difference. Review it rather than
overwriting existing source automatically. The manifest is not a
cryptographic signature or user repository backup.

## Local release gate

From the complete Ubuntu repository, after downloading the
consolidation package:

```bash
cd ~/rpts
bash scripts/validate-sprint-02.sh
```

The script verifies the checkpoint manifest, validates engine and test
TypeScript independently of Nuxt, runs the coverage regression, Nuxt
typecheck/build, Playwright E2E and both Compose configuration checks.
It also reports Git status/whitespace warnings. It stops at the first
failed command. It does not install dependencies, run or rebuild
containers, create Git commits or publish a release.

For a source-only smoke check without Nuxt, Playwright or Docker:

```bash
bash scripts/validate-sprint-02.sh --engine-only
```

Run the intended production container test separately (after reviewing
its environment and any existing container), and inspect health:

```bash
docker compose -f compose.prod.yaml up -d --build
docker compose -f compose.prod.yaml ps
curl -fsS http://127.0.0.1:3201/api/health | python3 -m json.tool
docker inspect --format='{{.State.Health.Status}}' rpts-prod
```

Wait for Docker to report healthy before the HTTP check. The commands
assume the established local configuration (production port 3201,
container rpts-prod). Do not change or delete unrelated Docker
services. To validate the application and release version, inspect
the health response and compare it with the intended v0.2.0 metadata.
Do not label the release until version-bearing application files have
been reviewed.

## Release gates requiring actual evidence

| Gate | Reference status |
| --- | --- |
| Final checkpoint source and test baseline | PASS |
| Complete-repository local Nuxt typecheck/build | Pending local confirmation |
| Playwright browser E2E | Pending local confirmation |
| Development/production Compose validation | Pending local confirmation |
| Production image rebuilt and container healthy | Pending local confirmation |
| Application version values synchronized with v0.2.0 | Pending local review |
| Feature branch committed and pushed | Pending Git confirmation |
| Feature-to-develop PR checks and merge | Pending GitHub confirmation |
| Develop-to-main release PR checks and merge | Pending GitHub confirmation |
| GHCR images match intended branch revision | Pending registry confirmation |
| Annotated v0.2.0 tag/release | Pending release publication |

Before publishing, ensure the release version in health/application
metadata and any Docker/CI version labels agrees with the intended
tag. Inspect the actual repository files rather than bulk replacing
all occurrences of a version; documentation may refer to historical
versions intentionally.

## Known scope limitations

- The controller supports manual steps and bounded synchronous
  batches, not real-time wall-clock pacing or a renderer-bound
  asynchronous runner.
- Runtime configuration, event delivery, entity state, resource
  capacity, job lifecycles and reset behavior are implemented and
  integrated. Realistic domain handlers and calibrated terminal
  scenarios are not implemented.
- Resource conflicts use immediate rejection; advanced waiting
  queues, multi-resource transactions and deadlock recovery are not
  implemented. Job selection provides FIFO and explicit priority.
- Empty event queues with unresolved work before horizon become
  STALLED. Horizon completion can contain unfinished work.
- No cross-manager rollback, persistent event history, random number
  generator, operational metric collector, resumable snapshot or
  actual replay input loader is provided yet.
- No UI changes in Sprint 02. Rendering integration with the new
  authoritative simulation state is a follow-on activity.
- The project models hypothetical software scenarios and is not
  intended as a real-world equipment control or safety system.

## Next activities

1. Complete local validation and inspect release version metadata.
2. Commit and push the feature branch.
3. Open a PR into develop, verify CI and merge.
4. Open release PR from develop into main, verify CI and merge.
5. Synchronize branches; verify GHCR image revisions.
6. Tag and publish v0.2.0 with its release notes.
7. Begin terminal domain modeling and simulation/rendering integration.
