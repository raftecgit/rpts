import type {

  RenderLoopConfiguration

} from '../../models/types/RenderLoopTypes'


import {

  RENDER_LOOP_CONSTANTS

} from '../../models/constants/RenderingConstants'


export const DEFAULT_RENDER_LOOP_CONFIGURATION:
  Readonly<RenderLoopConfiguration> = Object.freeze({

    targetFps:
      RENDER_LOOP_CONSTANTS.DEFAULT_TARGET_FPS,

    maxDeltaTime:
      RENDER_LOOP_CONSTANTS.DEFAULT_MAX_DELTA_TIME

})
