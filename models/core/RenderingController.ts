import { RendererManager } from './RendererManager'
import { SceneManager } from './SceneManager'
import { CameraManager } from './CameraManager'
import { LightingManager } from './LightingManager'
import { RenderLoop } from './RenderLoop'
import { ControlsManager } from './ControlsManager'

import { GroundPlane } from '../environment/GroundPlane'
import { GridSystem } from '../environment/GridSystem'
import { WorldAxes } from '../environment/WorldAxes'

import { MaterialLibrary } from '../materials/MaterialLibrary'
import { GeometryLibrary } from '../geometries/GeometryLibrary'
import { ObjectRegistry } from '../registry/ObjectRegistry'
import { InteractionManager } from '../interaction/InteractionManager'
import { PerformanceMonitor } from '../performance/PerformanceMonitor'

import {
  createControllerConfiguration
} from '../../config/rendering/default-controller'

import type {
  RenderingState
} from '../types/RenderingTypes'

import type {
  CameraMode,
  CameraPreset
} from '../types/CameraTypes'

import type {
  LightingProfile
} from '../types/LightingTypes'

import type {
  RenderFrame
} from '../types/RenderLoopTypes'

import type {
  SelectionMode
} from '../types/InteractionTypes'

import type {
  RenderingControllerConfiguration,
  RenderingControllerState,
  RenderingControllerStatistics,
  RenderingControllerError,
  RenderingControllerEvent,
  RenderingControllerEventType,
  RenderingControllerEventListener
} from '../types/RenderingControllerTypes'

import {
  DemonstrationScene
} from '../scenarios/DemonstrationScene'

export class RenderingController {

  private state: RenderingState = 'CREATED'

  private initialized = false

  private container: HTMLElement | null = null

  private resizeObserver: ResizeObserver | null = null

  private error: RenderingControllerError | null = null

  private lastFrameTimestamp: number | null = null

  private lastStatisticsTimestamp: number | null = null

  private listeners =
    new Set<RenderingControllerEventListener>()

  private cleanupCallbacks: Array<() => void> = []

  private readonly configuration:
    Readonly<RenderingControllerConfiguration>


  // =====================================================
  // CORE MANAGERS
  // =====================================================

  private readonly rendererManager = new RendererManager()

  private readonly sceneManager = new SceneManager()

  private readonly cameraManager = new CameraManager()

  private readonly lightingManager = new LightingManager()

  private readonly renderLoop = new RenderLoop()

  private readonly controlsManager = new ControlsManager()


  // =====================================================
  // ENVIRONMENT
  // =====================================================

  private readonly groundPlane = new GroundPlane()

  private readonly gridSystem = new GridSystem()

  private readonly worldAxes = new WorldAxes()


  // =====================================================
  // RESOURCES
  // =====================================================

  private readonly materialLibrary = new MaterialLibrary()

  private readonly geometryLibrary = new GeometryLibrary()

  private readonly objectRegistry = new ObjectRegistry()

  private readonly demonstrationScene = new DemonstrationScene(this.sceneManager,this.materialLibrary,this.geometryLibrary,this.objectRegistry)


  // =====================================================
  // INTERACTION AND PERFORMANCE
  // =====================================================

  private readonly interactionManager: InteractionManager

  private readonly performanceMonitor: PerformanceMonitor


  constructor(
    configuration: Partial<RenderingControllerConfiguration> = {}
  ) {

    this.configuration =
      createControllerConfiguration(configuration)

    this.interactionManager = new InteractionManager({

      enabled: this.configuration.interactionEnabled

    })

    this.performanceMonitor = new PerformanceMonitor({

      enabled: this.configuration.performanceEnabled,

      updateIntervalMs:
        this.configuration.statisticsIntervalMs

    })

  }


  // =====================================================
  // INITIALIZATION
  // =====================================================

  
public initialize(container: HTMLElement): void {

    if (this.state !== 'CREATED') {

      throw new Error(
        `Cannot initialize controller in state ${this.state}.`
      )

    }

    this.container = container

    this.setState('INITIALIZING')

    try {

      this.initializeCore()

      this.initializeResources()

      this.initializeEnvironment()
    
      this.initializeDemonstrationScene()
  
      this.initializeControls()

      this.initializeInteraction()

      this.initializePerformance()

      this.initializeRenderLoop()

      if (this.configuration.autoResize) {

        this.initializeResizeObserver()

      }

      this.initialized = true

      this.setState('READY')

      this.emit('INITIALIZED')

      this.renderOnce()

      if (this.configuration.autoStart) {

        this.start()

      }

    } catch (error) {

      this.handleError(error, 'Initialization')

      this.releaseResources()

      throw error

    }

  }

