# RAFTEC Port Terminal Simulator

## ADR-006 — 3D Rendering Engine

| Attribute | Description |
|---|---|
| Decision ID | ADR-006 |
| Project | RPTS |
| Organization | RAFTEC Tecnologia |
| Title | Three-Dimensional Rendering Architecture |
| Status | Accepted |
| Decision Version | 1.0 |
| Application Version | 0.1.0 |
| Category | Graphical Architecture |
| Classification | Proprietary |
| Implementation Status | Planned |
| Supersedes | None |
| Superseded By | None |

## 1. Context

The RAFTEC Port Terminal Simulator requires a three-dimensional visualization environment capable of representing container terminals, vessels, terminal infrastructure, container inventory, handling equipment and operational activities.

The graphical environment shall support interactive simulation, operational monitoring, training, scenario visualization, planning and future digital twin capabilities.

Container terminals may contain thousands of containers, multiple vessels, numerous handling equipment units and extensive infrastructure.

The rendering architecture must therefore balance graphical fidelity, operational accuracy, performance, maintainability and browser compatibility.

The graphical rendering engine shall remain independent of authoritative operational simulation logic.

## 2. Decision Drivers

The following criteria drive the rendering architecture:

- Browser-based execution.
- Three-dimensional visualization capabilities.
- TypeScript compatibility.
- Rendering performance.
- Configurable terminal layouts.
- Equipment animation.
- Large container inventory visualization.
- Graphical resource management.
- Simulation engine independence.
- Interactive object selection.
- Camera flexibility.
- Procedural geometry generation.
- External asset compatibility.
- Maintainability.
- Deployment portability.
- Future digital twin visualization.
- Future graphical technology evolution.

## 3. Alternatives Considered

### 3.1 Alternative A — Three.js

Three.js provides a flexible JavaScript and TypeScript three-dimensional rendering ecosystem.

Advantages:

- Browser-based rendering.
- Flexible scene architecture.
- Procedural geometry capabilities.
- Extensive graphical ecosystem.
- GLTF and GLB support.
- Instanced rendering.
- Custom animation capabilities.
- Integration with conventional web applications.
- Explicit control over rendering resources.

Disadvantages:

- Requires custom application-level scene management.
- Requires explicit graphical resource lifecycle management.
- Advanced graphical optimization requires dedicated engineering.
- Does not provide a complete industrial simulation environment.

### 3.2 Alternative B — Babylon.js

Babylon.js provides a comprehensive browser-based three-dimensional engine.

Advantages:

- Integrated rendering capabilities.
- Advanced graphical features.
- TypeScript support.
- Graphical inspection tools.
- Asset loading capabilities.

Disadvantages:

- Requires adoption of a different rendering architecture.
- Introduces alternative engine-specific conventions.
- Requires independent operational simulation development.

### 3.3 Alternative C — Unity

Unity provides an integrated graphical development and game engine environment.

Advantages:

- Integrated graphical editor.
- Advanced animation capabilities.
- Extensive asset ecosystem.
- Physics simulation capabilities.

Disadvantages:

- Additional browser deployment considerations.
- Increased dependence on a dedicated graphical development environment.
- Additional enterprise web integration requirements.
- Licensing conditions require evaluation.

### 3.4 Alternative D — Unreal Engine

Unreal Engine provides advanced graphical rendering and interactive application development.

Advantages:

- High graphical fidelity.
- Advanced lighting capabilities.
- Comprehensive graphical development environment.

Disadvantages:

- Increased infrastructure and development complexity.
- Additional browser accessibility requirements.
- Higher typical graphical resource requirements.
- Visual capabilities may exceed initial project requirements.

## 4. Qualitative Decision Matrix

| Criterion | Three.js | Babylon.js | Unity | Unreal |
|---|---|---|---|---|
| Browser Accessibility | High | High | Medium | Low |
| TypeScript Integration | High | High | N/A | N/A |
| Procedural Geometry | High | High | High | High |
| Web Application Integration | High | High | Medium | Medium |
| Rendering Flexibility | High | High | High | High |
| Integrated Graphical Editor | Low | Medium | High | High |
| Deployment Simplicity | High | High | Medium | Low |
| Initial Project Alignment | High | Medium | Medium | Low |

