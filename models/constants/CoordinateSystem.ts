import type {
  Position3D,
  Rotation3D,
  Scale3D
} from '../../engine/core/spatial/SpatialTypes'

export const WORLD_ORIGIN: Readonly<Position3D> =
  Object.freeze({
    x: 0,
    y: 0,
    z: 0
  })

export const WORLD_UP: Readonly<Position3D> =
  Object.freeze({
    x: 0,
    y: 1,
    z: 0
  })

export const DEFAULT_ROTATION: Readonly<Rotation3D> =
  Object.freeze({
    x: 0,
    y: 0,
    z: 0
  })

export const DEFAULT_SCALE: Readonly<Scale3D> =
  Object.freeze({
    x: 1,
    y: 1,
    z: 1
  })

export const AXIS_DIRECTIONS = Object.freeze({

  X: Object.freeze({
    x: 1,
    y: 0,
    z: 0
  }),

  Y: Object.freeze({
    x: 0,
    y: 1,
    z: 0
  }),

  Z: Object.freeze({
    x: 0,
    y: 0,
    z: 1
  }),

  LANDSIDE: Object.freeze({
    x: 0,
    y: 0,
    z: 1
  }),

  WATERSIDE: Object.freeze({
    x: 0,
    y: 0,
    z: -1
  })

})

export const AXIS_COLORS = Object.freeze({

  X: 0xff0000,

  Y: 0x00ff00,

  Z: 0x0000ff

})

export const COORDINATE_SYSTEM = Object.freeze({

  HANDEDNESS: 'RIGHT_HANDED',

  UP_AXIS: 'Y',

  LONGITUDINAL_AXIS: 'X',

  TRANSVERSE_AXIS: 'Z',

  METERS_PER_UNIT: 1,

  GROUND_LEVEL: 0,

  QUAY_REFERENCE_Z: 0,

  POSITION_EPSILON: 0.000001,

  ANGLE_UNIT: 'RADIAN',

  DISTANCE_UNIT: 'METER'

} as const)
