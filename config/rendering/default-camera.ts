import type {
  CameraConfiguration
} from '../../models/types/CameraTypes'

import {
  CAMERA_CONSTANTS
} from '../../models/constants/RenderingConstants'


export const DEFAULT_CAMERA_CONFIGURATION:
  Readonly<CameraConfiguration> = Object.freeze({

    mode: 'PERSPECTIVE',

    perspective: Object.freeze({

      fov: CAMERA_CONSTANTS.DEFAULT_FOV,

      near: CAMERA_CONSTANTS.DEFAULT_NEAR,

      far: CAMERA_CONSTANTS.DEFAULT_FAR

    }),

    orthographic: Object.freeze({

      size: CAMERA_CONSTANTS.DEFAULT_ORTHOGRAPHIC_SIZE,

      near: CAMERA_CONSTANTS.DEFAULT_NEAR,

      far: CAMERA_CONSTANTS.DEFAULT_FAR

    }),

    position: Object.freeze({

      x: 600,

      y: 500,

      z: 600

    }),

    target: Object.freeze({

      x: 0,

      y: 0,

      z: 0

    }),

    presetDistance:
      CAMERA_CONSTANTS.DEFAULT_PRESET_DISTANCE

})