The classifications represent qualitative architectural assessments rather than measured rendering benchmarks.

## 5. Decision

RPTS shall adopt Three.js as its primary three-dimensional rendering technology.

The initial implementation shall use the Three.js WebGLRenderer with WebGL 2.

WebGPU rendering may be evaluated in future development phases.

The rendering architecture shall combine:

- Procedural geometry.
- External three-dimensional assets.
- Hierarchical equipment models.
- Instanced rendering.
- Configurable materials.
- Simulation state projections.
- Graphical interpolation.
- Interactive camera management.
- Graphical resource optimization.

The rendering engine shall not become the authoritative source of operational simulation state.

## 6. Rendering Architecture Principles

The following principles shall apply:

1. Rendering and simulation shall remain independent.
2. Graphical models shall represent operational entities.
3. Rendering frame rates shall not determine simulation outcomes.
4. Graphical resources shall have explicit ownership.
5. Terminal geometry shall be configurable.
6. Equipment models shall be modular.
7. Repeated graphical objects shall support resource reuse.
8. Rendering quality shall be configurable.
9. Performance optimization shall be based on measurements.
10. Graphical capabilities shall evolve incrementally.

## 7. Logical Rendering Architecture

```mermaid
flowchart TD
    UI[Nuxt and Vue Application]
    ENGINE[Simulation Engine]
    PROJECTION[Simulation State Projection]
    CONTROLLER[Rendering Controller]
    SCENE[Scene Manager]
    CAMERA[Camera Manager]
    LIGHTING[Lighting Manager]
    MODELS[Model Registry]
    ASSETS[Asset Manager]
    ANIMATION[Animation Controller]
    INTERACTION[Interaction Manager]
    RENDERER[Three.js Renderer]
    VIEWPORT[Simulation Viewport]

    UI --> CONTROLLER
    ENGINE --> PROJECTION
    PROJECTION --> CONTROLLER
    CONTROLLER --> SCENE
    CONTROLLER --> CAMERA
    CONTROLLER --> LIGHTING
    CONTROLLER --> MODELS
    CONTROLLER --> ANIMATION
    CONTROLLER --> INTERACTION
    ASSETS --> MODELS
    SCENE --> RENDERER
    CAMERA --> RENDERER
    LIGHTING --> SCENE
    MODELS --> SCENE
    ANIMATION --> MODELS
    RENDERER --> VIEWPORT
```

## 8. Rendering Core

The rendering core shall provide common graphical infrastructure.

Proposed components:

| Component | Responsibility |
|---|---|
| RenderingController | Rendering lifecycle coordination |
| RendererManager | Renderer initialization and configuration |
| SceneManager | Scene organization |
| CameraManager | Camera configuration and navigation |
| LightingManager | Lighting and shadow configuration |
| RenderLoop | Frame execution |
| AssetManager | External graphical asset management |
| ModelRegistry | Graphical entity registration |
| AnimationController | Graphical state interpolation |
| InteractionManager | Object interaction |
| PerformanceMonitor | Rendering diagnostics |

These components represent the proposed rendering architecture.

## 9. Renderer Management

The RendererManager shall manage the Three.js renderer.

Responsibilities:

- Renderer initialization.
- Canvas configuration.
- Viewport resizing.
- Pixel ratio configuration.
- Antialiasing configuration.
- Shadow configuration.
- Color management.
- Rendering quality configuration.
- Resource disposal.
- Rendering diagnostics.

The initial renderer shall use WebGL 2.

Unsupported graphical environments shall receive an appropriate application error message.

The renderer shall not be recreated unnecessarily during normal application operation.

## 10. Scene Management

The SceneManager shall organize graphical objects into logical scene groups.

Proposed scene hierarchy:

```text
TerminalScene
├── EnvironmentGroup
├── OceanGroup
├── InfrastructureGroup
├── QuayGroup
├── YardGroup
├── RoadGroup
├── BuildingGroup
├── VesselGroup
├── EquipmentGroup
├── ContainerGroup
├── TrafficGroup
├── AnnotationGroup
├── SelectionGroup
└── DebugGroup
```

Scene groups shall support controlled visibility and graphical organization.

The scene hierarchy shall not replace the operational domain model.

## 11. Coordinate System

