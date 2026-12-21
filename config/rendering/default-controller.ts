import type {
  RenderingControllerConfiguration
} from '../../models/types/RenderingControllerTypes'


export const DEFAULT_CONTROLLER_CONFIGURATION:
  Readonly<RenderingControllerConfiguration> =
    Object.freeze({

      autoStart: true,

      autoResize: true,

      environmentEnabled: true,

      gridEnabled: true,

      axesEnabled: true,

      interactionEnabled: true,

      performanceEnabled: true,

      demonstrationSceneEnabled: true,

      statisticsIntervalMs: 500

    })


export function createControllerConfiguration(

  overrides: Partial<RenderingControllerConfiguration> = {}

): Readonly<RenderingControllerConfiguration> {

  const configuration: RenderingControllerConfiguration = {

    ...DEFAULT_CONTROLLER_CONFIGURATION,

    ...overrides

  }

  const booleanProperties = [

    'autoStart',

    'autoResize',

    'environmentEnabled',

    'gridEnabled',

    'axesEnabled',

    'interactionEnabled',

    'performanceEnabled',

    'demonstrationSceneEnabled'

  ] as const

  for (const property of booleanProperties) {

    if (typeof configuration[property] !== 'boolean') {

      throw new Error(
        `Invalid controller configuration: ${property}.`
      )

    }

  }

  if (

    !Number.isFinite(configuration.statisticsIntervalMs) ||

    configuration.statisticsIntervalMs <= 0

  ) {

    throw new Error(
      'Statistics interval must be positive.'
    )

  }

  return Object.freeze(configuration)

}
