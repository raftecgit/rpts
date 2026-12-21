import type {
  RendererStatistics
} from '../types/RenderingTypes'

import type {
  PerformanceClassification,
  PerformanceConfiguration,
  PerformanceConfigurationOverrides,
  PerformanceFrameInput,
  FramePerformanceMetrics,
  ScenePerformanceMetrics,
  ResourcePerformanceMetrics,
  InteractionPerformanceMetrics,
  PerformanceSnapshot,
  PerformanceHistorySample,
  PerformanceMonitorState,
  PerformanceEventListener
} from '../types/PerformanceTypes'

import {
  DEFAULT_PERFORMANCE_CONFIGURATION
} from '../../config/rendering/default-performance'


export class PerformanceMonitor {

  private initialized = false

  private configuration: PerformanceConfiguration

  private frameTimes: number[] = []

  private totalFrames = 0

  private lastTimestamp: number | null = null

  private lastPublicationTimestamp: number | null = null

  private lastHistoryTimestamp: number | null = null

  private history: PerformanceHistorySample[] = []

  private listeners = new Set<PerformanceEventListener>()

  private rendererMetrics = this.createRendererMetrics()

  private sceneMetrics = this.createSceneMetrics()

  private resourceMetrics = this.createResourceMetrics()

  private interactionMetrics = this.createInteractionMetrics()


  constructor(
    configuration: PerformanceConfigurationOverrides = {}
  ) {

    this.configuration = {

      ...DEFAULT_PERFORMANCE_CONFIGURATION,

      ...configuration,

      thresholds: {

        ...DEFAULT_PERFORMANCE_CONFIGURATION.thresholds,

        ...configuration.thresholds

      }

    }

    this.validateConfiguration()

  }


  private validateConfiguration(): void {

    const config = this.configuration

    for (const value of [

      config.targetFps,

      config.updateIntervalMs,

      config.historyIntervalMs

    ]) {

      if (!Number.isFinite(value) || value <= 0) {

        throw new Error(
          'Performance intervals and target FPS must be positive.'
        )

      }

    }

    for (const value of [

      config.frameWindowSize,

      config.maxHistorySamples

    ]) {

      if (!Number.isSafeInteger(value) || value <= 0) {

        throw new Error(
          'Performance sample limits must be positive integers.'
        )

      }

    }

    const thresholds = config.thresholds

    const values = [

      thresholds.excellent,

      thresholds.good,

      thresholds.acceptable,

      thresholds.poor

    ]

    if (
      values.some(
        value => !Number.isFinite(value) || value <= 0
      )
    ) {

      throw new Error('Invalid performance thresholds.')

    }

    if (!(

      thresholds.excellent > thresholds.good &&

      thresholds.good > thresholds.acceptable &&

      thresholds.acceptable > thresholds.poor

    )) {

      throw new Error(
        'Performance thresholds must be in descending order.'
      )

    }

  }


  private createRendererMetrics(): RendererStatistics {

    return {

      frame: 0,

      drawCalls: 0,

      triangles: 0,

      points: 0,

      lines: 0,

      geometries: 0,

      textures: 0,

      programs: 0

    }

  }


  private createSceneMetrics(): ScenePerformanceMetrics {

    return {

      totalObjects: 0,

      meshes: 0,

      lights: 0,

      visibleMeshes: 0,

      registeredObjects: 0,

      visibleRegisteredObjects: 0,

      selectableObjects: 0

    }

  }


  private createResourceMetrics(): ResourcePerformanceMetrics {

    return {

      cachedMaterials: 0,

      cachedGeometries: 0,

      geometryBufferBytes: 0,

      geometryBufferMiB: 0

    }

  }


  private createInteractionMetrics():
    InteractionPerformanceMetrics {

    return {

      selectedObjects: 0,

      hoveredObjects: 0,

      raycastCount: 0,

      successfulPicks: 0,

      missedPicks: 0

    }

  }


  public initialize(): void {

    if (this.initialized) {

      throw new Error(
        'PerformanceMonitor is already initialized.'
      )

    }

    this.resetMetrics()

    this.initialized = true

  }


  private ensureInitialized(): void {

    if (!this.initialized) {

      throw new Error(
        'PerformanceMonitor is not initialized.'
      )

    }

  }


  private validateMetrics(
    metrics: object
  ): void {

    for (const value of Object.values(metrics)) {

      if (
        typeof value !== 'number' ||
        !Number.isFinite(value) ||
        value < 0
      ) {

        throw new Error('Invalid performance metric.')

      }

    }

  }


