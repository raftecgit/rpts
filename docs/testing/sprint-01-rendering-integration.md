# RPTS — Sprint 01: Rendering Integration (Checkpoint 04)

## Scope

Integration tests for the rendering foundation using the actual RPTS source
from the supplied rpts-rendering-test-source.zip snapshot. No application code,
package configuration, Docker configuration or CI workflow is changed.

Test file: `tests/integration/rendering/RenderingIntegration.test.ts`.

## Test strategy

Vitest uses the existing Vue plugin and the file-level happy-dom environment.
The tests mount real Vue components with a fresh Pinia instance and the real
rendering context, controller, scene, camera, controls, registry, environment and
performance managers. The Three.js WebGLRenderer GPU boundary is replaced by
a small headless test double. The full workspace tests supply a minimal
useRuntimeConfig auto-import for the header and status bar.

The 16 cases verify:

1. Controller, demonstration scene (40 containers and four yard blocks), store and explorer initialization.
2. Rendering start, pause, resume and stop via the toolbar.
3. Camera modes and presets.
4. Grid, axes, ground, lighting and shadow controls.
5. Viewport resize and invalid dimensions.
6. Scene Explorer search and selection, reflected in Object Properties.
7. Object visibility reflected in the registry and explorer.
8. Multiple selection and rejection of unknown objects.
9. Event console filtering and clearing.
10. Resource disposal on component unmount.
11. Initialization failure and recovery.
12. Viewport mount and unmount.
13. Error screen and Retry button recovery.
14. Workspace layout restoration, keyboard resizing, menu toggling, persistence and reset.
15. Workspace shortcuts and protection of text inputs.
16. Diagnostics tab switching, performance display and panel minimization/restoration.

## Validation

Executed against the supplied source snapshot using Node.js v24.24.0 and
Vitest 5.1.2. Dependencies were resolved from package.json; the snapshot did
not include package-lock.json.

| Metric | Unit tests only | Unit + integration |
| --- | ---: | ---: |
| Test files | 22 | 23 |
| Tests passed | 713 | 729 |
| Statements | 63.72% | 88.12% |
| Branches | 55.31% | 80.44% |
| Functions | 66.99% | 88.97% |
| Lines | 64.83% | 89.23% |

Coverage is V8 coverage over the existing Vitest configuration, not a measure
of production correctness. The instrumented totals may differ when Vue
components are loaded. All 16 integration tests passed.

The supplied snapshot is not a complete Nuxt application checkout (e.g. no
app entry page, assets or E2E files); a complete application build, Nuxt
typecheck and the existing real-browser Playwright suite still need to run
in the original repository. GPU rendering behavior and visual correctness
are not verified by happy-dom.

## Run locally against the complete repository

From the existing feature branch and project root:

```bash
npm run test:integration
npm run test:unit
npm run test:coverage
npm run typecheck
npm run build
npm run test:e2e
```

The Playwright tests require the configured application server.
Inspect results with `xdg-open coverage/index.html`.

Review the diff and commit only the new tests and this document after local
validation. Keep the application code and existing package-lock.json unchanged.
