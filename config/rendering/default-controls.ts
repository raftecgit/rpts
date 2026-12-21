import type {
  ControlsConfiguration
} from '../../models/types/ControlsTypes'

import {
  CONTROLS_CONSTANTS
} from '../../models/constants/RenderingConstants'

export const DEFAULT_CONTROLS_CONFIGURATION:
  Readonly<ControlsConfiguration> = Object.freeze({

    enabled: true,

    enableDamping: true,

    dampingFactor:
      CONTROLS_CONSTANTS.DEFAULT_DAMPING_FACTOR,

    enableZoom: true,

    zoomSpeed:
      CONTROLS_CONSTANTS.DEFAULT_ZOOM_SPEED,

    enableRotate: true,

    rotateSpeed:
      CONTROLS_CONSTANTS.DEFAULT_ROTATE_SPEED,

    enablePan: true,

    panSpeed:
      CONTROLS_CONSTANTS.DEFAULT_PAN_SPEED,

    minDistance:
      CONTROLS_CONSTANTS.DEFAULT_MIN_DISTANCE,

    maxDistance:
      CONTROLS_CONSTANTS.DEFAULT_MAX_DISTANCE,

    minZoom:
      CONTROLS_CONSTANTS.DEFAULT_MIN_ZOOM,

    maxZoom:
      CONTROLS_CONSTANTS.DEFAULT_MAX_ZOOM,

    minPolarAngle:
      CONTROLS_CONSTANTS.DEFAULT_MIN_POLAR_ANGLE,

    maxPolarAngle:
      CONTROLS_CONSTANTS.DEFAULT_MAX_POLAR_ANGLE,

    autoRotate: false,

    autoRotateSpeed:
      CONTROLS_CONSTANTS.DEFAULT_AUTO_ROTATE_SPEED,

    screenSpacePanning: true

})