  private initializeDemonstrationScene(): void {

  if (!this.configuration.demonstrationSceneEnabled) {

    return

  }

  this.demonstrationScene.initialize()

}

  private initializeCore(): void {

    const container = this.container!

    this.sceneManager.initialize()

    this.rendererManager.initialize(container)

    const dimensions =
      this.rendererManager.getDimensions()

    this.cameraManager.initialize(

      dimensions.width,

      dimensions.height

    )

    this.cameraManager.setTarget({

      x: 600,

      y: 0,

      z: 300

    })

    this.cameraManager.setPosition({

      x: 1400,

      y: 900,

      z: 1200

    })

    this.lightingManager.initialize(

      this.sceneManager.getGroup('lighting')

    )

  }


  private initializeResources(): void {

    this.materialLibrary.initialize()

    this.geometryLibrary.initialize()

    this.objectRegistry.initialize()

  }


  private initializeEnvironment(): void {

    if (this.configuration.environmentEnabled) {

      this.groundPlane.initialize(

        this.sceneManager.getGroup('environment')

      )

    }

    this.gridSystem.initialize(

      this.sceneManager.getGroup('helpers')

    )

    this.gridSystem.setVisible(

      this.configuration.gridEnabled

    )

    this.worldAxes.initialize(

      this.sceneManager.getGroup('helpers')

    )

    this.worldAxes.setVisible(

      this.configuration.axesEnabled

    )

  }


  private initializeControls(): void {

    const canvas = this.rendererManager.getCanvas()

    canvas.tabIndex = 0

    this.controlsManager.initialize(

      this.cameraManager.getActiveCamera(),

      canvas,

      this.cameraManager.getTarget()

    )

  }


  private initializeInteraction(): void {

    this.interactionManager.initialize(

      this.objectRegistry,

      this.cameraManager.getActiveCamera(),

      this.sceneManager.getGroup('selection'),

      this.rendererManager.getCanvas()

    )

    const unsubscribe =
      this.interactionManager.subscribe(event => {

        this.emit(event.type, event)

        this.renderIfIdle()

      })

    this.cleanupCallbacks.push(unsubscribe)

  }


  private initializePerformance(): void {

    this.performanceMonitor.initialize()

    const unsubscribe =
      this.performanceMonitor.subscribe(snapshot => {

        this.emit('PERFORMANCE_UPDATED', snapshot)

      })

    this.cleanupCallbacks.push(unsubscribe)

  }


  private initializeRenderLoop(): void {

    this.renderLoop.setFrameCallback(frame => {

      this.renderFrame(frame)

    })

    this.renderLoop.setErrorCallback(error => {

      this.handleError(error, 'RenderLoop')

    })

  }


  private initializeResizeObserver(): void {

    if (
      typeof ResizeObserver === 'undefined' ||
      !this.container
    ) return

    this.resizeObserver = new ResizeObserver(entries => {

      const entry = entries[0]

      if (!entry || !this.initialized) return

      const width = Math.floor(entry.contentRect.width)

      const height = Math.floor(entry.contentRect.height)

      if (width > 0 && height > 0) {

        this.resize(width, height)

      }

    })

    this.resizeObserver.observe(this.container)

  }


  // =====================================================
  // RENDERING PIPELINE
  // =====================================================

  private renderFrame(frame: RenderFrame): void {

    if (!this.initialized) return

    this.controlsManager.update(frame.deltaTime)

    this.interactionManager.update()

    this.rendererManager.render(

      this.sceneManager.getScene(),

      this.cameraManager.getActiveCamera()

    )

    this.performanceMonitor.updateRendererMetrics(

      this.rendererManager.getStatistics()

    )

    if (

      this.lastStatisticsTimestamp === null ||

      frame.timestamp - this.lastStatisticsTimestamp >=
        this.configuration.statisticsIntervalMs

    ) {

      this.collectStatistics()

      this.lastStatisticsTimestamp = frame.timestamp

    }

    const previousTimestamp = this.lastFrameTimestamp

    this.lastFrameTimestamp = frame.timestamp

    if (previousTimestamp !== null) {

      const frameTimeMs =
        frame.timestamp - previousTimestamp

      if (frameTimeMs > 0) {

        this.performanceMonitor.recordFrame({

          timestamp: frame.timestamp,

          frameTimeMs

        })

      }

    }

  }


