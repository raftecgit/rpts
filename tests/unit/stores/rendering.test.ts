import {

  describe,

  it,

  expect,

  beforeEach

} from 'vitest'

import {

  createPinia,

  setActivePinia

} from 'pinia'

import {
  useRenderingStore
} from '../../../app/stores/rendering'

import {
  RenderingController
} from '../../../models/core/RenderingController'

import {
  PerformanceMonitor
} from '../../../models/performance/PerformanceMonitor'


describe('Rendering Store', () => {

  beforeEach(() => {

    setActivePinia(createPinia())

  })


  it('should create the rendering store', () => {

    expect(useRenderingStore()).toBeDefined()

  })


  it('should start in CREATED state', () => {

    expect(useRenderingStore().lifecycleState)
      .toBe('CREATED')

  })


  it('should not be initialized by default', () => {

    expect(useRenderingStore().initialized)
      .toBe(false)

  })


  it('should not be running by default', () => {

    expect(useRenderingStore().running)
      .toBe(false)

  })


  it('should have no viewport initially', () => {

    expect(useRenderingStore().viewport)
      .toBeNull()

  })


  it('should have no camera initially', () => {

    expect(useRenderingStore().camera)
      .toBeNull()

  })


  it('should have no selected objects initially', () => {

    expect(useRenderingStore().selectedCount)
      .toBe(0)

  })


  it('should provide empty selected IDs', () => {

    expect(useRenderingStore().selectedIds)
      .toEqual([])

  })


  it('should provide zero initial FPS', () => {

    expect(useRenderingStore().fps)
      .toBe(0)

  })


  it('should provide zero initial draw calls', () => {

    expect(useRenderingStore().drawCalls)
      .toBe(0)

  })


  it('should provide zero registered objects', () => {

    expect(useRenderingStore().registeredObjects)
      .toBe(0)

  })


  it('should provide unknown performance initially', () => {

    expect(useRenderingStore().performanceClassification)
      .toBe('UNKNOWN')

  })


  it('should not have errors initially', () => {

    expect(useRenderingStore().hasError)
      .toBe(false)

  })


  it('should update controller snapshots', () => {

    const store = useRenderingStore()

    const controller = new RenderingController()

    try {

      store.updateSnapshot(controller.getState())

      expect(store.snapshot).not.toBeNull()

      expect(store.lifecycleState).toBe('CREATED')

    } finally {

      controller.dispose()

    }

  })


  it('should update performance snapshots', () => {

    const store = useRenderingStore()

    const monitor = new PerformanceMonitor()

    monitor.initialize()

    monitor.recordFrame({

      timestamp: 20,

      frameTimeMs: 20

    })

    store.updatePerformance(monitor.getSnapshot())

    expect(store.fps).toBe(50)

    expect(store.averageFps).toBe(50)

    monitor.dispose()

  })


  it('should expose renderer statistics', () => {

    const store = useRenderingStore()

    const monitor = new PerformanceMonitor()

    monitor.initialize()

    monitor.updateRendererMetrics({

      frame: 1,

      drawCalls: 125,

      triangles: 50000,

      points: 0,

      lines: 202,

      geometries: 10,

      textures: 2,

      programs: 3

    })

    store.updatePerformance(monitor.getSnapshot())

    expect(store.drawCalls).toBe(125)

    expect(store.triangles).toBe(50000)

    monitor.dispose()

  })


  it('should register rendering events', () => {

    const store = useRenderingStore()

    store.addEvent('INITIALIZED', 'System ready.')

    expect(store.eventCount).toBe(1)

    expect(store.events[0]?.message)
      .toBe('System ready.')

  })


  it('should generate sequential event IDs', () => {

    const store = useRenderingStore()

    store.addEvent('TEST', 'First event')

    store.addEvent('TEST', 'Second event')

    expect(store.events[0]?.id).toBe(1)

    expect(store.events[1]?.id).toBe(2)

  })


  it('should limit the event history', () => {

    const store = useRenderingStore()

    for (let index = 0; index < 250; index++) {

      store.addEvent('TEST', `Event ${index}`)

    }

    expect(store.eventCount).toBe(200)

    expect(store.events[0]?.id).toBe(51)

  })


  it('should clear rendering events', () => {

    const store = useRenderingStore()

    store.addEvent('TEST', 'Test event')

    store.clearEvents()

    expect(store.eventCount).toBe(0)

  })


  it('should handle controller initialization events', () => {

    const store = useRenderingStore()

    store.handleControllerEvent({

      type: 'INITIALIZED',

      state: 'READY',

      timestamp: 1000

    })

    expect(store.eventCount).toBe(1)

    expect(store.events[0]?.type)
      .toBe('INITIALIZED')

  })


  it('should handle controller state events', () => {

    const store = useRenderingStore()

    store.handleControllerEvent({

      type: 'STATE_CHANGED',

      state: 'RUNNING',

      timestamp: 1000

    })

    expect(store.events[0]?.message)
      .toBe('Rendering state: RUNNING')

  })


  it('should ignore hover events in the console', () => {

    const store = useRenderingStore()

    store.handleControllerEvent({

      type: 'HOVER_CHANGED',

      state: 'RUNNING',

      timestamp: 1000

    })

    expect(store.eventCount).toBe(0)

  })


  it('should ignore resize events in the console', () => {

    const store = useRenderingStore()

    store.handleControllerEvent({

      type: 'RESIZED',

      state: 'RUNNING',

      timestamp: 1000

    })

    expect(store.eventCount).toBe(0)

  })


  it('should handle performance events without logging', () => {

    const store = useRenderingStore()

    const monitor = new PerformanceMonitor()

    monitor.initialize()

    monitor.recordFrame({

      timestamp: 20,

      frameTimeMs: 20

    })

    store.handleControllerEvent({

      type: 'PERFORMANCE_UPDATED',

      state: 'RUNNING',

      timestamp: 1000,

      data: monitor.getSnapshot()

    })

    expect(store.fps).toBe(50)

    expect(store.eventCount).toBe(0)

    monitor.dispose()

  })


  it('should register rendering errors', () => {

    const store = useRenderingStore()

    store.setError({

      message: 'WebGL initialization failed',

      source: 'RendererManager',

      timestamp: 1000

    })

    expect(store.hasError).toBe(true)

    expect(store.error?.source)
      .toBe('RendererManager')

  })


  it('should handle controller error events', () => {

    const store = useRenderingStore()

    store.handleControllerEvent({

      type: 'ERROR',

      state: 'ERROR',

      timestamp: 1000,

      data: {

        message: 'Rendering failure',

        source: 'RenderLoop',

        timestamp: 1000

      }

    })

    expect(store.hasError).toBe(true)

    expect(store.events[0]?.level).toBe('ERROR')

  })


  it('should clear errors', () => {

    const store = useRenderingStore()

    store.setError({

      message: 'Test error',

      source: 'Test',

      timestamp: 1000

    })

    store.clearError()

    expect(store.hasError).toBe(false)

  })


  it('should reset the rendering store', () => {

    const store = useRenderingStore()

    store.addEvent('TEST', 'Test event')

    store.setError({

      message: 'Test error',

      source: 'Test',

      timestamp: 1000

    })

    store.resetRendering()

    expect(store.eventCount).toBe(0)

    expect(store.hasError).toBe(false)

    expect(store.lifecycleState).toBe('CREATED')

    expect(store.performance).toBeNull()

  })

})
