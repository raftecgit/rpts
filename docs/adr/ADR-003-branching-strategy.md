# RAFTEC Port Terminal Simulator

## ADR-003 — Branching Strategy

| Attribute | Description |
|---|---|
| Decision ID | ADR-003 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Source Control and Branching Strategy |
| Status | Accepted |
| Decision Version | 1.0 |
| Application Version | 0.1.0 |
| Category | Software Engineering and DevOps |
| Classification | Proprietary |
| Repository | raftecgit/rpts |
| Supersedes | None |
| Superseded By | None |

## 1. Context

The RAFTEC Port Terminal Simulator (RPTS) requires a structured source control strategy to support incremental development, automated validation, software releases and production deployment.

The platform shall evolve through multiple development sprints involving software architecture, graphical rendering, simulation engine development, equipment modeling, operational intelligence and external system integration.

The source control strategy must support independent development activities while maintaining stable integration and production baselines.

The strategy shall also support future collaboration between multiple developers and AI-assisted software development tools.

## 2. Decision Drivers

The following criteria drive the branching strategy:

- Source code traceability.
- Production stability.
- Development isolation.
- Continuous integration compatibility.
- Release management.
- Controlled defect correction.
- Automated container image publication.
- Code review.
- Developer productivity.
- Operational simplicity.
- Documentation versioning.
- Future team collaboration.
- Rollback traceability.
- Architectural governance.

## 3. Alternatives Considered

### 3.1 Alternative A — Single Branch Development

All development activities are performed directly on a single permanent branch.

Advantages:

- Minimal branching complexity.
- Simple repository management.
- Rapid integration.

Disadvantages:

- Limited development isolation.
- Increased risk of unstable production baselines.
- Difficult separation between experimental and stable functionality.
- Limited release preparation capabilities.

### 3.2 Alternative B — GitHub Flow

Development activities are performed using short-lived branches integrated directly into the main branch.

Advantages:

- Simple branching model.
- Pull request-oriented development.
- Continuous delivery compatibility.
- Reduced long-lived branch management.

Disadvantages:

- Requires strong automated validation.
- Does not provide a dedicated development integration baseline.
- Requires additional conventions for coordinating multiple features before production releases.

### 3.3 Alternative C — Traditional Git Flow

Development activities are organized through permanent main and develop branches, supported by feature, release and hotfix branches.

Advantages:

- Explicit development and production separation.
- Structured release preparation.
- Dedicated hotfix workflows.
- Suitable for coordinated software releases.

Disadvantages:

- Increased branching complexity.
- Additional merge operations.
- Potential branch divergence.
- Greater maintenance effort.

### 3.4 Alternative D — Simplified Git Flow

A reduced Git Flow model using main and develop as permanent branches, supported by short-lived development branches.

Advantages:

- Clear development and production separation.
- Controlled integration.
- Compatible with continuous integration.
- Supports incremental sprint development.
- Supports independent feature implementation.
- Allows optional release branches.
- Reduces unnecessary branching complexity.

Disadvantages:

- Requires synchronization between permanent branches.
- Requires disciplined merge procedures.
- May introduce additional integration steps compared with GitHub Flow.

### 3.5 Alternative E — Trunk-Based Development

Developers integrate small changes frequently into a common trunk, potentially using short-lived branches and feature flags.

Advantages:

- Frequent integration.
- Reduced long-lived branch divergence.
- Strong continuous delivery alignment.
- Early detection of integration problems.

Disadvantages:

- Requires mature automated testing.
- Requires disciplined feature isolation.
- May require feature flag infrastructure.
- Requires careful management of incomplete functionality.

## 4. Qualitative Decision Matrix

| Criterion | Single Branch | GitHub Flow | Git Flow | Simplified Git Flow | Trunk-Based |
|---|---|---|---|---|---|
| Operational Simplicity | High | High | Low | High | Medium |
| Development Isolation | Low | High | High | High | Medium |
| Production Separation | Low | Medium | High | High | Medium |
| Release Management | Low | Medium | High | High | Medium |
| CI Compatibility | High | High | High | High | High |
| Sprint Organization | Low | High | High | High | High |
| Initial Project Alignment | Low | Medium | Medium | High | Medium |

The classifications represent qualitative architectural assessments.

## 5. Decision

RPTS shall adopt a Simplified Git Flow branching strategy.

The repository shall maintain two permanent branches:

- main
- develop