RPTS shall use a right-handed Y-up coordinate system.

| Axis | Initial Convention |
|---|---|
| X | Longitudinal quay direction |
| Y | Vertical elevation |
| Z | Terminal depth |

The initial terminal layout shall place:

- The quay along the X axis.
- The landside terminal area toward positive Z.
- The waterside area toward negative Z.
- Ground elevation at Y = 0.

Alternative terminal orientations shall be supported through configurable transformations.

The world origin shall remain configurable.

## 12. Engineering Scale

The graphical environment shall use meters as its standard distance unit.

One Three.js world unit shall represent one meter.

Standard units:

| Quantity | Unit |
|---|---|
| Distance | Meter |
| Position | Meter |
| Elevation | Meter |
| Rotation | Radian |
| Velocity | Meter per second |
| Acceleration | Meter per second squared |
| Simulation Time | Millisecond |

External graphical assets shall be normalized to the established engineering scale.

Graphical exaggeration, when used for annotations or visibility, shall not modify operational dimensions.

## 13. Camera Architecture

The CameraManager shall support multiple camera configurations.

### 13.1 Perspective Camera

The perspective camera shall provide realistic three-dimensional visualization.

Potential applications:

- General terminal visualization.
- Equipment observation.
- Operational demonstrations.
- Training visualization.

### 13.2 Orthographic Camera

The orthographic camera shall support views without perspective distortion.

Potential applications:

- Terminal layout visualization.
- Yard planning.
- Top-down operational monitoring.
- Engineering views.

### 13.3 Camera Presets

Proposed camera presets:

- Terminal Overview.
- Top View.
- Quay Overview.
- Vessel Overview.
- Yard Overview.
- Gate Overview.
- Equipment Detail.
- STS Tracking.
- RTG Tracking.
- Truck Tracking.

Camera presets shall remain configurable.

## 14. Camera Navigation

The initial graphical navigation system shall use Three.js OrbitControls.

Supported interactions may include:

- Camera rotation.
- Zoom.
- Pan.
- Target selection.
- Configurable movement limits.
- Camera reset.

Future navigation modes may include:

- Equipment tracking.
- First-person observation.
- Fly-through navigation.
- Automated camera tours.
- Saved camera positions.

Camera navigation shall not modify authoritative operational simulation state.

## 15. Equipment Tracking Camera

The camera architecture shall support future tracking of selected operational entities.

Tracking targets may include:

- STS cranes.
- RTG cranes.
- Terminal trucks.
- AGVs.
- Containers.
- Vessels.

Tracking behavior may include:

- Configurable camera offsets.
- Smooth target transitions.
- Configurable tracking distance.
- Automatic target updates.
- Manual tracking cancellation.

Tracking shall use graphical state projections.

## 16. Lighting Architecture

The initial lighting architecture shall prioritize visibility and rendering efficiency.

Potential lighting components:

- AmbientLight.
- HemisphereLight.
- DirectionalLight.

Directional lighting may represent sunlight.

Lighting configuration shall support:

- Light intensity.
- Light color.
- Light direction.
- Shadow quality.
- Environment illumination.

Future lighting capabilities may include:

- Day and night scenarios.
- Terminal floodlights.
- Equipment lights.
- Environmental lighting presets.

Lighting shall not affect operational simulation behavior unless an explicitly defined scenario rule requires such an effect.

## 17. Shadow Management

Shadows shall be configurable according to graphical quality requirements.

The rendering architecture shall support:

- Selective shadow casting.
- Selective shadow receiving.
- Configurable shadow resolution.
- Configurable shadow camera bounds.
- Optional shadow disabling.

Large container inventories shall not automatically generate individual dynamic shadows without performance evaluation.

Shadow configuration shall be included in rendering benchmarks.

## 18. Terminal Environment

The terminal environment shall progressively support:

- Ground surfaces.
- Ocean surfaces.
- Quay infrastructure.
- Berths.
- Yard blocks.
- Traffic roads.
- Gate complexes.
- Reefer areas.
- Parking areas.
- Maintenance areas.
- Buildings.
- Operational annotations.

Terminal infrastructure shall be generated from configurable layout definitions.

Hard-coded graphical layouts shall be avoided where configurable geometry is appropriate.

## 19. Procedural Geometry

