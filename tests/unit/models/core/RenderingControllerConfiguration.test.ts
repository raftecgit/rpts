import {
  describe,
  it,
  expect
} from 'vitest'

import {

  DEFAULT_CONTROLLER_CONFIGURATION,

  createControllerConfiguration

} from '../../../../config/rendering/default-controller'


describe('RenderingControllerConfiguration', () => {


  it('should provide default configuration', () => {

    expect(DEFAULT_CONTROLLER_CONFIGURATION)
      .toBeDefined()

  })


  it('should enable automatic startup', () => {

    expect(DEFAULT_CONTROLLER_CONFIGURATION.autoStart)
      .toBe(true)

  })


  it('should enable automatic resize', () => {

    expect(DEFAULT_CONTROLLER_CONFIGURATION.autoResize)
      .toBe(true)

  })


  it('should enable the terminal environment', () => {

    expect(DEFAULT_CONTROLLER_CONFIGURATION.environmentEnabled)
      .toBe(true)

  })


  it('should enable the metric grid', () => {

    expect(DEFAULT_CONTROLLER_CONFIGURATION.gridEnabled)
      .toBe(true)

  })


  it('should enable world axes', () => {

    expect(DEFAULT_CONTROLLER_CONFIGURATION.axesEnabled)
      .toBe(true)

  })


  it('should enable object interaction', () => {

    expect(DEFAULT_CONTROLLER_CONFIGURATION.interactionEnabled)
      .toBe(true)

  })


  it('should enable performance monitoring', () => {

    expect(DEFAULT_CONTROLLER_CONFIGURATION.performanceEnabled)
      .toBe(true)

  })


  it('should enable the demonstration scene', () => {

    expect(
      DEFAULT_CONTROLLER_CONFIGURATION.demonstrationSceneEnabled
    ).toBe(true)

  })


  it('should use the default statistics interval', () => {

    expect(
      DEFAULT_CONTROLLER_CONFIGURATION.statisticsIntervalMs
    ).toBe(500)

  })


  it('should create configuration using defaults', () => {

    const configuration =
      createControllerConfiguration()

    expect(configuration)
      .toEqual(DEFAULT_CONTROLLER_CONFIGURATION)

  })


  it('should support configuration overrides', () => {

    const configuration =
      createControllerConfiguration({

        autoStart: false,

        gridEnabled: false,

        statisticsIntervalMs: 1000

      })

    expect(configuration.autoStart)
      .toBe(false)

    expect(configuration.gridEnabled)
      .toBe(false)

    expect(configuration.statisticsIntervalMs)
      .toBe(1000)

  })


  it('should preserve unspecified defaults', () => {

    const configuration =
      createControllerConfiguration({

        axesEnabled: false

      })

    expect(configuration.autoStart)
      .toBe(true)

    expect(configuration.performanceEnabled)
      .toBe(true)

  })


  it('should reject zero statistics intervals', () => {

    expect(() => createControllerConfiguration({

      statisticsIntervalMs: 0

    })).toThrow('Statistics interval must be positive')

  })


  it('should reject negative statistics intervals', () => {

    expect(() => createControllerConfiguration({

      statisticsIntervalMs: -500

    })).toThrow('Statistics interval must be positive')

  })


  it('should reject infinite statistics intervals', () => {

    expect(() => createControllerConfiguration({

      statisticsIntervalMs: Infinity

    })).toThrow('Statistics interval must be positive')

  })


  it('should reject NaN statistics intervals', () => {

    expect(() => createControllerConfiguration({

      statisticsIntervalMs: NaN

    })).toThrow('Statistics interval must be positive')

  })


  it('should reject invalid boolean properties', () => {

    expect(() => createControllerConfiguration({

      autoStart: 'true' as unknown as boolean

    })).toThrow('Invalid controller configuration')

  })


  it('should protect default configuration', () => {

    expect(
      Object.isFrozen(DEFAULT_CONTROLLER_CONFIGURATION)
    ).toBe(true)

  })


  it('should protect generated configuration', () => {

    const configuration =
      createControllerConfiguration()

    expect(Object.isFrozen(configuration))
      .toBe(true)

  })


  it('should not modify default configuration', () => {

    createControllerConfiguration({

      autoStart: false,

      statisticsIntervalMs: 2000

    })

    expect(DEFAULT_CONTROLLER_CONFIGURATION.autoStart)
      .toBe(true)

    expect(
      DEFAULT_CONTROLLER_CONFIGURATION.statisticsIntervalMs
    ).toBe(500)

  })

})
