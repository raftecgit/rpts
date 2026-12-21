import {

  describe,

  it,

  expect,

  beforeEach,

  afterEach,

  vi

} from 'vitest'

import {
  RenderingController
} from '../../../../models/core/RenderingController'


describe('RenderingController', () => {

  let controller: RenderingController


  beforeEach(() => {

    controller = new RenderingController()

  })


  afterEach(() => {

    controller.dispose()

  })


  it('should create the rendering controller', () => {

    expect(controller).toBeDefined()

  })


  it('should start in CREATED state', () => {

    expect(controller.getLifecycleState())
      .toBe('CREATED')

  })


  it('should not be initialized by default', () => {

    expect(controller.isInitialized())
      .toBe(false)

  })


  it('should not be running by default', () => {

    expect(controller.isRunning())
      .toBe(false)

  })


  it('should provide the initial controller state', () => {

    const state = controller.getState()

    expect(state.state).toBe('CREATED')

    expect(state.initialized).toBe(false)

    expect(state.running).toBe(false)

    expect(state.viewport).toBeNull()

    expect(state.camera).toBeNull()

    expect(state.error).toBeNull()

  })


  it('should provide default configuration', () => {

    expect(controller.getConfiguration().autoStart)
      .toBe(true)

  })


  it('should support configuration overrides', () => {

    const custom = new RenderingController({

      autoStart: false,

      autoResize: false,

      gridEnabled: false

    })

    expect(custom.getConfiguration().autoStart)
      .toBe(false)

    expect(custom.getConfiguration().autoResize)
      .toBe(false)

    expect(custom.getConfiguration().gridEnabled)
      .toBe(false)

    custom.dispose()

  })


  it('should reject invalid configuration', () => {

    expect(() => new RenderingController({

      statisticsIntervalMs: 0

    })).toThrow()

  })


  it('should provide the renderer manager', () => {

    expect(controller.getRendererManager())
      .toBeDefined()

  })


  it('should provide the scene manager', () => {

    expect(controller.getSceneManager())
      .toBeDefined()

  })


  it('should provide the camera manager', () => {

    expect(controller.getCameraManager())
      .toBeDefined()

  })


  it('should provide the lighting manager', () => {

    expect(controller.getLightingManager())
      .toBeDefined()

  })


  it('should provide the render loop', () => {

    expect(controller.getRenderLoop())
      .toBeDefined()

  })


  it('should provide the controls manager', () => {

    expect(controller.getControlsManager())
      .toBeDefined()

  })


  it('should provide the ground plane', () => {

    expect(controller.getGroundPlane())
      .toBeDefined()

  })


  it('should provide the grid system', () => {

    expect(controller.getGridSystem())
      .toBeDefined()

  })


  it('should provide the world axes', () => {

    expect(controller.getWorldAxes())
      .toBeDefined()

  })


  it('should provide the material library', () => {

    expect(controller.getMaterialLibrary())
      .toBeDefined()

  })


  it('should provide the geometry library', () => {

    expect(controller.getGeometryLibrary())
      .toBeDefined()

  })


  it('should provide the object registry', () => {

    expect(controller.getObjectRegistry())
      .toBeDefined()

  })


  it('should provide the interaction manager', () => {

    expect(controller.getInteractionManager())
      .toBeDefined()

  })


  it('should provide the performance monitor', () => {

    expect(controller.getPerformanceMonitor())
      .toBeDefined()

  })


  it('should reject startup before initialization', () => {

    expect(() => controller.start())
      .toThrow('not initialized')

  })


  it('should reject rendering before initialization', () => {

    expect(() => controller.renderOnce())
      .toThrow('not initialized')

  })


  it('should reject resize before initialization', () => {

    expect(() => controller.resize(800, 600))
      .toThrow('not initialized')

  })


  it('should reject camera changes before initialization', () => {

    expect(() => controller.setCameraMode('ORTHOGRAPHIC'))
      .toThrow('not initialized')

  })


  it('should reject grid changes before initialization', () => {

    expect(() => controller.setGridVisible(false))
      .toThrow('not initialized')

  })


  it('should reject selection before initialization', () => {

    expect(() => controller.selectObject('CNT-001'))
      .toThrow('not initialized')

  })


  it('should reject statistics before initialization', () => {

    expect(() => controller.getStatistics())
      .toThrow('not initialized')

  })


  it('should provide an empty initial selection', () => {

    expect(controller.getSelectedIds())
      .toEqual([])

  })


  it('should dispose the controller', () => {

    controller.dispose()

    expect(controller.getLifecycleState())
      .toBe('DISPOSED')

    expect(controller.isInitialized())
      .toBe(false)

  })


  it('should support repeated disposal', () => {

    controller.dispose()

    expect(() => controller.dispose())
      .not.toThrow()

  })


  it('should emit lifecycle events', () => {

    const listener = vi.fn()

    controller.subscribe(listener)

    controller.dispose()

    expect(listener).toHaveBeenCalledWith(

      expect.objectContaining({

        type: 'STATE_CHANGED',

        state: 'DISPOSED'

      })

    )

  })


  it('should emit disposal events', () => {

    const listener = vi.fn()

    controller.subscribe(listener)

    controller.dispose()

    expect(listener).toHaveBeenCalledWith(

      expect.objectContaining({

        type: 'DISPOSED'

      })

    )

  })


  it('should support event unsubscription', () => {

    const listener = vi.fn()

    const unsubscribe =
      controller.subscribe(listener)

    unsubscribe()

    controller.dispose()

    expect(listener).not.toHaveBeenCalled()

  })


  it('should reject initialization after disposal', () => {

    controller.dispose()

    expect(() => {

      controller.initialize({} as HTMLElement)

    }).toThrow('DISPOSED')

  })


  it('should isolate event listener failures', () => {

    const consoleSpy =
      vi.spyOn(console, 'error').mockImplementation(() => {})

    try {

      controller.subscribe(() => {

        throw new Error('Listener failure')

      })

      const listener = vi.fn()

      controller.subscribe(listener)

      expect(() => controller.dispose())
        .not.toThrow()

      expect(listener).toHaveBeenCalled()

    } finally {

      consoleSpy.mockRestore()

    }

  })

})
