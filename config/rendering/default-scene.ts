import type {
  SceneConfiguration
} from '../../models/types/SceneTypes'

import {
  SCENE_CONSTANTS
} from '../../models/constants/RenderingConstants'

export const DEFAULT_SCENE_CONFIGURATION:
  Readonly<SceneConfiguration> = Object.freeze({

    name: SCENE_CONSTANTS.DEFAULT_NAME,

    backgroundColor:
      SCENE_CONSTANTS.DEFAULT_BACKGROUND_COLOR,

    fog: Object.freeze({

      enabled: false,

      color: SCENE_CONSTANTS.DEFAULT_FOG_COLOR,

      near: SCENE_CONSTANTS.DEFAULT_FOG_NEAR,

      far: SCENE_CONSTANTS.DEFAULT_FOG_FAR

    })

})