Development activities shall normally be implemented using short-lived branches created from the appropriate permanent branch.

Changes shall be integrated through pull requests and automated validation.

Release branches shall be optional and introduced when formal release preparation requires additional isolation.

## 6. Permanent Branches

### 6.1 Main Branch

The main branch represents the stable production baseline.

Responsibilities:

- Maintain validated application source code.
- Represent approved production candidates.
- Support formal software releases.
- Trigger production container image publication.
- Maintain production source code traceability.

Rules:

- Direct commits should be avoided.
- Changes should be integrated through pull requests.
- Continuous integration shall succeed before integration.
- Production releases shall be identified through Git tags.
- Force pushes shall not be permitted under the proposed branch protection policy.
- Branch deletion shall not be permitted under the proposed branch protection policy.

The main branch shall not automatically imply that its latest revision has been deployed to production.

Deployment state shall be tracked independently.

### 6.2 Develop Branch

The develop branch represents the integrated development baseline.

Responsibilities:

- Integrate completed development activities.
- Support sprint implementation.
- Maintain the next production candidate.
- Trigger development container image publication.
- Support integration testing.

Rules:

- New development branches shall normally originate from develop.
- Completed functionality shall be integrated through pull requests.
- Continuous integration shall succeed before integration.
- Incomplete functionality shall not compromise the integrated baseline.
- Production hotfixes shall be synchronized into develop.

## 7. Temporary Branches

### 7.1 Feature Branches

Naming convention:

`feature/<description>`

Origin:

`develop`

Integration target:

`develop`

Examples:

- feature/threejs-rendering-foundation
- feature/simulation-clock
- feature/event-scheduler
- feature/terminal-layout
- feature/container-model
- feature/sts-equipment
- feature/rtg-equipment
- feature/virtual-tos

Feature branches shall represent focused development activities.

### 7.2 Fix Branches

Naming convention:

`fix/<description>`

Origin:

`develop`

Integration target:

`develop`

Examples:

- fix/event-ordering
- fix/container-position
- fix/rtg-animation
- fix/simulation-state

Fix branches shall address defects identified within the development baseline.

### 7.3 Hotfix Branches

Naming convention:

`hotfix/<description>`

Origin:

`main`

Integration targets:

- main
- develop through subsequent synchronization

Examples:

- hotfix/application-startup
- hotfix/production-health-check
- hotfix/security-vulnerability

Hotfix branches shall address urgent production defects.

### 7.4 Documentation Branches

Naming convention:

`docs/<description>`

Origin:

`develop`

Integration target:

`develop`

Examples:

- docs/architecture
- docs/deployment-guide
- docs/simulation-engine

Documentation branches shall contain focused technical documentation changes.

### 7.5 Release Branches

Naming convention:

`release/<version>`

Origin:

`develop`

Integration targets:

- main
- develop through subsequent synchronization

Examples:

- release/0.1.0
- release/0.2.0
- release/1.0.0

Release branches shall be optional.

They may be introduced when a release requires stabilization, documentation updates or coordinated acceptance testing.

### 7.6 Refactoring Branches

Naming convention:

`refactor/<description>`

Origin:

`develop`

Integration target:

`develop`

Examples:

- refactor/equipment-domain
- refactor/rendering-lifecycle
- refactor/event-contracts

Refactoring branches shall improve internal software structure without unintentionally changing established external behavior.

## 8. Branch Naming Standards

Branch names shall:

- Use lowercase characters.
- Use meaningful descriptions.
- Use kebab-case.
- Avoid spaces.
- Avoid unnecessary special characters.
- Identify the activity category.
- Remain concise.

Examples:

| Valid | Invalid |
|---|---|
| feature/simulation-clock | Simulation Clock |
| fix/container-position | Fix123 |
| docs/architecture | documentation-new |
| hotfix/application-startup | urgent-change |
| release/0.2.0 | Release Version Two |

Sprint or issue identifiers may be included when useful.

Example:

`feature/s01-rendering-foundation`

## 9. Development Workflow

```mermaid
flowchart TD
    BACKLOG[Sprint Backlog]
    READY[Definition of Ready]
    DEVELOP[Develop Branch]
    FEATURE[Feature Branch]
    CODE[Implementation]
    TEST[Local Validation]
    COMMIT[Commit and Push]
    PR[Pull Request]
    CI[Continuous Integration]
    MERGE[Merge to Develop]
    IMAGE[Development Image Publication]

    BACKLOG --> READY
    READY --> DEVELOP
    DEVELOP --> FEATURE
    FEATURE --> CODE
    CODE --> TEST
    TEST --> COMMIT
    COMMIT --> PR
    PR --> CI
    CI -->|Success| MERGE
    CI -->|Failure| CODE
    MERGE --> IMAGE
```