Procedural geometry shall be the preferred initial approach for configurable infrastructure and standardized operational objects.

Potential procedural models:

- Quay structures.
- Yard blocks.
- Yard slots.
- Traffic roads.
- Containers.
- Simplified vessels.
- Simplified STS cranes.
- Simplified RTG cranes.
- Terminal trucks.
- Operational markings.

Advantages include:

- Configurable dimensions.
- Reduced dependence on external assets.
- Consistent engineering scale.
- Repeatable model generation.
- Simplified layout modification.
- Reusable graphical components.

Procedural models shall remain independent of operational entity ownership.

## 20. External Asset Management

External graphical assets may be introduced when procedural geometry does not provide sufficient visual detail.

Preferred formats:

| Format | Purpose |
|---|---|
| GLB | Binary three-dimensional models |
| GLTF | Three-dimensional model exchange |
| PNG | Textures |
| JPEG | Compressed textures |
| WebP | Optimized images |
| KTX2 | Compressed GPU textures — candidate |

The AssetManager shall progressively support:

- Asynchronous asset loading.
- Asset caching.
- Loading progress.
- Loading error handling.
- Resource reuse.
- Model normalization.
- Asset disposal.
- Asset metadata.

External assets shall be reviewed for licensing compatibility.

## 21. Container Visualization

Container visualization shall support standardized container categories.

Initial reference dimensions:

| Container Type | Length | Width | Height |
|---|---:|---:|---:|
| 20ft Standard | 6.058 m | 2.438 m | 2.591 m |
| 40ft Standard | 12.192 m | 2.438 m | 2.591 m |
| 40ft High Cube | 12.192 m | 2.438 m | 2.896 m |
| 45ft High Cube | 13.716 m | 2.438 m | 2.896 m |

These dimensions represent nominal external reference dimensions.

Additional container types and equipment-specific tolerances shall be validated against applicable specifications.

Container visualization may support:

- Container size.
- Container type.
- Operator color.
- Loaded or empty status.
- Reefer identification.
- Hazardous cargo identification.
- Selected container highlighting.
- Operational status highlighting.

Operational attributes shall originate from domain state projections.

## 22. Container Instancing

Large container inventories shall use optimized rendering techniques.

Three.js InstancedMesh shall be evaluated as the primary rendering mechanism for repeated container geometry.

Instances may be grouped by:

- Container size.
- Geometry.
- Material.
- Visual category.
- Spatial region.

The rendering system shall maintain a mapping between operational container identifiers and graphical instance identifiers.

Instance mappings shall remain consistent when containers are transferred, removed or repositioned.

Selected containers may use dedicated highlighting mechanisms without modifying authoritative inventory state.

## 23. Equipment Model Architecture

Equipment models shall use hierarchical graphical structures.

Potential model categories:

- Ship-to-Shore Crane.
- Rubber-Tyred Gantry Crane.
- Rail-Mounted Gantry Crane.
- Terminal Truck.
- Automated Guided Vehicle.
- Reach Stacker.
- Empty Container Handler.

Each equipment model shall define:

- Root graphical object.
- Static geometry.
- Movable components.
- Local coordinate references.
- Configurable dimensions.
- Graphical materials.
- Animation interfaces.
- Selection metadata.
- Resource ownership.

Equipment models shall remain independent of operational state machines.

## 24. STS Graphical Model

The STS graphical model may contain:

```text
STSModel
├── Root
├── GantryStructure
├── MainBeams
├── WatersideBoom
├── LandsideStructure
├── Trolley
├── HoistSystem
├── Spreader
├── Cabin
├── MachineryHouse
└── Bogies
```

Movable graphical components may include:

- Gantry.
- Trolley.
- Spreader.
- Hoist representation.
- Boom.

Graphical component positions shall be derived from simulation state or demonstration animation parameters.

## 25. RTG Graphical Model

The RTG graphical model may contain:

```text
RTGModel
├── Root
├── GantryStructure
├── MainBeam
├── SupportingLegs
├── WheelAssemblies
├── Trolley
├── HoistSystem
├── Spreader
├── Cabin
└── MachineryComponents
```

Movable graphical components may include:

- Gantry position.
- Trolley position.
- Spreader elevation.
- Wheel rotation.
- Equipment orientation.

