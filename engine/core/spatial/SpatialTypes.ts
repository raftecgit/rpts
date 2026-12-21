export interface Position3D {
  x: number
  y: number
  z: number
}

export interface Rotation3D {
  x: number
  y: number
  z: number
}

export interface Dimensions3D {
  length: number
  width: number
  height: number
}

export interface Scale3D {
  x: number
  y: number
  z: number
}

export interface Bounds3D {
  min: Position3D
  max: Position3D
}

export interface Transform3D {
  position: Position3D
  rotation: Rotation3D
  scale: Scale3D
}

export type CoordinateAxis =
  | 'X'
  | 'Y'
  | 'Z'

export type TerminalSide =
  | 'LANDSIDE'
  | 'WATERSIDE'
  | 'QUAY_LINE'