### 9.1 Synchronize Development Baseline

```bash
git checkout develop
git pull --ff-only origin develop
```

### 9.2 Create Feature Branch

```bash
git checkout -b feature/simulation-clock
```

### 9.3 Implement and Validate

```bash
npm run typecheck
npm run test
npm run build

git diff --check
git status --short
```

### 9.4 Commit Changes

```bash
git add <changed-files>

git commit -m "feat(engine): implement simulation clock"
```

### 9.5 Publish Feature Branch

```bash
git push -u origin feature/simulation-clock
```

### 9.6 Create Pull Request

```bash
gh pr create \
  --base develop \
  --head feature/simulation-clock \
  --title "feat(engine): implement simulation clock" \
  --body "Implement the initial simulation clock."
```

### 9.7 Monitor Validation

```bash
gh pr checks --watch
```

The pull request shall not be merged until applicable validation requirements have been satisfied.

### 9.8 Merge Feature Branch

```bash
gh pr merge --squash --delete-branch
```

Squash merging is the preferred strategy for focused feature branches.

## 10. Pull Request Standards

Pull requests shall provide sufficient information to support technical review.

Recommended pull request structure:

### Objective

Describe the purpose of the change.

### Implementation

Summarize the implemented functionality.

### Architecture Impact

Identify affected modules and architectural decisions.

### Validation

Describe executed tests and validation results.

### Documentation

Identify updated technical documentation.

### Risks and Limitations

Describe known limitations, compatibility concerns and potential risks.

### Acceptance Criteria

Identify the requirements satisfied by the implementation.

Pull requests should remain focused on a cohesive development objective.

Unrelated changes should be submitted separately.

## 11. Merge Strategy

The following merge strategies shall be adopted.

| Integration | Preferred Strategy |
|---|---|
| Feature to develop | Squash merge |
| Fix to develop | Squash merge |
| Documentation to develop | Squash merge |
| Refactoring to develop | Squash merge |
| Develop to main | Merge commit |
| Release to main | Merge commit |
| Hotfix to main | Merge commit |
| Main synchronization into develop | Merge or fast-forward |

Squash merging shall maintain a concise development history for focused activities.

Merge commits shall preserve integration history between permanent branches.

Rebase may be used on private development branches when appropriate.

Shared permanent branch history shall not be rewritten.

## 12. Conventional Commits

Commit messages shall follow the Conventional Commits convention.

Format:

`type(scope): description`

Supported types:

| Type | Purpose |
|---|---|
| feat | New functionality |
| fix | Defect correction |
| docs | Documentation |
| refactor | Internal restructuring |
| perf | Performance improvement |
| test | Automated tests |
| build | Build configuration |
| ci | Continuous integration |
| chore | Maintenance |
| style | Formatting |
| revert | Reversion |

Recommended scopes:

- app
- engine
- rendering
- simulation
- terminal
- container
- sts
- rtg
- truck
- vessel
- gate
- yard
- tos
- integration
- docker
- architecture
- deployment
- deps

Examples:

```text
feat(engine): implement event scheduler
feat(rendering): initialize Three.js scene
feat(terminal): create terminal infrastructure
feat(rtg): implement equipment behavior
fix(simulation): correct event ordering
perf(rendering): optimize container instancing
docs(architecture): update simulation architecture
test(engine): validate deterministic execution
ci(docker): improve container validation
chore(deps): update application dependencies
```

Breaking changes shall be explicitly identified using the Conventional Commits breaking change convention.

## 13. Semantic Versioning

RPTS shall adopt Semantic Versioning.

Version format:

`MAJOR.MINOR.PATCH`

| Component | Purpose |
|---|---|
| MAJOR | Incompatible public interface changes |
| MINOR | Backward-compatible functionality |
| PATCH | Backward-compatible defect corrections |

Initial application version:

`0.1.0`

Versions below 1.0.0 represent initial development and may include changes to unstable interfaces.

Formal compatibility guarantees shall be defined as the platform matures.

### 13.1 Pre-Release Versions

Pre-release identifiers may include:

- 0.2.0-alpha.1
- 0.2.0-beta.1
- 0.2.0-rc.1