The graphical model shall not independently determine operational job completion.

## 26. Terminal Truck Graphical Model

The terminal truck graphical model may contain:

```text
TruckModel
├── Root
├── Tractor
│   ├── Cabin
│   ├── Chassis
│   └── Wheels
└── Trailer
    ├── TrailerFrame
    ├── Wheels
    └── ContainerMount
```

The model shall support configurable orientation and graphical movement.

Future implementations may support articulated vehicle visualization.

## 27. Vessel Graphical Model

The vessel visualization architecture shall progressively support:

- Vessel hull.
- Superstructure.
- Deck geometry.
- Vessel bays.
- Container positions.
- Hatch covers.
- Vessel identification.
- Configurable vessel dimensions.

The vessel bay representation shall maintain compatibility with the operational vessel inventory model.

Graphical container positions shall be derived from validated vessel slot definitions.

## 28. Graphical Model Registry

The ModelRegistry shall associate operational entity identifiers with graphical representations.

Potential responsibilities:

- Register graphical models.
- Retrieve graphical models.
- Remove graphical models.
- Maintain entity-to-object mappings.
- Maintain instance mappings.
- Support graphical visibility.
- Support selection.
- Coordinate resource ownership.

Operational entities shall not contain Three.js object references.

The registry shall remain within the rendering architecture.

## 29. Materials Architecture

The rendering architecture shall use reusable material definitions.

Initial material categories may include:

- Concrete.
- Asphalt.
- Water.
- Painted steel.
- Structural steel.
- Container surfaces.
- Glass.
- Rubber.
- Operational markings.

Physically based materials may be used where appropriate.

Material complexity shall remain proportional to graphical requirements and performance constraints.

Repeated objects should reuse compatible materials.

## 30. Animation Architecture

The animation architecture shall represent operational state transitions visually.

Animation categories:

- Equipment translation.
- Equipment rotation.
- Trolley movement.
- Spreader elevation.
- Container transfer.
- Vehicle movement.
- Wheel rotation.
- Vessel movement.
- Camera transitions.

Operational movement duration shall originate from the simulation engine.

The rendering layer shall interpolate graphical state between authoritative simulation timestamps.

Graphical animation completion shall not automatically imply operational event completion.

## 31. Simulation State Interpolation

The rendering layer shall consume state projections containing sufficient movement information.

Proposed graphical movement contract:

```typescript
export interface RenderMovement {
  readonly entityId: string
  readonly startTimeMs: number
  readonly endTimeMs: number
  readonly startPosition: {
    readonly x: number
    readonly y: number
    readonly z: number
  }
  readonly endPosition: {
    readonly x: number
    readonly y: number
    readonly z: number
  }
}
```

The rendering layer may calculate intermediate graphical positions according to the applicable movement model.

Interpolation shall account for:

- Simulation pause.
- Simulation speed changes.
- Movement completion.
- State updates.
- Scenario reset.
- Snapshot restoration.

The rendering layer shall not introduce operational state changes through interpolation.

## 32. Rendering Loop

The rendering loop shall coordinate graphical frame execution.

Conceptual responsibilities:

1. Obtain the current presentation timestamp.
2. Consume applicable simulation state projections.
3. Update graphical interpolation.
4. Update camera controls.
5. Update graphical animations.
6. Execute rendering.
7. Collect rendering diagnostics.

The rendering loop shall remain independent of authoritative event scheduling.

A single controlled rendering loop shall be preferred for each active viewport.

Rendering callbacks shall be cancelled when the viewport is destroyed.

## 33. Object Selection

Object selection shall initially use Three.js Raycaster.

Selectable entities may include:

- Containers.
- Equipment.
- Vessels.
- Yard blocks.
- Yard slots.
- Gate infrastructure.
- Operational resources.

Selection shall resolve graphical objects or instance identifiers into operational entity identifiers.

Selection shall support:

- Highlighting.
- Information panels.
- Equipment tracking.
- Operational inspection.
- Contextual application commands.

Selection alone shall not modify operational state.

## 34. Operational Overlays

The graphical environment may support operational information overlays.

Potential overlays:

- Equipment identifiers.
- Container identifiers.
- Equipment operational state.
- Job identifiers.
- Yard block identifiers.
- Traffic routes.
- Resource availability.
- Queue lengths.
- Operational alerts.