  public recordFrame(
    input: PerformanceFrameInput
  ): void {

    this.ensureInitialized()

    if (!this.configuration.enabled) return

    if (

      !Number.isFinite(input.timestamp) ||

      input.timestamp < 0 ||

      !Number.isFinite(input.frameTimeMs) ||

      input.frameTimeMs <= 0

    ) {

      throw new Error('Invalid frame sample.')

    }

    if (

      this.lastTimestamp !== null &&

      input.timestamp <= this.lastTimestamp

    ) {

      throw new Error(
        'Frame timestamps must be strictly increasing.'
      )

    }

    this.lastTimestamp = input.timestamp

    this.totalFrames++

    this.frameTimes.push(input.frameTimeMs)

    if (

      this.frameTimes.length >

      this.configuration.frameWindowSize

    ) {

      this.frameTimes.shift()

    }

    const historyDue =

      this.configuration.historyEnabled &&

      (

        this.lastHistoryTimestamp === null ||

        input.timestamp - this.lastHistoryTimestamp >=
          this.configuration.historyIntervalMs

      )

    const publicationDue =

      this.lastPublicationTimestamp === null ||

      input.timestamp - this.lastPublicationTimestamp >=
        this.configuration.updateIntervalMs

    if (!historyDue && !publicationDue) return

    const snapshot = this.getSnapshot()

    if (historyDue) {

      this.recordHistory(snapshot)

    }

    if (publicationDue) {

      this.publish(snapshot)

    }

  }


  public updateRendererMetrics(
    metrics: RendererStatistics
  ): void {

    this.ensureInitialized()

    if (!this.configuration.enabled) return

    this.validateMetrics(metrics)

    this.rendererMetrics = {

      ...metrics

    }

  }


  public updateSceneMetrics(
    metrics: Partial<ScenePerformanceMetrics>
  ): void {

    this.ensureInitialized()

    if (!this.configuration.enabled) return

    this.validateMetrics(metrics)

    this.sceneMetrics = {

      ...this.sceneMetrics,

      ...metrics

    }

  }


  public updateResourceMetrics(
    metrics: Partial<
      Omit<ResourcePerformanceMetrics, 'geometryBufferMiB'>
    >
  ): void {

    this.ensureInitialized()

    if (!this.configuration.enabled) return

    this.validateMetrics(metrics)

    this.resourceMetrics = {

      ...this.resourceMetrics,

      ...metrics

    }

    this.resourceMetrics.geometryBufferMiB =

      this.resourceMetrics.geometryBufferBytes /
      (1024 * 1024)

  }


  public updateInteractionMetrics(
    metrics: Partial<InteractionPerformanceMetrics>
  ): void {

    this.ensureInitialized()

    if (!this.configuration.enabled) return

    this.validateMetrics(metrics)

    this.interactionMetrics = {

      ...this.interactionMetrics,

      ...metrics

    }

  }


  public getFrameMetrics(): FramePerformanceMetrics {

    const targetFps = this.configuration.targetFps

    const targetFrameTimeMs = 1000 / targetFps

    if (this.frameTimes.length === 0) {

      return {

        totalFrames: this.totalFrames,

        sampledFrames: 0,

        currentFps: 0,

        averageFps: 0,

        minimumFps: 0,

        maximumFps: 0,

        frameTimeMs: 0,

        averageFrameTimeMs: 0,

        minimumFrameTimeMs: 0,

        maximumFrameTimeMs: 0,

        p95FrameTimeMs: 0,

        targetFps,

        targetFrameTimeMs

      }

    }

    const count = this.frameTimes.length

    let total = 0

    let minimum = Infinity

    let maximum = 0

    for (const frameTime of this.frameTimes) {

      total += frameTime

      minimum = Math.min(minimum, frameTime)

      maximum = Math.max(maximum, frameTime)

    }

    const average = total / count

    const current = this.frameTimes[count - 1]!

    const sorted = [...this.frameTimes].sort(

      (a, b) => a - b

    )

    const p95Index = Math.ceil(count * 0.95) - 1

    return {

      totalFrames: this.totalFrames,

      sampledFrames: count,

      currentFps: 1000 / current,

      averageFps: 1000 / average,

      minimumFps: 1000 / maximum,

      maximumFps: 1000 / minimum,

      frameTimeMs: current,

      averageFrameTimeMs: average,

      minimumFrameTimeMs: minimum,

      maximumFrameTimeMs: maximum,

      p95FrameTimeMs: sorted[p95Index]!,

      targetFps,

      targetFrameTimeMs

    }

  }


