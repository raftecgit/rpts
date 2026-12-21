import type {
  GroundPlaneConfiguration,
  GridConfiguration,
  WorldAxesConfiguration
} from '../../models/types/EnvironmentTypes'

import {
  ENVIRONMENT_CONSTANTS,
  GRID_CONSTANTS,
  WORLD_AXES_CONSTANTS
} from '../../models/constants/RenderingConstants'

import {
  AXIS_COLORS
} from '../../models/constants/CoordinateSystem'


// ==================================================
// GROUND PLANE CONFIGURATION
// ==================================================

export const DEFAULT_GROUND_CONFIGURATION:
  Readonly<GroundPlaneConfiguration> = Object.freeze({

    terminalLength:
      ENVIRONMENT_CONSTANTS.DEFAULT_TERMINAL_LENGTH,

    terminalWidth:
      ENVIRONMENT_CONSTANTS.DEFAULT_TERMINAL_WIDTH,

    quayLength:
      ENVIRONMENT_CONSTANTS.DEFAULT_QUAY_LENGTH,

    waterWidth:
      ENVIRONMENT_CONSTANTS.DEFAULT_WATER_WIDTH,

    groundLevel:
      ENVIRONMENT_CONSTANTS.DEFAULT_GROUND_LEVEL,

    waterLevel:
      ENVIRONMENT_CONSTANTS.DEFAULT_WATER_LEVEL,

    groundColor:
      ENVIRONMENT_CONSTANTS.DEFAULT_GROUND_COLOR,

    waterColor:
      ENVIRONMENT_CONSTANTS.DEFAULT_WATER_COLOR,

    quayColor:
      ENVIRONMENT_CONSTANTS.DEFAULT_QUAY_COLOR,

    groundRoughness:
      ENVIRONMENT_CONSTANTS.DEFAULT_GROUND_ROUGHNESS,

    waterRoughness:
      ENVIRONMENT_CONSTANTS.DEFAULT_WATER_ROUGHNESS,

    waterMetalness:
      ENVIRONMENT_CONSTANTS.DEFAULT_WATER_METALNESS,

    receiveShadow: true,

    landVisible: true,

    waterVisible: true,

    quayVisible: true

})


// ==================================================
// GRID SYSTEM CONFIGURATION
// ==================================================

export const DEFAULT_GRID_CONFIGURATION:
  Readonly<GridConfiguration> = Object.freeze({

    length:
      ENVIRONMENT_CONSTANTS.DEFAULT_TERMINAL_LENGTH,

    width:
      ENVIRONMENT_CONSTANTS.DEFAULT_TERMINAL_WIDTH,

    elevation:
      ENVIRONMENT_CONSTANTS.DEFAULT_GROUND_LEVEL +
      GRID_CONSTANTS.DEFAULT_ELEVATION_OFFSET,

    minorSpacing:
      GRID_CONSTANTS.DEFAULT_MINOR_SPACING,

    majorSpacing:
      GRID_CONSTANTS.DEFAULT_MAJOR_SPACING,

    minorColor:
      GRID_CONSTANTS.DEFAULT_MINOR_COLOR,

    majorColor:
      GRID_CONSTANTS.DEFAULT_MAJOR_COLOR,

    minorOpacity:
      GRID_CONSTANTS.DEFAULT_MINOR_OPACITY,

    majorOpacity:
      GRID_CONSTANTS.DEFAULT_MAJOR_OPACITY,

    visible: true,

    minorVisible: true,

    majorVisible: true

})


// ==================================================
// WORLD AXES CONFIGURATION
// ==================================================

export const DEFAULT_AXES_CONFIGURATION:
  Readonly<WorldAxesConfiguration> = Object.freeze({

    xLength:
      WORLD_AXES_CONSTANTS.DEFAULT_X_LENGTH,

    yLength:
      WORLD_AXES_CONSTANTS.DEFAULT_Y_LENGTH,

    zLength:
      WORLD_AXES_CONSTANTS.DEFAULT_Z_LENGTH,

    xColor: AXIS_COLORS.X,

    yColor: AXIS_COLORS.Y,

    zColor: AXIS_COLORS.Z,

    originColor:
      WORLD_AXES_CONSTANTS.DEFAULT_ORIGIN_COLOR,

    originRadius:
      WORLD_AXES_CONSTANTS.DEFAULT_ORIGIN_RADIUS,

    arrowHeadLength:
      WORLD_AXES_CONSTANTS.DEFAULT_ARROW_HEAD_LENGTH,

    arrowHeadWidth:
      WORLD_AXES_CONSTANTS.DEFAULT_ARROW_HEAD_WIDTH,

    visible: true,

    positiveAxesVisible: true,

    negativeAxesVisible: false,

    originVisible: true

})