Overlay visibility shall remain configurable.

The architecture may evaluate HTML overlays, CSS-based renderers or optimized graphical labels according to performance requirements.

## 35. Level of Detail

Level of Detail techniques shall be evaluated for complex graphical models.

Potential detail levels:

| Level | Purpose |
|---|---|
| LOD 0 | Detailed close-range representation |
| LOD 1 | Standard operational representation |
| LOD 2 | Simplified distant representation |
| LOD 3 | Minimal overview representation |

LOD selection may consider camera distance, projected object size and rendering quality configuration.

Transitions shall not modify operational state.

## 36. Rendering Optimization

The rendering architecture shall progressively evaluate:

- Instanced rendering.
- Frustum culling.
- Geometry reuse.
- Material reuse.
- Texture reuse.
- Spatial grouping.
- Level of Detail.
- Selective shadows.
- Reduced object allocation.
- Configurable pixel ratio.
- Efficient state projections.
- Selective graphical updates.
- Asset compression.

Optimization shall be supported by representative measurements.

## 37. Rendering Quality Profiles

The application may provide configurable graphical quality profiles.

| Feature | Low | Medium | High | Ultra |
|---|---|---|---|---|
| Shadows | Disabled | Limited | Enabled | Enhanced |
| Antialiasing | Optional | Enabled | Enabled | Enhanced |
| Pixel Ratio | Reduced | Standard | Configurable | Configurable |
| Model Detail | Simplified | Standard | Detailed | Detailed |
| Textures | Reduced | Standard | High | High |
| Environment Effects | Minimal | Basic | Enhanced | Advanced |

These profiles represent proposed configurations.

Their final implementation shall depend on measured rendering performance and supported browser capabilities.

## 38. GPU Resource Management

Graphical resources shall have explicit lifecycle management.

Managed resources may include:

- Geometries.
- Materials.
- Textures.
- Render targets.
- Instanced meshes.
- External model resources.
- Renderer resources.

Shared resources shall not be disposed while still referenced by active graphical objects.

Resource ownership may be implemented through centralized caching, reference counting or explicit lifecycle management.

Scene removal alone shall not be considered sufficient GPU resource disposal.

## 39. Viewport Lifecycle

The simulation viewport shall manage rendering initialization and cleanup.

Initialization activities:

- Create the rendering context.
- Initialize the scene.
- Initialize the camera.
- Initialize lighting.
- Configure navigation controls.
- Register graphical resources.
- Start the rendering loop.

Cleanup activities:

- Stop the rendering loop.
- Remove event listeners.
- Dispose of navigation controls.
- Release owned graphical resources.
- Dispose of the renderer.
- Remove associated DOM elements.

The viewport shall support controlled recreation without accumulating obsolete graphical resources.

## 40. Browser Compatibility

The initial graphical environment shall target modern desktop browsers supporting WebGL 2.

Compatibility validation shall consider:

- Browser version.
- Graphics API support.
- GPU capabilities.
- Available memory.
- Display resolution.
- Graphics driver behavior.

Unsupported environments shall receive meaningful diagnostic information.

Mobile and tablet rendering capabilities may be evaluated separately.

## 41. Graphics Context Recovery

The application shall progressively support detection of graphical context loss.

Recovery strategies may include:

- Suspend rendering.
- Notify the user.
- Reinitialize graphical resources.
- Restore graphical state projections.
- Resume rendering when possible.

Authoritative simulation state shall remain independent of graphical context availability.

The application shall define whether simulation execution continues or pauses during graphical recovery.

## 42. Rendering Performance Metrics

The rendering architecture shall support measurable performance diagnostics.

Potential metrics:

| Metric | Responsibility |
|---|---|
| FPS | Frames rendered per second |
| Frame Time | Rendering duration per frame |
| Draw Calls | Graphical draw operations |
| Triangle Count | Rendered geometric complexity |
| Geometry Count | Tracked graphical geometries |
| Texture Count | Tracked graphical textures |
| Visible Objects | Visible scene entities |
| Instance Count | Instanced graphical objects |
| Initialization Time | Viewport startup duration |
| Asset Loading Time | External resource loading duration |

GPU memory consumption may be estimated where reliable platform information is available.

