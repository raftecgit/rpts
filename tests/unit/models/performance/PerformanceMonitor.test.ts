import {

  describe,

  it,

  expect,

  beforeEach,

  afterEach,

  vi

} from 'vitest'

import {
  PerformanceMonitor
} from '../../../../models/performance/PerformanceMonitor'


describe('PerformanceMonitor', () => {

  let monitor: PerformanceMonitor


  beforeEach(() => {

    monitor = new PerformanceMonitor()

  })


  afterEach(() => {

    monitor.dispose()

  })


  function recordFrames(
    frameTimes: number[]
  ): void {

    let timestamp = 0

    for (const frameTimeMs of frameTimes) {

      timestamp += frameTimeMs

      monitor.recordFrame({

        timestamp,

        frameTimeMs

      })

    }

  }


  it('should create the performance monitor', () => {

    expect(monitor).toBeDefined()

  })


  it('should not be initialized by default', () => {

    expect(monitor.isInitialized()).toBe(false)

  })


  it('should initialize the monitor', () => {

    monitor.initialize()

    expect(monitor.isInitialized()).toBe(true)

  })


  it('should reject duplicate initialization', () => {

    monitor.initialize()

    expect(() => monitor.initialize())
      .toThrow('already initialized')

  })


  it('should reject frame recording before initialization', () => {

    expect(() => monitor.recordFrame({

      timestamp: 100,

      frameTimeMs: 16

    })).toThrow('not initialized')

  })


  it('should use the default target FPS', () => {

    expect(monitor.getConfiguration().targetFps)
      .toBe(60)

  })


  it('should support custom configuration', () => {

    const custom = new PerformanceMonitor({

      targetFps: 120,

      frameWindowSize: 240

    })

    expect(custom.getConfiguration().targetFps)
      .toBe(120)

    expect(custom.getConfiguration().frameWindowSize)
      .toBe(240)

  })


  it('should reject invalid target FPS', () => {

    expect(() => new PerformanceMonitor({

      targetFps: 0

    })).toThrow('must be positive')

  })


  it('should reject invalid update intervals', () => {

    expect(() => new PerformanceMonitor({

      updateIntervalMs: -1

    })).toThrow('must be positive')

  })


  it('should reject invalid frame window sizes', () => {

    expect(() => new PerformanceMonitor({

      frameWindowSize: 0

    })).toThrow('positive integers')

  })


  it('should reject invalid history limits', () => {

    expect(() => new PerformanceMonitor({

      maxHistorySamples: 1.5

    })).toThrow('positive integers')

  })


  it('should reject invalid threshold ordering', () => {

    expect(() => new PerformanceMonitor({

      thresholds: {

        excellent: 20

      }

    })).toThrow('descending order')

  })


  it('should report unknown performance without samples', () => {

    monitor.initialize()

    expect(monitor.getSnapshot().classification)
      .toBe('UNKNOWN')

  })


  it('should record frame samples', () => {

    monitor.initialize()

    recordFrames([16, 16, 16])

    expect(monitor.getFrameMetrics().totalFrames)
      .toBe(3)

  })


  it('should calculate current FPS', () => {

    monitor.initialize()

    recordFrames([20])

    expect(monitor.getFrameMetrics().currentFps)
      .toBe(50)

  })


  it('should calculate average FPS', () => {

    monitor.initialize()

    recordFrames([10, 20, 30])

    expect(monitor.getFrameMetrics().averageFps)
      .toBeCloseTo(50)

  })


  it('should calculate minimum FPS', () => {

    monitor.initialize()

    recordFrames([10, 20, 40])

    expect(monitor.getFrameMetrics().minimumFps)
      .toBeCloseTo(25)

  })


  it('should calculate maximum FPS', () => {

    monitor.initialize()

    recordFrames([10, 20, 40])

    expect(monitor.getFrameMetrics().maximumFps)
      .toBeCloseTo(100)

  })


  it('should calculate average frame time', () => {

    monitor.initialize()

    recordFrames([10, 20, 30])

    expect(monitor.getFrameMetrics().averageFrameTimeMs)
      .toBe(20)

  })


  it('should calculate minimum frame time', () => {

    monitor.initialize()

    recordFrames([10, 20, 30])

    expect(monitor.getFrameMetrics().minimumFrameTimeMs)
      .toBe(10)

  })


  it('should calculate maximum frame time', () => {

    monitor.initialize()

    recordFrames([10, 20, 30])

    expect(monitor.getFrameMetrics().maximumFrameTimeMs)
      .toBe(30)

  })


  it('should calculate P95 frame time', () => {

    monitor.initialize()

    recordFrames(

      Array.from(
        { length: 100 },
        (_, index) => index + 1
      )

    )

    expect(monitor.getFrameMetrics().p95FrameTimeMs)
      .toBe(95)

  })


  it('should calculate target frame time', () => {

    expect(monitor.getFrameMetrics().targetFrameTimeMs)
      .toBeCloseTo(16.6667)

  })


  it('should limit the frame sample window', () => {

    monitor = new PerformanceMonitor({

      frameWindowSize: 3

    })

    monitor.initialize()

    recordFrames([10, 20, 30, 40, 50])

    const metrics = monitor.getFrameMetrics()

    expect(metrics.totalFrames).toBe(5)

    expect(metrics.sampledFrames).toBe(3)

    expect(metrics.averageFrameTimeMs).toBe(40)

  })


  it('should reject invalid frame durations', () => {

    monitor.initialize()

    expect(() => monitor.recordFrame({

      timestamp: 100,

      frameTimeMs: 0

    })).toThrow('Invalid frame sample')

  })


  it('should reject non-finite frame durations', () => {

    monitor.initialize()

    expect(() => monitor.recordFrame({

      timestamp: 100,

      frameTimeMs: Infinity

    })).toThrow('Invalid frame sample')

  })


  it('should reject timestamps moving backwards', () => {

    monitor.initialize()

    monitor.recordFrame({

      timestamp: 100,

      frameTimeMs: 16

    })

    expect(() => monitor.recordFrame({

      timestamp: 90,

      frameTimeMs: 16

    })).toThrow('strictly increasing')

  })


  it('should classify excellent performance', () => {

    expect(monitor.classifyPerformance(60))
      .toBe('EXCELLENT')

  })


  it('should classify good performance', () => {

    expect(monitor.classifyPerformance(45))
      .toBe('GOOD')

  })


  it('should classify acceptable performance', () => {

    expect(monitor.classifyPerformance(30))
      .toBe('ACCEPTABLE')

  })


  it('should classify poor performance', () => {

    expect(monitor.classifyPerformance(15))
      .toBe('POOR')

  })


  it('should classify critical performance', () => {

    expect(monitor.classifyPerformance(10))
      .toBe('CRITICAL')

  })


  it('should support custom classification thresholds', () => {

    monitor = new PerformanceMonitor({

      thresholds: {

        excellent: 120,

        good: 90,

        acceptable: 60,

        poor: 30

      }

    })

    expect(monitor.classifyPerformance(75))
      .toBe('ACCEPTABLE')

  })


  it('should update renderer metrics', () => {

    monitor.initialize()

    monitor.updateRendererMetrics({

      frame: 10,

      drawCalls: 125,

      triangles: 50000,

      points: 0,

      lines: 202,

      geometries: 32,

      textures: 10,

      programs: 5

    })

    expect(monitor.getSnapshot().renderer.drawCalls)
      .toBe(125)

    expect(monitor.getSnapshot().renderer.triangles)
      .toBe(50000)

  })


  it('should update scene metrics', () => {

    monitor.initialize()

    monitor.updateSceneMetrics({

      totalObjects: 1500,

      registeredObjects: 1200,

      meshes: 1000

    })

    expect(monitor.getSnapshot().scene.totalObjects)
      .toBe(1500)

  })


  it('should support partial scene metric updates', () => {

    monitor.initialize()

    monitor.updateSceneMetrics({

      totalObjects: 1500

    })

    monitor.updateSceneMetrics({

      registeredObjects: 1200

    })

    const scene = monitor.getSnapshot().scene

    expect(scene.totalObjects).toBe(1500)

    expect(scene.registeredObjects).toBe(1200)

  })


  it('should update resource metrics', () => {

    monitor.initialize()

    monitor.updateResourceMetrics({

      cachedMaterials: 32,

      cachedGeometries: 33

    })

    expect(monitor.getSnapshot().resources.cachedMaterials)
      .toBe(32)

  })


  it('should convert geometry buffer bytes to MiB', () => {

    monitor.initialize()

    monitor.updateResourceMetrics({

      geometryBufferBytes: 2 * 1024 * 1024

    })

    expect(monitor.getSnapshot().resources.geometryBufferMiB)
      .toBe(2)

  })


  it('should update interaction metrics', () => {

    monitor.initialize()

    monitor.updateInteractionMetrics({

      selectedObjects: 3,

      raycastCount: 100,

      successfulPicks: 80,

      missedPicks: 20

    })

    expect(monitor.getSnapshot().interaction.selectedObjects)
      .toBe(3)

    expect(monitor.getSnapshot().interaction.raycastCount)
      .toBe(100)

  })


  it('should reject negative metric values', () => {

    monitor.initialize()

    expect(() => monitor.updateSceneMetrics({

      totalObjects: -1

    })).toThrow('Invalid performance metric')

  })


  it('should record historical samples', () => {

    monitor.initialize()

    recordFrames([16, 1000, 1000])

    expect(monitor.getHistory()).toHaveLength(3)

  })


  it('should respect the history sampling interval', () => {

    monitor.initialize()

    recordFrames([16, 16, 16, 16])

    expect(monitor.getHistory()).toHaveLength(1)

  })


  it('should limit historical samples', () => {

    monitor = new PerformanceMonitor({

      maxHistorySamples: 2,

      historyIntervalMs: 10

    })

    monitor.initialize()

    recordFrames([20, 20, 20, 20])

    expect(monitor.getHistory()).toHaveLength(2)

  })


  it('should support disabling history', () => {

    monitor.initialize()

    monitor.setHistoryEnabled(false)

    recordFrames([16, 1000, 1000])

    expect(monitor.getHistory()).toHaveLength(0)

  })


  it('should clear historical samples', () => {

    monitor.initialize()

    recordFrames([16, 1000])

    monitor.clearHistory()

    expect(monitor.getHistory()).toHaveLength(0)

  })


  it('should protect internal historical samples', () => {

    monitor.initialize()

    recordFrames([20])

    const history = monitor.getHistory()

    history[0]!.averageFps = 999

    expect(monitor.getHistory()[0]!.averageFps)
      .toBe(50)

  })


  it('should publish performance events', () => {

    monitor.initialize()

    const listener = vi.fn()

    monitor.subscribe(listener)

    recordFrames([20])

    expect(listener).toHaveBeenCalledTimes(1)

  })


  it('should respect publication intervals', () => {

    monitor.initialize()

    const listener = vi.fn()

    monitor.subscribe(listener)

    recordFrames([20, 20, 20, 500])

    expect(listener).toHaveBeenCalledTimes(2)

  })


  it('should support event unsubscription', () => {

    monitor.initialize()

    const listener = vi.fn()

    const unsubscribe = monitor.subscribe(listener)

    unsubscribe()

    recordFrames([20])

    expect(listener).not.toHaveBeenCalled()

  })


  it('should protect internal snapshot metrics', () => {

    monitor.initialize()

    monitor.updateSceneMetrics({

      totalObjects: 100

    })

    const snapshot = monitor.getSnapshot()

    snapshot.scene.totalObjects = 999

    expect(monitor.getSnapshot().scene.totalObjects)
      .toBe(100)

  })


  it('should support disabling the monitor', () => {

    monitor.initialize()

    monitor.setEnabled(false)

    recordFrames([20, 20, 20])

    expect(monitor.getFrameMetrics().totalFrames)
      .toBe(0)

  })


  it('should support updating target FPS', () => {

    monitor.initialize()

    monitor.setTargetFps(120)

    expect(monitor.getFrameMetrics().targetFps)
      .toBe(120)

    expect(monitor.getFrameMetrics().targetFrameTimeMs)
      .toBeCloseTo(8.3333)

  })


  it('should provide monitor state', () => {

    monitor.initialize()

    recordFrames([20])

    const state = monitor.getState()

    expect(state.initialized).toBe(true)

    expect(state.enabled).toBe(true)

    expect(state.historySamples).toBe(1)

  })


  it('should reset performance metrics', () => {

    monitor.initialize()

    recordFrames([20, 20])

    monitor.updateSceneMetrics({

      totalObjects: 100

    })

    monitor.reset()

    expect(monitor.getFrameMetrics().totalFrames)
      .toBe(0)

    expect(monitor.getHistory()).toHaveLength(0)

    expect(monitor.getSnapshot().scene.totalObjects)
      .toBe(0)

    expect(monitor.isInitialized()).toBe(true)

  })


  it('should dispose the monitor', () => {

    monitor.initialize()

    recordFrames([20])

    monitor.dispose()

    expect(monitor.isInitialized()).toBe(false)

    expect(monitor.getHistory()).toHaveLength(0)

  })


  it('should support repeated disposal', () => {

    monitor.dispose()

    expect(() => monitor.dispose()).not.toThrow()

  })


  it('should support reinitialization', () => {

    monitor.initialize()

    monitor.dispose()

    monitor.initialize()

    expect(monitor.isInitialized()).toBe(true)

    expect(monitor.getFrameMetrics().totalFrames)
      .toBe(0)

  })

})
