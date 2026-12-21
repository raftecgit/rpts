import type {
  RendererStatistics
} from './RenderingTypes'


export type PerformanceClassification =
  | 'UNKNOWN'
  | 'EXCELLENT'
  | 'GOOD'
  | 'ACCEPTABLE'
  | 'POOR'
  | 'CRITICAL'


export interface PerformanceThresholds {

  excellent: number

  good: number

  acceptable: number

  poor: number

}


export interface PerformanceConfiguration {

  enabled: boolean

  targetFps: number

  updateIntervalMs: number

  historyIntervalMs: number

  frameWindowSize: number

  maxHistorySamples: number

  historyEnabled: boolean

  thresholds: PerformanceThresholds

}


export type PerformanceConfigurationOverrides =
  Partial<Omit<PerformanceConfiguration, 'thresholds'>> & {

    thresholds?: Partial<PerformanceThresholds>

  }


export interface PerformanceFrameInput {

  timestamp: number

  frameTimeMs: number

}


export interface FramePerformanceMetrics {

  totalFrames: number

  sampledFrames: number

  currentFps: number

  averageFps: number

  minimumFps: number

  maximumFps: number

  frameTimeMs: number

  averageFrameTimeMs: number

  minimumFrameTimeMs: number

  maximumFrameTimeMs: number

  p95FrameTimeMs: number

  targetFps: number

  targetFrameTimeMs: number

}


export interface ScenePerformanceMetrics {

  totalObjects: number

  meshes: number

  lights: number

  visibleMeshes: number

  registeredObjects: number

  visibleRegisteredObjects: number

  selectableObjects: number

}


export interface ResourcePerformanceMetrics {

  cachedMaterials: number

  cachedGeometries: number

  geometryBufferBytes: number

  geometryBufferMiB: number

}


export interface InteractionPerformanceMetrics {

  selectedObjects: number

  hoveredObjects: number

  raycastCount: number

  successfulPicks: number

  missedPicks: number

}


export interface PerformanceSnapshot {

  timestamp: number

  classification: PerformanceClassification

  frame: FramePerformanceMetrics

  renderer: RendererStatistics

  scene: ScenePerformanceMetrics

  resources: ResourcePerformanceMetrics

  interaction: InteractionPerformanceMetrics

}


export interface PerformanceHistorySample {

  timestamp: number

  averageFps: number

  frameTimeMs: number

  drawCalls: number

  triangles: number

  registeredObjects: number

  classification: PerformanceClassification

}


export interface PerformanceMonitorState {

  initialized: boolean

  enabled: boolean

  historyEnabled: boolean

  historySamples: number

  snapshot: PerformanceSnapshot

}


export type PerformanceEventListener =
  (snapshot: PerformanceSnapshot) => void
