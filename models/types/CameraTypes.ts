export type CameraMode =
  | 'PERSPECTIVE'
  | 'ORTHOGRAPHIC'

export type CameraPreset =
  | 'ISOMETRIC'
  | 'TOP'
  | 'BOTTOM'
  | 'FRONT'
  | 'REAR'
  | 'LEFT'
  | 'RIGHT'

export interface Vector3Coordinates {
  x: number
  y: number
  z: number
}

export interface PerspectiveCameraConfiguration {
  fov: number
  near: number
  far: number
}

export interface OrthographicCameraConfiguration {
  size: number
  near: number
  far: number
}

export interface CameraConfiguration {
  mode: CameraMode

  perspective: PerspectiveCameraConfiguration

  orthographic: OrthographicCameraConfiguration

  position: Vector3Coordinates

  target: Vector3Coordinates

  presetDistance: number
}

export interface CameraConfigurationOverrides {
  mode?: CameraMode

  perspective?: Partial<PerspectiveCameraConfiguration>

  orthographic?: Partial<OrthographicCameraConfiguration>

  position?: Partial<Vector3Coordinates>

  target?: Partial<Vector3Coordinates>

  presetDistance?: number
}

export interface CameraState {
  mode: CameraMode

  preset: CameraPreset | null

  position: Vector3Coordinates

  target: Vector3Coordinates

  zoom: number

  aspect: number
}