  public classifyPerformance(
    averageFps: number
  ): PerformanceClassification {

    if (
      !Number.isFinite(averageFps) ||
      averageFps < 0
    ) {

      throw new Error('Invalid FPS value.')

    }

    const thresholds = this.configuration.thresholds

    if (averageFps >= thresholds.excellent) {

      return 'EXCELLENT'

    }

    if (averageFps >= thresholds.good) {

      return 'GOOD'

    }

    if (averageFps >= thresholds.acceptable) {

      return 'ACCEPTABLE'

    }

    if (averageFps >= thresholds.poor) {

      return 'POOR'

    }

    return 'CRITICAL'

  }


  public getSnapshot(): PerformanceSnapshot {

    const frame = this.getFrameMetrics()

    return {

      timestamp: this.lastTimestamp ?? 0,

      classification:

        frame.sampledFrames === 0

          ? 'UNKNOWN'

          : this.classifyPerformance(frame.averageFps),

      frame,

      renderer: {

        ...this.rendererMetrics

      },

      scene: {

        ...this.sceneMetrics

      },

      resources: {

        ...this.resourceMetrics

      },

      interaction: {

        ...this.interactionMetrics

      }

    }

  }


  private recordHistory(
    snapshot: PerformanceSnapshot
  ): void {

    this.lastHistoryTimestamp = snapshot.timestamp

    this.history.push({

      timestamp: snapshot.timestamp,

      averageFps: snapshot.frame.averageFps,

      frameTimeMs: snapshot.frame.frameTimeMs,

      drawCalls: snapshot.renderer.drawCalls,

      triangles: snapshot.renderer.triangles,

      registeredObjects:
        snapshot.scene.registeredObjects,

      classification: snapshot.classification

    })

    if (

      this.history.length >

      this.configuration.maxHistorySamples

    ) {

      this.history.shift()

    }

  }


  public getHistory(): PerformanceHistorySample[] {

    return this.history.map(sample => ({

      ...sample

    }))

  }


  public clearHistory(): void {

    this.history = []

    this.lastHistoryTimestamp = null

  }


  public subscribe(
    listener: PerformanceEventListener
  ): () => void {

    this.listeners.add(listener)

    return () => {

      this.listeners.delete(listener)

    }

  }


  private publish(
    snapshot: PerformanceSnapshot
  ): void {

    this.lastPublicationTimestamp = snapshot.timestamp

    for (const listener of [...this.listeners]) {

      listener({

        ...snapshot,

        frame: { ...snapshot.frame },

        renderer: { ...snapshot.renderer },

        scene: { ...snapshot.scene },

        resources: { ...snapshot.resources },

        interaction: { ...snapshot.interaction }

      })

    }

  }


  public setEnabled(enabled: boolean): void {

    this.ensureInitialized()

    this.configuration.enabled = enabled

  }


  public setHistoryEnabled(enabled: boolean): void {

    this.ensureInitialized()

    this.configuration.historyEnabled = enabled

  }


  public setTargetFps(targetFps: number): void {

    this.ensureInitialized()

    if (
      !Number.isFinite(targetFps) ||
      targetFps <= 0
    ) {

      throw new Error('Target FPS must be positive.')

    }

    this.configuration.targetFps = targetFps

  }


  public getConfiguration():
    Readonly<PerformanceConfiguration> {

    return Object.freeze({

      ...this.configuration,

      thresholds: Object.freeze({

        ...this.configuration.thresholds

      })

    })

  }


  public getState(): PerformanceMonitorState {

    return {

      initialized: this.initialized,

      enabled: this.configuration.enabled,

      historyEnabled: this.configuration.historyEnabled,

      historySamples: this.history.length,

      snapshot: this.getSnapshot()

    }

  }


  public isInitialized(): boolean {

    return this.initialized

  }


  private resetMetrics(): void {

    this.frameTimes = []

    this.totalFrames = 0

    this.lastTimestamp = null

    this.lastPublicationTimestamp = null

    this.lastHistoryTimestamp = null

    this.history = []

    this.rendererMetrics = this.createRendererMetrics()

    this.sceneMetrics = this.createSceneMetrics()

    this.resourceMetrics = this.createResourceMetrics()

    this.interactionMetrics =
      this.createInteractionMetrics()

  }


  public reset(): void {

    this.ensureInitialized()

    this.resetMetrics()

  }


  public dispose(): void {

    this.resetMetrics()

    this.listeners.clear()

    this.initialized = false

  }

}