  public renderOnce(): void {

    this.ensureInitialized()

    this.controlsManager.update()

    this.interactionManager.update()

    this.rendererManager.render(

      this.sceneManager.getScene(),

      this.cameraManager.getActiveCamera()

    )

    this.performanceMonitor.updateRendererMetrics(

      this.rendererManager.getStatistics()

    )

    this.collectStatistics()

  }


  private renderIfIdle(): void {

    if (

      this.initialized &&

      (
        this.state === 'READY' ||
        this.state === 'PAUSED' ||
        this.state === 'STOPPED'
      )

    ) {

      this.renderOnce()

    }

  }


  // =====================================================
  // LIFECYCLE MANAGEMENT
  // =====================================================

  public start(): void {

    this.ensureInitialized()

    if (this.state === 'RUNNING') return

    if (
      this.state !== 'READY' &&
      this.state !== 'STOPPED'
    ) {

      throw new Error(
        `Cannot start rendering in state ${this.state}.`
      )

    }

    this.lastFrameTimestamp = null

    this.lastStatisticsTimestamp = null

    this.renderLoop.start()

    this.setState('RUNNING')

    this.emit('STARTED')

  }


  public pause(): void {

    this.ensureInitialized()

    if (this.state !== 'RUNNING') return

    this.renderLoop.pause()

    this.lastFrameTimestamp = null

    this.setState('PAUSED')

    this.emit('PAUSED')

  }


  public resume(): void {

    this.ensureInitialized()

    if (this.state !== 'PAUSED') return

    this.lastFrameTimestamp = null

    this.lastStatisticsTimestamp = null

    this.renderLoop.resume()

    this.setState('RUNNING')

    this.emit('RESUMED')

  }


  public stop(): void {

    this.ensureInitialized()

    if (this.state === 'STOPPED') return

    if (
      this.state !== 'RUNNING' &&
      this.state !== 'PAUSED' &&
      this.state !== 'READY'
    ) return

    this.renderLoop.stop()

    this.lastFrameTimestamp = null

    this.setState('STOPPED')

    this.emit('STOPPED')

  }


  private setState(state: RenderingState): void {

    if (this.state === state) return

    const previousState = this.state

    this.state = state

    this.emit('STATE_CHANGED', {

      previousState,

      currentState: state

    })

  }


  private ensureInitialized(): void {

    if (!this.initialized) {

      throw new Error(
        'RenderingController is not initialized.'
      )

    }

    if (
      this.state === 'ERROR' ||
      this.state === 'DISPOSED'
    ) {

      throw new Error(
        `RenderingController is in state ${this.state}.`
      )

    }

  }


  // =====================================================
  // VIEWPORT MANAGEMENT
  // =====================================================

  public resize(width: number, height: number): void {

    this.ensureInitialized()

    if (
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0
    ) return

    this.rendererManager.resize(width, height)

    this.cameraManager.resize(width, height)

    this.renderIfIdle()

    this.emit('RESIZED',

      this.rendererManager.getDimensions()

    )

  }


  // =====================================================
  // CAMERA MANAGEMENT
  // =====================================================

  private synchronizeCameraTarget(): void {

    this.cameraManager.setTarget(

      this.controlsManager.getTarget()

    )

  }


  public setCameraMode(mode: CameraMode): void {

    this.ensureInitialized()

    this.synchronizeCameraTarget()

    this.cameraManager.setMode(mode)

    const camera =
      this.cameraManager.getActiveCamera()

    this.controlsManager.setCamera(

      camera,

      this.cameraManager.getTarget()

    )

    this.interactionManager.setCamera(camera)

    this.renderIfIdle()

    this.emit('CAMERA_CHANGED',

      this.cameraManager.getState()

    )

  }


  public setCameraPreset(preset: CameraPreset): void {

    this.ensureInitialized()

    this.synchronizeCameraTarget()

    this.cameraManager.setPreset(preset)

    this.controlsManager.setCamera(

      this.cameraManager.getActiveCamera(),

      this.cameraManager.getTarget()

    )

    this.renderIfIdle()

    this.emit('CAMERA_CHANGED',

      this.cameraManager.getState()

    )

  }


  // =====================================================
  // LIGHTING MANAGEMENT
  // =====================================================

  public setLightingProfile(profile: LightingProfile): void {

    this.ensureInitialized()

    this.lightingManager.setProfile(profile)

    this.renderIfIdle()

    this.emit('LIGHTING_CHANGED',

      this.lightingManager.getState()

    )

  }


