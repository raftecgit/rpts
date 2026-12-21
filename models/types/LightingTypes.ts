import type { ColorRepresentation } from 'three'

import type {
  Vector3Coordinates
} from './CameraTypes'


export type LightingProfile =
  | 'DAY'
  | 'DAWN'
  | 'DUSK'
  | 'NIGHT'


export interface AmbientLightConfiguration {

  color: ColorRepresentation

  intensity: number

}


export interface HemisphereLightConfiguration {

  skyColor: ColorRepresentation

  groundColor: ColorRepresentation

  intensity: number

}


export interface DirectionalLightConfiguration {

  color: ColorRepresentation

  intensity: number

  position: Vector3Coordinates

  target: Vector3Coordinates

}


export interface ShadowConfiguration {

  enabled: boolean

  mapSize: number

  cameraSize: number

  near: number

  far: number

  bias: number

  normalBias: number

}


export interface LightingProfileConfiguration {

  ambient: AmbientLightConfiguration

  hemisphere: HemisphereLightConfiguration

  directional: DirectionalLightConfiguration

}


export interface LightingConfiguration {

  profile: LightingProfile

  enabled: boolean

  shadows: ShadowConfiguration

}


export interface LightingConfigurationOverrides {

  profile?: LightingProfile

  enabled?: boolean

  shadows?: Partial<ShadowConfiguration>

}


export interface LightingState {

  profile: LightingProfile

  enabled: boolean

  shadowsEnabled: boolean

  ambientIntensity: number

  hemisphereIntensity: number

  directionalIntensity: number

  directionalPosition: Vector3Coordinates

  totalLights: number

}