Performance metrics shall distinguish graphical rendering performance from operational simulation performance.

## 43. Performance Benchmark Strategy

Representative rendering benchmarks shall be established.

Proposed benchmark scenarios:

| Scenario | Containers | STS | RTG | Trucks |
|---|---:|---:|---:|---:|
| Small | 1,000 | 2 | 4 | 10 |
| Medium | 10,000 | 4 | 12 | 30 |
| Large | 30,000 | 8 | 30 | 80 |
| Extended | 100,000 | 12 | 60 | 150 |

These scenarios represent proposed benchmark workloads.

They do not represent validated rendering capacity.

Benchmark results shall record:

- Hardware configuration.
- Browser version.
- Display resolution.
- Rendering quality.
- Average frame duration.
- Frame duration percentiles.
- Draw calls.
- Memory indicators.
- Initialization duration.

Performance targets shall be established after baseline measurements.

## 44. Application Integration

The rendering architecture shall integrate with Nuxt and Vue through dedicated application components and composables.

Proposed integration components:

- SimulationViewport.vue.
- SimulationControls.vue.
- CameraControls.vue.
- EquipmentPanel.vue.
- ContainerPanel.vue.
- RenderingDiagnostics.vue.
- useRenderer.ts.
- useSimulation.ts.
- useCamera.ts.

Three.js objects should remain outside deeply reactive application state.

Application stores shall maintain presentation preferences and operational state projections.

## 45. Proposed Repository Structure

```text
app/
├── components/
│   ├── simulator/
│   │   ├── SimulationViewport.vue
│   │   ├── SimulationControls.vue
│   │   └── RenderingDiagnostics.vue
│   ├── equipment/
│   └── controls/
├── composables/
└── stores/

models/
├── core/
│   ├── RenderingController.ts
│   ├── RendererManager.ts
│   ├── SceneManager.ts
│   ├── CameraManager.ts
│   ├── LightingManager.ts
│   └── RenderLoop.ts
├── environment/
├── infrastructure/
├── container/
├── vessel/
├── sts/
├── rtg/
├── truck/
├── gate/
├── materials/
├── assets/
├── animation/
├── interaction/
└── performance/

public/
├── models/
├── textures/
└── sounds/
```

Additional directories and files shall be introduced incrementally.

The existing repository organization shall be preserved where applicable.

## 46. Testing Strategy

The rendering architecture shall support appropriate automated and manual validation.

Testing categories:

- Coordinate transformation tests.
- Geometry dimension tests.
- Graphical model configuration tests.
- Entity-to-model mapping tests.
- Instance mapping tests.
- Interpolation tests.
- Resource lifecycle tests.
- Camera configuration tests.
- Browser integration tests.
- Visual regression tests.
- Rendering performance benchmarks.

Pure graphical calculations should be testable without requiring an active browser rendering context.

Browser-dependent behavior shall be validated through appropriate browser testing.

## 47. Implementation Strategy

### Phase 1 — Rendering Foundation

- Renderer initialization.
- Scene initialization.
- Camera initialization.
- OrbitControls.
- Lighting.
- Ground plane.
- Coordinate references.
- Viewport resizing.
- Rendering loop.
- Resource cleanup.

### Phase 2 — Terminal Infrastructure

- Ocean.
- Quay.
- Berths.
- Roads.
- Yard blocks.
- Yard slots.
- Gate infrastructure.

### Phase 3 — Container Visualization

- Standard container geometry.
- Container materials.
- Container positioning.
- Container stacking.
- Container instancing.
- Container selection.

### Phase 4 — Equipment Visualization

- Equipment model framework.
- STS graphical model.
- RTG graphical model.
- Terminal truck graphical model.
- Equipment animation interfaces.

### Phase 5 — Operational Integration

- Simulation state projections.
- Graphical interpolation.
- Operational container transfers.
- Equipment tracking.
- Operational overlays.

### Phase 6 — Advanced Rendering

- Level of Detail.
- Advanced graphical optimization.
- External graphical assets.
- Environmental lighting.
- Digital twin visualization.
- WebGPU evaluation.

## 48. Consequences

### 48.1 Positive Consequences

