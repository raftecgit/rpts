import type {
  ShadowMapType,
  ToneMapping,
  ColorSpace
} from 'three'

export type RenderingState =
  | 'CREATED'
  | 'INITIALIZING'
  | 'READY'
  | 'RUNNING'
  | 'PAUSED'
  | 'STOPPED'
  | 'DISPOSED'
  | 'ERROR'

export type RenderingQuality =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'ULTRA'

export type RenderingPowerPreference =
  | 'default'
  | 'high-performance'
  | 'low-power'

export interface RendererConfiguration {
  antialias: boolean
  alpha: boolean
  maxPixelRatio: number
  powerPreference: RenderingPowerPreference

  shadowsEnabled: boolean
  shadowMapType: ShadowMapType

  toneMapping: ToneMapping
  toneMappingExposure: number

  outputColorSpace: ColorSpace

  clearColor: number
  clearAlpha: number
}

export interface RendererDimensions {
  width: number
  height: number
  pixelRatio: number
}

export interface RendererStatistics {
  frame: number
  drawCalls: number
  triangles: number
  points: number
  lines: number

  geometries: number
  textures: number
  programs: number
}
