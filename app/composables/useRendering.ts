import {

  shallowRef,

  markRaw,

  computed,

  onScopeDispose

} from 'vue'

import { storeToRefs } from 'pinia'

import {
  useRenderingStore
} from '../stores/rendering'

import {
  RenderingController
} from '../../models/core/RenderingController'

import type {
  RenderingControllerConfiguration,
  RenderingControllerEvent
} from '../../models/types/RenderingControllerTypes'

import type {
  CameraMode,
  CameraPreset
} from '../../models/types/CameraTypes'

import type {
  LightingProfile
} from '../../models/types/LightingTypes'

import type {
  SelectionMode
} from '../../models/types/InteractionTypes'


export function useRendering() {

  const store = useRenderingStore()

  const controller =
    shallowRef<RenderingController | null>(null)

  const objectRevision = shallowRef(0)

  let unsubscribe: (() => void) | null = null


  // =====================================================
  // REACTIVE STATE
  // =====================================================

  const {

    lifecycleState,

    initialized,

    running,

    viewport,

    camera,

    lighting,

    controls,

    gridVisible,

    axesVisible,

    groundVisible,

    selectedIds,

    selectedCount,

    hoveredId,

    fps,

    averageFps,

    frameTimeMs,

    drawCalls,

    triangles,

    sceneObjects,

    registeredObjects,

    cachedMaterials,

    cachedGeometries,

    geometryBufferMiB,

    performanceClassification,

    performance,

    events,

    error,

    hasError

  } = storeToRefs(store)


  const ready = computed(() => {

    return initialized.value && !hasError.value

  })


  // =====================================================
  // CONTROLLER ACCESS
  // =====================================================

  function getController(): RenderingController {

    if (!controller.value) {

      throw new Error(
        'RenderingController is not available.'
      )

    }

    return controller.value

  }


  // =====================================================
  // STATE SYNCHRONIZATION
  // =====================================================

  function synchronizeState(): void {

    if (!controller.value) return

    store.updateSnapshot(

      controller.value.getState()

    )

  }


  function handleControllerEvent(
    event: RenderingControllerEvent
  ): void {

    store.handleControllerEvent(event)

    // Performance events already contain a snapshot.
    // Avoid an additional full state collection.

    if (event.type === 'PERFORMANCE_UPDATED') {

      return

    }

    synchronizeState()

  }


  // =====================================================
  // INITIALIZATION
  // =====================================================

  function initialize(

    container: HTMLElement,

    configuration:
      Partial<RenderingControllerConfiguration> = {}

  ): RenderingController {

    if (typeof window === 'undefined') {

      throw new Error(
        'Rendering requires a browser environment.'
      )

    }

    if (controller.value) {

      throw new Error(
        'RenderingController is already available.'
      )

    }

    store.resetRendering()

    const instance = markRaw(

      new RenderingController(configuration)

    )

    controller.value = instance

    unsubscribe = instance.subscribe(

      handleControllerEvent

    )

    try {

      instance.initialize(container)

      synchronizeState()

      return instance

    } catch (error) {

      const failure = instance.getState().error

      unsubscribe?.()

      unsubscribe = null

      instance.dispose()

      controller.value = null

      store.updateSnapshot(instance.getState())

      store.setError({

        message: failure?.message ??

          (
            error instanceof Error
              ? error.message
              : String(error)
          ),

        source: failure?.source ?? 'useRendering',

        timestamp: failure?.timestamp ?? Date.now()

      })

      throw error

    }

  }


  // =====================================================
  // LIFECYCLE
  // =====================================================

  function start(): void {

    getController().start()

    synchronizeState()

  }


  function pause(): void {

    getController().pause()

    synchronizeState()

  }


  function resume(): void {

    getController().resume()

    synchronizeState()

  }


  function stop(): void {

    getController().stop()

    synchronizeState()

  }


  function renderOnce(): void {

    getController().renderOnce()

    synchronizeState()

  }


  // =====================================================
  // VIEWPORT
  // =====================================================

  function resize(
    width: number,
    height: number
  ): void {

    getController().resize(width, height)

    synchronizeState()

  }


  // =====================================================
  // CAMERA
  // =====================================================

  function setCameraMode(mode: CameraMode): void {

    getController().setCameraMode(mode)

    synchronizeState()

  }


  function setCameraPreset(preset: CameraPreset): void {

    getController().setCameraPreset(preset)

    synchronizeState()

  }


  // =====================================================
  // LIGHTING
  // =====================================================

  function setLightingProfile(
    profile: LightingProfile
  ): void {

    getController().setLightingProfile(profile)

    synchronizeState()

  }


  function setShadowsEnabled(enabled: boolean): void {

    getController().setShadowsEnabled(enabled)

    synchronizeState()

  }


  // =====================================================
  // ENVIRONMENT
  // =====================================================

  function setGridVisible(visible: boolean): void {

    getController().setGridVisible(visible)

    synchronizeState()

  }


  function toggleGrid(): void {

    getController().toggleGrid()

    synchronizeState()

  }


  function setAxesVisible(visible: boolean): void {

    getController().setAxesVisible(visible)

    synchronizeState()

  }


  function toggleAxes(): void {

    getController().toggleAxes()

    synchronizeState()

  }


  function setGroundVisible(visible: boolean): void {

    getController().setGroundVisible(visible)

    synchronizeState()

  }


  // =====================================================
  // OBJECT SELECTION
  // =====================================================

  function selectObject(

    id: string,

    mode: SelectionMode = 'REPLACE'

  ): boolean {

    const result = getController().selectObject(id, mode)

    synchronizeState()

    return result

  }


  function clearSelection(): boolean {

    const result = getController().clearSelection()

    synchronizeState()

    return result

  }


  // =====================================================
  // OBJECT REGISTRY
  // =====================================================

  function getObjects() {

    if (!controller.value?.isInitialized()) {

      return []

    }

    return controller.value
      .getObjectRegistry()
      .getAll()
      .map(record => ({

        id: record.id,

        uuid: record.uuid,

        name: record.name,

        category: record.category,

        type: record.type,

        entityId: record.entityId,

        geometryId: record.geometryId,

        materialId: record.materialId,

        selectable: record.selectable,

        visible: record.visible,

        metadata: { ...record.metadata }

      }))

  }


  function getObjectProperties(id: string) {

    if (!controller.value?.isInitialized()) {

      return null

    }

    const registry =
      controller.value.getObjectRegistry()

    if (!registry.has(id)) return null

    const record = registry.get(id)

    const transformation =
      registry.getTransformation(id)

    return {

      id: record.id,

      uuid: record.uuid,

      name: record.name,

      category: record.category,

      type: record.type,

      entityId: record.entityId,

      geometryId: record.geometryId,

      materialId: record.materialId,

      selectable: record.selectable,

      visible: record.visible,

      metadata: { ...record.metadata },

      position: transformation.position,

      rotation: transformation.rotation,

      scale: transformation.scale

    }

  }

  function setObjectVisible(
    id: string,
    visible: boolean
  ): void {

  const instance = getController()

  instance
    .getObjectRegistry()
    .setVisible(id, visible)

  objectRevision.value++

  instance.getInteractionManager().update()

  instance.renderOnce()

  synchronizeState()

}

  // =====================================================
  // PERFORMANCE
  // =====================================================

  function getPerformanceHistory() {

    if (!controller.value?.isInitialized()) {

      return []

    }

    return controller.value
      .getPerformanceMonitor()
      .getHistory()

  }


  function getStatistics() {

    return getController().getStatistics()

  }


  // =====================================================
  // CONSOLE
  // =====================================================

  function clearEvents(): void {

    store.clearEvents()

  }


  // =====================================================
  // RESOURCE DISPOSAL
  // =====================================================

  function dispose(): void {

    const instance = controller.value

    if (!instance) return

    unsubscribe?.()

    unsubscribe = null

    try {

      instance.dispose()

    } finally {

      controller.value = null

      store.updateSnapshot(instance.getState())

    }

  }


  onScopeDispose(dispose)


  // =====================================================
  // PUBLIC API
  // =====================================================

  return {

    // State

    ready,

    lifecycleState,

    initialized,

    running,

    viewport,

    camera,

    lighting,

    controls,

    gridVisible,

    axesVisible,

    groundVisible,

    selectedIds,

    selectedCount,

    hoveredId,

    fps,

    averageFps,

    frameTimeMs,

    drawCalls,

    triangles,

    sceneObjects,

    registeredObjects,

    cachedMaterials,

    cachedGeometries,

    geometryBufferMiB,

    performanceClassification,

    performance,

    events,

    error,

    hasError,


    // Controller

    initialize,

    getController,

    synchronizeState,

    dispose,


    // Lifecycle

    start,

    pause,

    resume,

    stop,

    renderOnce,


    // Viewport

    resize,


    // Camera

    setCameraMode,

    setCameraPreset,


    // Lighting

    setLightingProfile,

    setShadowsEnabled,


    // Environment

    setGridVisible,

    toggleGrid,

    setAxesVisible,

    toggleAxes,

    setGroundVisible,


    // Selection

    selectObject,

    clearSelection,


    // Objects

    objectRevision,
    
    getObjects,

    getObjectProperties,

    setObjectVisible,


    // Performance

    getPerformanceHistory,

    getStatistics,


    // Console

    clearEvents

  }

}


export type RenderingContext =
  ReturnType<typeof useRendering>
