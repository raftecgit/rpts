import {
  ACESFilmicToneMapping,
  PCFSoftShadowMap,
  SRGBColorSpace
} from 'three'

import type {
  RendererConfiguration
} from '../../models/types/RenderingTypes'

import {
  RENDERING_CONSTANTS
} from '../../models/constants/RenderingConstants'

export const DEFAULT_RENDERER_CONFIGURATION:
  Readonly<RendererConfiguration> = Object.freeze({

    antialias: true,

    alpha: false,

    maxPixelRatio:
      RENDERING_CONSTANTS.MAX_PIXEL_RATIO,

    powerPreference: 'high-performance',

    shadowsEnabled: true,

    shadowMapType: PCFSoftShadowMap,

    toneMapping: ACESFilmicToneMapping,

    toneMappingExposure:
      RENDERING_CONSTANTS.DEFAULT_EXPOSURE,

    outputColorSpace: SRGBColorSpace,

    clearColor:
      RENDERING_CONSTANTS.DEFAULT_CLEAR_COLOR,

    clearAlpha:
      RENDERING_CONSTANTS.DEFAULT_CLEAR_ALPHA
})