### 13.2 Git Release Tags

Formal releases shall use annotated Git tags.

Examples:

- v0.1.0
- v0.2.0
- v0.3.0
- v1.0.0

Release tags shall identify approved source revisions.

Published release tags shall not be silently modified or reused.

## 14. Release Management

Formal releases shall follow a controlled preparation process.

```mermaid
flowchart TD
    DEVELOP[Develop Branch]
    VALIDATE[Release Validation]
    PR[Production Pull Request]
    MAIN[Main Branch]
    CI[Continuous Integration]
    GHCR[Production Image Publication]
    TAG[Release Tag]
    RELEASE[GitHub Release]
    DEPLOY[Approved Deployment]

    DEVELOP --> VALIDATE
    VALIDATE --> PR
    PR --> MAIN
    MAIN --> CI
    CI --> GHCR
    GHCR --> TAG
    TAG --> RELEASE
    RELEASE --> DEPLOY
```

Release preparation shall include:

1. Confirm completed functionality.
2. Review acceptance criteria.
3. Review known limitations.
4. Update application version metadata.
5. Update documentation.
6. Prepare release notes.
7. Execute automated validation.
8. Integrate the approved revision into main.
9. Confirm production image publication.
10. Create the release tag.
11. Publish the release record.
12. Approve deployment when applicable.

The Git tag and published container image shall reference the same approved source revision.

## 15. Hotfix Management

Urgent production corrections shall originate from the main branch.

Example:

```bash
git checkout main
git pull --ff-only origin main

git checkout -b hotfix/application-startup
```

The correction shall be implemented and validated before integration into main.

After production integration, the corrected main branch shall be synchronized into develop.

This synchronization shall prevent previously corrected production defects from being reintroduced during subsequent releases.

Hotfixes shall not bypass automated validation unless an explicitly documented emergency procedure requires an exception.

## 16. Branch Protection

Branch protection shall be configured progressively according to repository capabilities and project requirements.

### 16.1 Main Branch Protection

Proposed requirements:

- Require pull requests.
- Require successful continuous integration.
- Prevent force pushes.
- Prevent branch deletion.
- Require resolved review conversations where applicable.
- Restrict direct changes.
- Require approval when appropriate for the development team.

### 16.2 Develop Branch Protection

Proposed requirements:

- Require pull requests.
- Require successful continuous integration.
- Prevent force pushes.
- Prevent branch deletion.
- Require resolved review conversations where applicable.

Mandatory independent approvals shall be introduced when sufficient authorized reviewers are available.

Branch protection requirements shall be compatible with the GitHub repository plan and development team structure.

## 17. Continuous Integration Integration

Continuous integration shall execute for applicable pushes and pull requests targeting main and develop.

Validation activities shall include:

- Dependency installation.
- TypeScript validation.
- Automated tests.
- Production application build.
- Docker Compose configuration validation.
- Production container build.
- Production container startup.
- Application health validation.

Failed validation shall prevent integration under the proposed branch protection policy.

## 18. Container Image Mapping

Source control revisions shall remain traceable to published container images.

| Source Reference | Container Image Reference |
|---|---|
| main | ghcr.io/raftecgit/rpts:latest |
| develop | ghcr.io/raftecgit/rpts:develop |
| Commit SHA | ghcr.io/raftecgit/rpts:sha-<commit> |
| Formal release | ghcr.io/raftecgit/rpts:<version> — planned |
| Image digest | Immutable deployment reference |

Feature branches shall not automatically publish production images under the initial workflow.

The latest and develop tags are mutable references.

Commit-specific tags shall identify the corresponding source revision.

Immutable image digests shall be preferred for strict deployment reproducibility.

Semantic version image publication shall require an additional release workflow or an extension of the existing publication workflow.

## 19. Repository Synchronization

Developers shall synchronize permanent branches before starting new development activities.

Recommended commands:

```bash
git fetch --prune origin

git checkout develop

git pull --ff-only origin develop

git status
```

After an approved production integration, the main branch shall be synchronized into develop when necessary.

Example:

```bash
git fetch origin

git checkout develop

git pull --ff-only origin develop

git merge origin/main
```

Any resulting changes shall be validated and integrated according to the applicable branch protection rules.

Merge conflicts shall be resolved through controlled review.

Force pushing shall not be used as a routine conflict resolution mechanism.

## 20. Branch Lifecycle Management

