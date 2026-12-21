import {

  describe,

  it,

  expect,

  beforeEach,

  afterEach,

  vi

} from 'vitest'


import {

  RenderLoop

} from '../../../../models/core/RenderLoop'


import type {

  FrameScheduler,

  RenderFrame

} from '../../../../models/types/RenderLoopTypes'


class MockFrameScheduler implements FrameScheduler {

  private nextHandle = 1

  private callbacks = new Map<

    number,

    (timestamp: number) => void

  >()


  public request(
    callback: (timestamp: number) => void
  ): number {

    const handle = this.nextHandle++

    this.callbacks.set(handle, callback)

    return handle

  }


  public cancel(handle: number): void {

    this.callbacks.delete(handle)

  }


  public step(timestamp: number): void {

    const pending = [...this.callbacks.keys()]

    for (const handle of pending) {

      const callback = this.callbacks.get(handle)

      if (!callback) {

        continue

      }

      this.callbacks.delete(handle)

      callback(timestamp)

    }

  }


  public getPendingCount(): number {

    return this.callbacks.size

  }

}


describe('RenderLoop', () => {

  let scheduler: MockFrameScheduler

  let loop: RenderLoop

  let frames: Readonly<RenderFrame>[]


  beforeEach(() => {

    scheduler = new MockFrameScheduler()

    frames = []

    loop = new RenderLoop({}, scheduler)

    loop.setFrameCallback(

      frame => frames.push(frame)

    )

  })


  afterEach(() => {

    loop.dispose()

  })


  it('should create a render loop', () => {

    expect(loop).toBeDefined()

  })


  it('should start in IDLE state', () => {

    expect(loop.getState()).toBe('IDLE')

  })


  it('should use 60 FPS by default', () => {

    expect(loop.getTargetFps()).toBe(60)

  })


  it('should start the render loop', () => {

    loop.start()

    expect(loop.getState()).toBe('RUNNING')

    expect(loop.isRunning()).toBe(true)

  })


  it('should schedule a frame', () => {

    loop.start()

    expect(scheduler.getPendingCount()).toBe(1)

  })


  it('should prevent duplicate scheduling', () => {

    loop.start()

    loop.start()

    expect(scheduler.getPendingCount()).toBe(1)

  })


  it('should execute the frame callback', () => {

    loop.start()

    scheduler.step(100)

    expect(frames).toHaveLength(1)

  })


  it('should use zero delta for the first frame', () => {

    loop.start()

    scheduler.step(100)

    expect(frames[0]?.deltaTime).toBe(0)

  })


  it('should calculate delta time', () => {

    loop.start()

    scheduler.step(100)

    scheduler.step(120)

    expect(frames[1]?.deltaTime)
      .toBeCloseTo(0.02)

  })


  it('should calculate elapsed time', () => {

    loop.start()

    scheduler.step(100)

    scheduler.step(120)

    scheduler.step(140)

    expect(loop.getStatistics().elapsedTime)
      .toBeCloseTo(0.04)

  })


  it('should count rendered frames', () => {

    loop.start()

    scheduler.step(100)

    scheduler.step(120)

    scheduler.step(140)

    expect(loop.getStatistics().totalFrames)
      .toBe(3)

  })


  it('should calculate current FPS', () => {

    loop.start()

    scheduler.step(100)

    scheduler.step(120)

    expect(loop.getStatistics().currentFps)
      .toBeCloseTo(50)

  })


  it('should calculate average FPS', () => {

    loop.start()

    scheduler.step(100)

    scheduler.step(120)

    scheduler.step(140)

    expect(loop.getStatistics().averageFps)
      .toBeCloseTo(50)

  })


  it('should limit maximum delta time', () => {

    loop.start()

    scheduler.step(100)

    scheduler.step(1100)

    expect(frames[1]?.deltaTime)
      .toBeCloseTo(0.1)

    expect(loop.getStatistics().currentFps)
      .toBeCloseTo(1)

  })


  it('should limit target FPS', () => {

    loop.setTargetFps(30)

    loop.start()

    scheduler.step(100)

    scheduler.step(110)

    scheduler.step(120)

    scheduler.step(140)

    expect(frames).toHaveLength(2)

  })


  it('should support unlimited FPS', () => {

    loop.setTargetFps(0)

    loop.start()

    scheduler.step(100)

    scheduler.step(101)

    scheduler.step(102)

    expect(frames).toHaveLength(3)

  })


  it('should pause the render loop', () => {

    loop.start()

    loop.pause()

    expect(loop.getState()).toBe('PAUSED')

    expect(scheduler.getPendingCount()).toBe(0)

  })


  it('should not render while paused', () => {

    loop.start()

    scheduler.step(100)

    loop.pause()

    scheduler.step(200)

    expect(frames).toHaveLength(1)

  })


  it('should resume the render loop', () => {

    loop.start()

    loop.pause()

    loop.resume()

    expect(loop.getState()).toBe('RUNNING')

    expect(scheduler.getPendingCount()).toBe(1)

  })


  it('should exclude paused time from delta time', () => {

    loop.start()

    scheduler.step(100)

    loop.pause()

    loop.resume()

    scheduler.step(10000)

    expect(frames[1]?.deltaTime).toBe(0)

  })


  it('should stop the render loop', () => {

    loop.start()

    loop.stop()

    expect(loop.getState()).toBe('STOPPED')

    expect(scheduler.getPendingCount()).toBe(0)

  })


  it('should restart after stopping', () => {

    loop.start()

    scheduler.step(100)

    loop.stop()

    loop.start()

    scheduler.step(200)

    expect(loop.getStatistics().totalFrames)
      .toBe(1)

  })


  it('should reject invalid target FPS', () => {

    expect(() => loop.setTargetFps(-1))
      .toThrow('Invalid target FPS.')

  })


  it('should reject invalid maximum delta time', () => {

    expect(() => new RenderLoop({

      maxDeltaTime: 0

    }, scheduler)).toThrow(

      'Invalid maximum delta time.'

    )

  })


  it('should reject starting without a callback', () => {

    const customLoop = new RenderLoop(
      {},
      scheduler
    )

    expect(() => customLoop.start())
      .toThrow(
        'Render frame callback is not configured.'
      )

    customLoop.dispose()

  })


  it('should handle frame callback errors', () => {

    const errorCallback = vi.fn()

    loop.setErrorCallback(errorCallback)

    loop.setFrameCallback(() => {

      throw new Error('Render failure.')

    })

    loop.start()

    scheduler.step(100)

    expect(loop.getState()).toBe('ERROR')

    expect(errorCallback).toHaveBeenCalledTimes(1)

    expect(scheduler.getPendingCount()).toBe(0)

  })


  it('should protect frame data', () => {

    loop.start()

    scheduler.step(100)

    expect(Object.isFrozen(frames[0]))
      .toBe(true)

  })


  it('should dispose the render loop', () => {

    loop.start()

    loop.dispose()

    expect(loop.getState()).toBe('DISPOSED')

    expect(scheduler.getPendingCount()).toBe(0)

  })


  it('should support repeated disposal', () => {

    loop.dispose()

    expect(() => loop.dispose())
      .not.toThrow()

  })


  it('should reject starting after disposal', () => {

    loop.dispose()

    expect(() => loop.start())
      .toThrow('RenderLoop has been disposed.')

  })


  it('should support stopping inside a frame callback', () => {

    loop.setFrameCallback(() => {

      loop.stop()

    })

    loop.start()

    scheduler.step(100)

    expect(loop.getState()).toBe('STOPPED')

    expect(scheduler.getPendingCount()).toBe(0)

  })


  it('should reject invalid frame timestamps', () => {

    const errorCallback = vi.fn()

    loop.setErrorCallback(errorCallback)

    loop.start()

    scheduler.step(Number.NaN)

    expect(loop.getState()).toBe('ERROR')

    expect(errorCallback).toHaveBeenCalledTimes(1)

  })

})
