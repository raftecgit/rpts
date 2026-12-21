import type {
  RenderingState,
  RendererStatistics
} from './RenderingTypes'

import type {
  CameraState
} from './CameraTypes'

import type {
  LightingState
} from './LightingTypes'

import type {
  ControlsState
} from './ControlsTypes'

import type {
  RenderLoopStatistics
} from './RenderLoopTypes'

import type {
  SceneStatistics
} from './SceneTypes'

import type {
  GroundPlaneState,
  GridState,
  WorldAxesState
} from './EnvironmentTypes'

import type {
  InteractionState
} from './InteractionTypes'

import type {
  PerformanceSnapshot
} from './PerformanceTypes'


export interface RenderingControllerConfiguration {

  autoStart: boolean

  autoResize: boolean

  environmentEnabled: boolean

  gridEnabled: boolean

  axesEnabled: boolean

  interactionEnabled: boolean

  performanceEnabled: boolean

  demonstrationSceneEnabled: boolean

  statisticsIntervalMs: number

}


export interface RenderingViewportDimensions {

  width: number

  height: number

  pixelRatio: number

}


export interface RenderingControllerError {

  message: string

  source: string

  timestamp: number

}


export type RenderingControllerEventType =
  | 'STATE_CHANGED'
  | 'INITIALIZED'
  | 'STARTED'
  | 'PAUSED'
  | 'RESUMED'
  | 'STOPPED'
  | 'RESIZED'
  | 'CAMERA_CHANGED'
  | 'LIGHTING_CHANGED'
  | 'ENVIRONMENT_CHANGED'
  | 'SELECTION_CHANGED'
  | 'HOVER_CHANGED'
  | 'PERFORMANCE_UPDATED'
  | 'ERROR'
  | 'DISPOSED'


export interface RenderingEnvironmentState {

  ground: GroundPlaneState | null

  grid: GridState | null

  axes: WorldAxesState | null

}


export interface RenderingControllerStatistics {

  renderer: RendererStatistics

  scene: SceneStatistics

  renderLoop: RenderLoopStatistics

  performance: PerformanceSnapshot

}


export interface RenderingControllerState {

  state: RenderingState

  initialized: boolean

  running: boolean

  viewport: RenderingViewportDimensions | null

  camera: CameraState | null

  lighting: LightingState | null

  controls: ControlsState | null

  environment: RenderingEnvironmentState

  interaction: InteractionState | null

  performance: PerformanceSnapshot | null

  error: RenderingControllerError | null

}


export interface RenderingControllerEvent {

  type: RenderingControllerEventType

  timestamp: number

  state: RenderingState

  data?: unknown

}


export type RenderingControllerEventListener =
  (event: RenderingControllerEvent) => void