Temporary branches shall be removed after successful integration when no longer required.

Branch deletion shall occur only after confirming that the required changes have been integrated.

Repository maintenance may include:

- Removing obsolete temporary branches.
- Reviewing stale development branches.
- Pruning obsolete remote tracking references.
- Reviewing unmerged changes.
- Maintaining permanent branch synchronization.

Permanent branches shall remain protected.

## 21. AI-Assisted Development

AI-assisted software development shall follow the same branching and validation procedures as manually developed software.

AI-generated changes shall:

- Respect the assigned development branch.
- Remain within the approved development scope.
- Avoid unrelated modifications.
- Follow established commit conventions.
- Respect architecture principles.
- Include appropriate tests.
- Undergo technical review.
- Pass continuous integration.

AI-assisted tools shall not independently promote unvalidated changes to production.

## 22. Consequences

### 22.1 Positive Consequences

- Stable production baseline.
- Independent development activities.
- Improved source code traceability.
- Controlled feature integration.
- Structured release preparation.
- Improved collaboration.
- Automated validation compatibility.
- Clear container image mapping.
- Controlled production defect correction.
- Support for incremental sprint development.

### 22.2 Negative Consequences

- Additional branch management.
- Synchronization requirements between main and develop.
- Potential merge conflicts.
- Additional pull request operations.
- Increased governance compared with single-branch development.

### 22.3 Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Permanent branch divergence | Regular synchronization |
| Unvalidated production changes | Branch protection and CI |
| Large feature branches | Small focused development activities |
| Merge conflicts | Frequent integration and clear module ownership |
| Inconsistent commit messages | Conventional Commits |
| Incorrect release identification | Annotated tags and release validation |
| Production image mismatch | Commit SHA and digest traceability |
| Reintroduced production defects | Hotfix synchronization |
| Uncontrolled AI-generated changes | Review and automated validation |

## 23. Acceptance Criteria

| ID | Acceptance Criterion | Initial Status |
|---|---|---|
| AC-001 | Git repository initialized | Validated |
| AC-002 | Remote GitHub repository configured | Validated |
| AC-003 | Main branch available | Validated |
| AC-004 | Develop branch available | Validated |
| AC-005 | Remote branch synchronization validated | Validated |
| AC-006 | Conventional Commits adopted | Validated |
| AC-007 | Pull request integration validated | Validated |
| AC-008 | Continuous integration on main validated | Validated |
| AC-009 | Continuous integration on develop validated | Validated |
| AC-010 | Main container image publication validated | Validated |
| AC-011 | Develop container image publication validated | Validated |
| AC-012 | Feature branch lifecycle validated | Pending |
| AC-013 | Branch protection configured | Pending |
| AC-014 | Formal Git release tag created | Pending |
| AC-015 | Semantic version image publication validated | Pending |
| AC-016 | Hotfix lifecycle validated | Pending |
| AC-017 | Formal release procedure validated | Pending |

Acceptance status shall be maintained according to actual validation evidence.

## 24. Architecture Review Triggers

This decision shall be reviewed if:

- Development team size increases significantly.
- Permanent branch synchronization becomes inefficient.
- Continuous deployment becomes a primary requirement.
- Release frequency increases substantially.
- Long-lived branches introduce significant integration problems.
- Automated testing maturity supports a simpler branching model.
- Enterprise governance introduces additional requirements.
- Repository management becomes operationally inefficient.

A significant branching strategy replacement shall require a new Architecture Decision Record.

## 25. Related Documents

- [Software Architecture](../architecture/02-software-architecture.md)
- [Architecture Principles](../architecture/03-architecture-principles.md)
- [Repository Structure](../architecture/04-repository-structure.md)
- [Development Standards](../architecture/06-development-standards.md)
- [ADR-001 — Technology Stack](ADR-001-technology-stack.md)
- [ADR-002 — Containerization](ADR-002-containerization.md)
- [ADR-004 — CI/CD Pipeline](ADR-004-ci-cd-pipeline.md)
- [GitHub Container Registry](../deployment/github-container-registry.md)

## 26. Decision Summary

RPTS shall adopt a Simplified Git Flow branching strategy based on permanent main and develop branches and focused temporary development branches.

The strategy shall support controlled software integration, automated validation, Conventional Commits, Semantic Versioning, release management and production artifact traceability.

The branching model shall evolve according to project maturity, team structure and operational requirements.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Architecture Decision Record — ADR-003