  public setShadowsEnabled(enabled: boolean): void {

    this.ensureInitialized()

    this.rendererManager.setShadowsEnabled(enabled)

    this.lightingManager.setShadowsEnabled(enabled)

    this.renderIfIdle()

    this.emit('LIGHTING_CHANGED',

      this.lightingManager.getState()

    )

  }


  // =====================================================
  // ENVIRONMENT MANAGEMENT
  // =====================================================

  public setGridVisible(visible: boolean): void {

    this.ensureInitialized()

    this.gridSystem.setVisible(visible)

    this.renderIfIdle()

    this.emit('ENVIRONMENT_CHANGED')

  }


  public toggleGrid(): void {

    this.setGridVisible(

      !this.gridSystem.isVisible()

    )

  }


  public setAxesVisible(visible: boolean): void {

    this.ensureInitialized()

    this.worldAxes.setVisible(visible)

    this.renderIfIdle()

    this.emit('ENVIRONMENT_CHANGED')

  }


  public toggleAxes(): void {

    this.setAxesVisible(

      !this.worldAxes.isVisible()

    )

  }


  public setGroundVisible(visible: boolean): void {

    this.ensureInitialized()

    if (!this.groundPlane.isInitialized()) return

    this.groundPlane.setVisible(visible)

    this.renderIfIdle()

    this.emit('ENVIRONMENT_CHANGED')

  }


  // =====================================================
  // OBJECT SELECTION
  // =====================================================

  public selectObject(

    id: string,

    mode: SelectionMode = 'REPLACE'

  ): boolean {

    this.ensureInitialized()

    return this.interactionManager.select(id, mode)

  }


  public clearSelection(): boolean {

    this.ensureInitialized()

    return this.interactionManager.clearSelection()

  }


  public getSelectedIds(): string[] {

    return this.interactionManager.getSelectedIds()

  }


  // =====================================================
  // PERFORMANCE STATISTICS
  // =====================================================

  private collectStatistics(): void {

    if (!this.configuration.performanceEnabled) return

    const scene = this.sceneManager.getStatistics()

    const registry = this.objectRegistry.getStatistics()

    const materials = this.materialLibrary.getStatistics()

    const geometries = this.geometryLibrary.getStatistics()

    const interaction =
      this.interactionManager.getStatistics()

    this.performanceMonitor.updateSceneMetrics({

      totalObjects: scene.totalObjects,

      meshes: scene.meshes,

      lights: scene.lights,

      visibleMeshes: scene.visibleMeshes,

      registeredObjects: registry.totalObjects,

      visibleRegisteredObjects: registry.visibleObjects,

      selectableObjects: registry.selectableObjects

    })

    this.performanceMonitor.updateResourceMetrics({

      cachedMaterials: materials.cachedMaterials,

      cachedGeometries: geometries.cachedGeometries,

      geometryBufferBytes:
        geometries.estimatedMemoryBytes

    })

    this.performanceMonitor.updateInteractionMetrics({

      selectedObjects: interaction.selectedObjects,

      hoveredObjects: interaction.hoveredObjects,

      raycastCount: interaction.raycastCount,

      successfulPicks: interaction.successfulPicks,

      missedPicks: interaction.missedPicks

    })

  }


  public getStatistics(): RenderingControllerStatistics {

    this.ensureInitialized()

    return {

      renderer: this.rendererManager.getStatistics(),

      scene: this.sceneManager.getStatistics(),

      renderLoop: this.renderLoop.getStatistics(),

      performance: this.performanceMonitor.getSnapshot()

    }

  }


  // =====================================================
  // CONTROLLER STATE
  // =====================================================

  public getState(): RenderingControllerState {

    return {

      state: this.state,

      initialized: this.initialized,

      running: this.state === 'RUNNING',

      viewport: this.rendererManager.isInitialized()

        ? this.rendererManager.getDimensions()

        : null,

      camera: this.cameraManager.isInitialized()

        ? this.cameraManager.getState()

        : null,

      lighting: this.lightingManager.isInitialized()

        ? this.lightingManager.getState()

        : null,

      controls: this.controlsManager.isInitialized()

        ? this.controlsManager.getState()

        : null,

      environment: {

        ground: this.groundPlane.isInitialized()

          ? this.groundPlane.getState()

          : null,

        grid: this.gridSystem.isInitialized()

          ? this.gridSystem.getState()

          : null,

        axes: this.worldAxes.isInitialized()

          ? this.worldAxes.getState()

          : null

      },

      interaction: this.interactionManager.isInitialized()

        ? this.interactionManager.getState()

        : null,

      performance: this.performanceMonitor.isInitialized()

        ? this.performanceMonitor.getSnapshot()

        : null,

      error: this.error ? { ...this.error } : null

    }

  }


