import type {

  LightingConfiguration,

  LightingProfile,

  LightingProfileConfiguration

} from '../../models/types/LightingTypes'


import {

  LIGHTING_CONSTANTS

} from '../../models/constants/RenderingConstants'


export const DEFAULT_LIGHTING_CONFIGURATION:
  Readonly<LightingConfiguration> = Object.freeze({

    profile: 'DAY',

    enabled: true,

    shadows: Object.freeze({

      enabled: true,

      mapSize:
        LIGHTING_CONSTANTS.DEFAULT_SHADOW_MAP_SIZE,

      cameraSize:
        LIGHTING_CONSTANTS.DEFAULT_SHADOW_CAMERA_SIZE,

      near:
        LIGHTING_CONSTANTS.DEFAULT_SHADOW_NEAR,

      far:
        LIGHTING_CONSTANTS.DEFAULT_SHADOW_FAR,

      bias:
        LIGHTING_CONSTANTS.DEFAULT_SHADOW_BIAS,

      normalBias:
        LIGHTING_CONSTANTS.DEFAULT_SHADOW_NORMAL_BIAS

    })

})


export const LIGHTING_PROFILES:
  Readonly<Record<
    LightingProfile,
    LightingProfileConfiguration
  >> = {

    DAY: {

      ambient: {

        color: 0xffffff,

        intensity:
          LIGHTING_CONSTANTS.DEFAULT_AMBIENT_INTENSITY

      },

      hemisphere: {

        skyColor: 0xbfe3ff,

        groundColor: 0x667788,

        intensity:
          LIGHTING_CONSTANTS.DEFAULT_HEMISPHERE_INTENSITY

      },

      directional: {

        color: 0xfff4e5,

        intensity:
          LIGHTING_CONSTANTS.DEFAULT_DIRECTIONAL_INTENSITY,

        position: {

          x: -400,

          y: 800,

          z: 300

        },

        target: {

          x: 0,

          y: 0,

          z: 0

        }

      }

    },


    DAWN: {

      ambient: {

        color: 0xffc8a0,

        intensity: 0.25

      },

      hemisphere: {

        skyColor: 0xffb080,

        groundColor: 0x454860,

        intensity: 0.7

      },

      directional: {

        color: 0xffa060,

        intensity: 1.8,

        position: {

          x: 800,

          y: 200,

          z: 100

        },

        target: {

          x: 0,

          y: 0,

          z: 0

        }

      }

    },


    DUSK: {

      ambient: {

        color: 0xffb080,

        intensity: 0.2

      },

      hemisphere: {

        skyColor: 0xff8866,

        groundColor: 0x303850,

        intensity: 0.6

      },

      directional: {

        color: 0xff8844,

        intensity: 1.5,

        position: {

          x: -800,

          y: 180,

          z: -200

        },

        target: {

          x: 0,

          y: 0,

          z: 0

        }

      }

    },


    NIGHT: {

      ambient: {

        color: 0x6070a0,

        intensity: 0.15

      },

      hemisphere: {

        skyColor: 0x304080,

        groundColor: 0x101820,

        intensity: 0.25

      },

      directional: {

        color: 0x99bbff,

        intensity: 0.3,

        position: {

          x: 200,

          y: 600,

          z: -400

        },

        target: {

          x: 0,

          y: 0,

          z: 0

        }

      }

    }

}