- Browser-based three-dimensional visualization.
- Independent operational simulation architecture.
- Configurable terminal geometry.
- Modular equipment models.
- Reusable graphical resources.
- Flexible camera management.
- Large inventory optimization potential.
- Incremental graphical development.
- Support for future digital twin capabilities.

### 48.2 Negative Consequences

- Custom rendering infrastructure development.
- Explicit GPU resource management requirements.
- Browser compatibility limitations.
- Graphical optimization requirements.
- Additional equipment modeling effort.
- Dependence on client hardware capabilities.
- External asset management responsibilities.

### 48.3 Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Low frame rate | Rendering benchmarks and optimization |
| Excessive draw calls | Instanced rendering and resource reuse |
| GPU memory growth | Explicit resource lifecycle management |
| Browser incompatibility | Capability detection |
| Incorrect graphical scale | Engineering unit standards |
| Simulation and rendering coupling | Independent architectural layers |
| Incorrect equipment animation | Validated state projections |
| Large scene complexity | Spatial grouping and LOD |
| Asset loading failures | Asset management and fallback models |
| Graphical context loss | Recovery procedures |
| External asset licensing issues | Asset inventory and licensing review |

## 49. Acceptance Criteria

| ID | Acceptance Criterion | Initial Status |
|---|---|---|
| AC-001 | Three.js dependency available | Validated |
| AC-002 | Rendering viewport initializes | Pending |
| AC-003 | WebGL 2 renderer initializes | Pending |
| AC-004 | Scene initializes successfully | Pending |
| AC-005 | Perspective camera operates | Pending |
| AC-006 | OrbitControls operates | Pending |
| AC-007 | Lighting initializes | Pending |
| AC-008 | Viewport resizing operates | Pending |
| AC-009 | Rendering loop operates | Pending |
| AC-010 | Graphical resources are released correctly | Pending |
| AC-011 | Engineering scale is validated | Pending |
| AC-012 | Terminal infrastructure renders | Pending |
| AC-013 | Container models render | Pending |
| AC-014 | Container instancing operates | Pending |
| AC-015 | Equipment models render | Pending |
| AC-016 | Object selection operates | Pending |
| AC-017 | Equipment animation operates | Pending |
| AC-018 | Simulation state interpolation operates | Pending |
| AC-019 | Rendering independence is validated | Pending |
| AC-020 | Rendering benchmarks are established | Pending |

Acceptance status shall be maintained according to actual implementation and validation evidence.

## 50. Architecture Review Triggers

This decision shall be reviewed if:

- Rendering performance fails validated requirements.
- Browser compatibility becomes insufficient.
- Client hardware requirements become unacceptable.
- Graphical fidelity requirements increase substantially.
- Large terminal scenarios exceed rendering capacity.
- WebGPU provides demonstrable architectural benefits.
- External rendering technologies provide significant advantages.
- Graphical resource management becomes operationally inefficient.
- Digital twin requirements introduce incompatible visualization needs.

Significant changes to the rendering technology shall require a new Architecture Decision Record.

## 51. Related Documents

- [Project Overview](../architecture/01-project-overview.md)
- [Software Architecture](../architecture/02-software-architecture.md)
- [Architecture Principles](../architecture/03-architecture-principles.md)
- [Repository Structure](../architecture/04-repository-structure.md)
- [Technology Stack](../architecture/05-technology-stack.md)
- [Development Standards](../architecture/06-development-standards.md)
- [ADR-001 — Technology Stack](ADR-001-technology-stack.md)
- [ADR-005 — Simulation Engine](ADR-005-simulation-engine.md)
- [Simulation Engine](../simulation/simulation-engine.md)
- [Terminal Model](../simulation/terminal-model.md)
- [Equipment Model](../simulation/equipment-model.md)

## 52. Decision Summary

RPTS shall adopt Three.js as its primary three-dimensional rendering technology.

The graphical architecture shall support configurable terminal infrastructure, modular equipment models, optimized container visualization, interactive navigation and simulation state interpolation.

The rendering engine shall remain independent of authoritative operational simulation logic.

This architectural decision establishes the graphical foundation for terminal simulation, operational visualization, training, planning, analytics and future digital twin capabilities.

---

RAFTEC Tecnologia

RAFTEC Port Terminal Simulator — RPTS

Architecture Decision Record — ADR-006
