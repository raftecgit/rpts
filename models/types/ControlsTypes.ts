import type {
  Vector3Coordinates
} from './CameraTypes'

export interface ControlsConfiguration {
  enabled: boolean

  enableDamping: boolean
  dampingFactor: number

  enableZoom: boolean
  zoomSpeed: number

  enableRotate: boolean
  rotateSpeed: number

  enablePan: boolean
  panSpeed: number

  minDistance: number
  maxDistance: number

  minZoom: number
  maxZoom: number

  minPolarAngle: number
  maxPolarAngle: number

  autoRotate: boolean
  autoRotateSpeed: number

  screenSpacePanning: boolean
}

export interface ControlsState {
  initialized: boolean
  enabled: boolean

  dampingEnabled: boolean
  zoomEnabled: boolean
  rotationEnabled: boolean
  panEnabled: boolean

  autoRotate: boolean

  target: Vector3Coordinates

  distance: number
  polarAngle: number
  azimuthalAngle: number
}
