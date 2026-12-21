import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach
} from 'vitest'

import {
  ControlsManager
} from '../../../../models/core/ControlsManager'

import {
  DEFAULT_CONTROLS_CONFIGURATION
} from '../../../../config/rendering/default-controls'


describe('ControlsManager', () => {

  let manager: ControlsManager


  beforeEach(() => {

    manager = new ControlsManager()

  })


  afterEach(() => {

    manager.dispose()

  })


  it('should create a controls manager', () => {

    expect(manager).toBeDefined()

  })


  it('should not be initialized by default', () => {

    expect(manager.isInitialized()).toBe(false)

  })


  it('should use the default configuration', () => {

    expect(manager.getConfiguration())
      .toEqual(DEFAULT_CONTROLS_CONFIGURATION)

  })


  it('should enable damping by default', () => {

    expect(
      manager.getConfiguration().enableDamping
    ).toBe(true)

  })


  it('should enable zoom by default', () => {

    expect(
      manager.getConfiguration().enableZoom
    ).toBe(true)

  })


  it('should enable rotation by default', () => {

    expect(
      manager.getConfiguration().enableRotate
    ).toBe(true)

  })


  it('should enable pan by default', () => {

    expect(
      manager.getConfiguration().enablePan
    ).toBe(true)

  })


  it('should disable auto rotation by default', () => {

    expect(
      manager.getConfiguration().autoRotate
    ).toBe(false)

  })


  it('should support custom configuration', () => {

    const customManager = new ControlsManager({

      enableDamping: false,

      zoomSpeed: 2,

      minDistance: 10,

      maxDistance: 2000

    })

    const config = customManager.getConfiguration()

    expect(config.enableDamping).toBe(false)

    expect(config.zoomSpeed).toBe(2)

    expect(config.minDistance).toBe(10)

    expect(config.maxDistance).toBe(2000)

  })


  it('should protect the configuration', () => {

    expect(
      Object.isFrozen(manager.getConfiguration())
    ).toBe(true)

  })


  it('should reject invalid damping factors', () => {

    expect(() => new ControlsManager({

      dampingFactor: 1.5

    })).toThrow('Invalid damping factor.')

  })


  it('should reject negative damping factors', () => {

    expect(() => new ControlsManager({

      dampingFactor: -0.1

    })).toThrow('Invalid damping factor.')

  })


  it('should reject invalid distance limits', () => {

    expect(() => new ControlsManager({

      minDistance: 100,

      maxDistance: 50

    })).toThrow(
      'Invalid controls distance limits.'
    )

  })


  it('should reject negative distance limits', () => {

    expect(() => new ControlsManager({

      minDistance: -10

    })).toThrow(
      'Invalid controls distance limits.'
    )

  })


  it('should reject invalid zoom limits', () => {

    expect(() => new ControlsManager({

      minZoom: 10,

      maxZoom: 1

    })).toThrow(
      'Invalid controls zoom limits.'
    )

  })


  it('should reject invalid polar angles', () => {

    expect(() => new ControlsManager({

      maxPolarAngle: Math.PI * 2

    })).toThrow(
      'Invalid polar angle limits.'
    )

  })


  it('should reject non-finite configuration', () => {

    expect(() => new ControlsManager({

      zoomSpeed: Number.NaN

    })).toThrow(
      'Invalid numeric controls configuration.'
    )

  })


  it('should reject negative controls speed', () => {

    expect(() => new ControlsManager({

      rotateSpeed: -1

    })).toThrow(
      'Invalid controls speed.'
    )

  })


  it('should reject access before initialization', () => {

    expect(() => manager.getControls())
      .toThrow(
        'ControlsManager is not initialized.'
      )

  })


  it('should reject update before initialization', () => {

    expect(() => manager.update())
      .toThrow(
        'ControlsManager is not initialized.'
      )

  })


  it('should reject target access before initialization', () => {

    expect(() => manager.getTarget())
      .toThrow(
        'ControlsManager is not initialized.'
      )

  })


  it('should reject invalid runtime distance limits', () => {

    expect(() => manager.setDistanceLimits(100, 50))
      .toThrow(
        'Invalid controls distance limits.'
      )

  })


  it('should reject invalid runtime zoom limits', () => {

    expect(() => manager.setZoomLimits(10, 1))
      .toThrow(
        'Invalid controls zoom limits.'
      )

  })


  it('should allow disposal before initialization', () => {

    expect(() => manager.dispose())
      .not.toThrow()

  })


  it('should support repeated disposal', () => {

    manager.dispose()

    expect(() => manager.dispose())
      .not.toThrow()

    expect(manager.isInitialized())
      .toBe(false)

  })

})