  public getLifecycleState(): RenderingState {

    return this.state

  }


  public isInitialized(): boolean {

    return this.initialized

  }


  public isRunning(): boolean {

    return this.state === 'RUNNING'

  }


  public getConfiguration():
    Readonly<RenderingControllerConfiguration> {

    return this.configuration

  }


  // =====================================================
  // MANAGER ACCESS
  // =====================================================

  public getRendererManager(): RendererManager {

    return this.rendererManager

  }

  public getDemonstrationScene(): DemonstrationScene {

  return this.demonstrationScene

  }

  public getSceneManager(): SceneManager {

    return this.sceneManager

  }


  public getCameraManager(): CameraManager {

    return this.cameraManager

  }


  public getLightingManager(): LightingManager {

    return this.lightingManager

  }


  public getRenderLoop(): RenderLoop {

    return this.renderLoop

  }


  public getControlsManager(): ControlsManager {

    return this.controlsManager

  }


  public getGroundPlane(): GroundPlane {

    return this.groundPlane

  }


  public getGridSystem(): GridSystem {

    return this.gridSystem

  }


  public getWorldAxes(): WorldAxes {

    return this.worldAxes

  }


  public getMaterialLibrary(): MaterialLibrary {

    return this.materialLibrary

  }


  public getGeometryLibrary(): GeometryLibrary {

    return this.geometryLibrary

  }


  public getObjectRegistry(): ObjectRegistry {

    return this.objectRegistry

  }


  public getInteractionManager(): InteractionManager {

    return this.interactionManager

  }


  public getPerformanceMonitor(): PerformanceMonitor {

    return this.performanceMonitor

  }


  // =====================================================
  // EVENT MANAGEMENT
  // =====================================================

  public subscribe(

    listener: RenderingControllerEventListener

  ): () => void {

    this.listeners.add(listener)

    return () => {

      this.listeners.delete(listener)

    }

  }


  private emit(

    type: RenderingControllerEventType,

    data?: unknown

  ): void {

    const event: RenderingControllerEvent = {

      type,

      timestamp: Date.now(),

      state: this.state,

      data

    }

    for (const listener of [...this.listeners]) {

      try {

        listener(event)

      } catch (error) {

        console.error(

          '[RPTS] Rendering event listener failed:',

          error

        )

      }

    }

  }


  // =====================================================
  // ERROR MANAGEMENT
  // =====================================================

  private handleError(

    error: unknown,

    source: string

  ): void {

    this.error = {

      message: error instanceof Error

        ? error.message

        : String(error),

      source,

      timestamp: Date.now()

    }

    this.setState('ERROR')

    this.emit('ERROR', { ...this.error })

  }


  // =====================================================
  // RESOURCE MANAGEMENT
  // =====================================================

  private releaseResources(): void {

    this.initialized = false

    const cleanup = [

      () => this.renderLoop.dispose(),

      () => this.resizeObserver?.disconnect(),

      () => {

        for (const callback of this.cleanupCallbacks) {

          callback()

        }

      },

      () => this.interactionManager.dispose(),

      () => this.controlsManager.dispose(),

      () => this.performanceMonitor.dispose(),
     
      () => this.demonstrationScene.dispose(),

      () => this.objectRegistry.dispose(),

      () => this.worldAxes.dispose(),

      () => this.gridSystem.dispose(),

      () => this.groundPlane.dispose(),

      () => this.lightingManager.dispose(),

      () => this.sceneManager.dispose(),

      () => this.geometryLibrary.dispose(),

      () => this.materialLibrary.dispose(),

      () => this.cameraManager.dispose(),

      () => this.rendererManager.dispose()

    ]

    for (const callback of cleanup) {

      try {

        callback()

      } catch (error) {

        console.error(

          '[RPTS] Rendering resource cleanup failed:',

          error

        )

      }

    }

    this.cleanupCallbacks = []

    this.resizeObserver = null

    this.container = null

    this.lastFrameTimestamp = null

    this.lastStatisticsTimestamp = null

  }


  public dispose(): void {

    if (this.state === 'DISPOSED') return

    this.releaseResources()

    this.setState('DISPOSED')

    this.emit('DISPOSED')

    this.listeners.clear()

  }

}
