import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach
} from 'vitest'

import {
  PerspectiveCamera,
  OrthographicCamera
} from 'three'

import {
  CameraManager
} from '../../../../models/core/CameraManager'


describe('CameraManager', () => {

  let manager: CameraManager


  beforeEach(() => {

    manager = new CameraManager()

  })


  afterEach(() => {

    manager.dispose()

  })


  it('should create a camera manager', () => {

    expect(manager).toBeDefined()

    expect(manager.isInitialized()).toBe(false)

  })


  it('should initialize both cameras', () => {

    manager.initialize()

    expect(manager.isInitialized()).toBe(true)

  })


  it('should create a perspective camera', () => {

    manager.initialize()

    expect(manager.getPerspectiveCamera())
      .toBeInstanceOf(PerspectiveCamera)

  })


  it('should create an orthographic camera', () => {

    manager.initialize()

    expect(manager.getOrthographicCamera())
      .toBeInstanceOf(OrthographicCamera)

  })


  it('should use perspective mode by default', () => {

    manager.initialize()

    expect(manager.getMode())
      .toBe('PERSPECTIVE')

  })


  it('should switch to orthographic mode', () => {

    manager.initialize()

    manager.setMode('ORTHOGRAPHIC')

    expect(manager.getActiveCamera())
      .toBeInstanceOf(OrthographicCamera)

  })


  it('should switch back to perspective mode', () => {

    manager.initialize()

    manager.setMode('ORTHOGRAPHIC')

    manager.setMode('PERSPECTIVE')

    expect(manager.getActiveCamera())
      .toBeInstanceOf(PerspectiveCamera)

  })


  it('should preserve position when switching modes', () => {

    manager.initialize()

    manager.setPosition({

      x: 100,

      y: 200,

      z: 300

    })

    manager.setMode('ORTHOGRAPHIC')

    expect(manager.getPosition()).toEqual({

      x: 100,

      y: 200,

      z: 300

    })

  })


  it('should update camera position', () => {

    manager.initialize()

    manager.setPosition({

      x: 100,

      y: 200,

      z: 300

    })

    expect(manager.getPosition()).toEqual({

      x: 100,

      y: 200,

      z: 300

    })

  })


  it('should update camera target', () => {

    manager.initialize()

    manager.setTarget({

      x: 50,

      y: 0,

      z: 100

    })

    expect(manager.getTarget()).toEqual({

      x: 50,

      y: 0,

      z: 100

    })

  })


  it('should apply the top preset', () => {

    manager.initialize()

    manager.setPreset('TOP')

    const position = manager.getPosition()

    expect(position.x).toBe(0)

    expect(position.y).toBeGreaterThan(0)

    expect(position.z).toBe(0)

  })


  it('should apply the bottom preset', () => {

    manager.initialize()

    manager.setPreset('BOTTOM')

    expect(manager.getPosition().y)
      .toBeLessThan(0)

  })


  it('should apply the front preset', () => {

    manager.initialize()

    manager.setPreset('FRONT')

    expect(manager.getPosition().z)
      .toBeGreaterThan(0)

  })


  it('should apply the rear preset', () => {

    manager.initialize()

    manager.setPreset('REAR')

    expect(manager.getPosition().z)
      .toBeLessThan(0)

  })


  it('should apply the left preset', () => {

    manager.initialize()

    manager.setPreset('LEFT')

    expect(manager.getPosition().x)
      .toBeLessThan(0)

  })


  it('should apply the right preset', () => {

    manager.initialize()

    manager.setPreset('RIGHT')

    expect(manager.getPosition().x)
      .toBeGreaterThan(0)

  })


  it('should apply the isometric preset', () => {

    manager.initialize()

    manager.setPreset('ISOMETRIC')

    const position = manager.getPosition()

    expect(position.x).toBeGreaterThan(0)

    expect(position.y).toBeGreaterThan(0)

    expect(position.z).toBeGreaterThan(0)

    expect(position.x).toBeCloseTo(position.y)

    expect(position.y).toBeCloseTo(position.z)

  })


  it('should apply presets relative to the target', () => {

    manager.initialize()

    manager.setTarget({

      x: 100,

      y: 0,

      z: 200

    })

    manager.setPreset('TOP')

    expect(manager.getPosition()).toEqual({

      x: 100,

      y: 1000,

      z: 200

    })

  })


  it('should update the perspective aspect ratio', () => {

    manager.initialize()

    manager.resize(1920, 1080)

    expect(
      manager.getPerspectiveCamera().aspect
    ).toBeCloseTo(1920 / 1080)

  })


  it('should resize the orthographic frustum', () => {

    manager.initialize()

    manager.resize(1600, 800)

    const camera =
      manager.getOrthographicCamera()

    expect(camera.left).toBe(-800)

    expect(camera.right).toBe(800)

    expect(camera.top).toBe(400)

    expect(camera.bottom).toBe(-400)

  })


  it('should update camera zoom', () => {

    manager.initialize()

    manager.setZoom(2)

    expect(manager.getZoom()).toBe(2)

  })


  it('should reject invalid zoom', () => {

    manager.initialize()

    expect(() => manager.setZoom(0))
      .toThrow('Invalid camera zoom.')

  })


  it('should reject invalid viewport dimensions', () => {

    manager.initialize()

    expect(() => manager.resize(0, 720))
      .toThrow(
        'Invalid camera viewport dimensions.'
      )

  })


  it('should reject duplicate initialization', () => {

    manager.initialize()

    expect(() => manager.initialize())
      .toThrow(
        'CameraManager is already initialized.'
      )

  })


  it('should provide the current camera state', () => {

    manager.initialize()

    manager.setPreset('TOP')

    const state = manager.getState()

    expect(state.mode).toBe('PERSPECTIVE')

    expect(state.preset).toBe('TOP')

    expect(state.zoom).toBe(1)

  })


  it('should dispose both cameras', () => {

    manager.initialize()

    manager.dispose()

    expect(manager.isInitialized()).toBe(false)

  })


  it('should support repeated disposal', () => {

    manager.initialize()

    manager.dispose()

    expect(() => manager.dispose())
      .not.toThrow()

  })


  it('should support reinitialization', () => {

    manager.initialize()

    manager.dispose()

    manager.initialize()

    expect(manager.isInitialized()).toBe(true)

  })


  it('should reject invalid clipping planes', () => {

    const invalidManager = new CameraManager({

      perspective: {

        near: 100,

        far: 10

      }

    })

    expect(() => invalidManager.initialize())
      .toThrow('Invalid camera clipping planes.')

  })


  it('should reject invalid camera coordinates', () => {

    manager.initialize()

    expect(() => manager.setPosition({

      x: Number.NaN,

      y: 100,

      z: 100

    })).toThrow('Invalid camera coordinates.')

  })

})
