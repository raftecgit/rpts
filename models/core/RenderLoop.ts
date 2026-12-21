import type {

  FrameScheduler,

  RenderFrame,

  RenderFrameCallback,

  RenderErrorCallback,

  RenderLoopState,

  RenderLoopConfiguration,

  RenderLoopStatistics

} from '../types/RenderLoopTypes'


import {

  RENDER_LOOP_CONSTANTS

} from '../constants/RenderingConstants'


import {

  DEFAULT_RENDER_LOOP_CONFIGURATION

} from '../../config/rendering/default-render-loop'


export class RenderLoop {

  private state: RenderLoopState = 'IDLE'

  private configuration: RenderLoopConfiguration

  private scheduler: FrameScheduler

  private frameHandle: number | null = null

  private generation = 0

  private frameCallback: RenderFrameCallback | null = null

  private errorCallback: RenderErrorCallback | null = null

  private lastTimestamp: number | null = null

  private nextFrameTimestamp: number | null = null

  private totalFrames = 0

  private elapsedTime = 0

  private measuredTime = 0

  private measuredIntervals = 0

  private deltaTime = 0

  private currentFps = 0


  constructor(

    configuration: Partial<RenderLoopConfiguration> = {},

    scheduler?: FrameScheduler

  ) {

    this.configuration = {

      ...DEFAULT_RENDER_LOOP_CONFIGURATION,

      ...configuration

    }

    this.validateConfiguration()

    this.scheduler = scheduler ?? {

      request: callback =>
        requestAnimationFrame(callback),

      cancel: handle =>
        cancelAnimationFrame(handle)

    }

  }


  private validateConfiguration(): void {

    this.validateTargetFps(
      this.configuration.targetFps
    )

    if (

      !Number.isFinite(
        this.configuration.maxDeltaTime
      ) ||

      this.configuration.maxDeltaTime <= 0

    ) {

      throw new Error(
        'Invalid maximum delta time.'
      )

    }

  }


  private validateTargetFps(fps: number): void {

    if (

      !Number.isFinite(fps) ||

      (

        fps !== RENDER_LOOP_CONSTANTS.UNLIMITED_FPS &&

        (

          fps < RENDER_LOOP_CONSTANTS.MIN_TARGET_FPS ||

          fps > RENDER_LOOP_CONSTANTS.MAX_TARGET_FPS

        )

      )

    ) {

      throw new Error(
        'Invalid target FPS.'
      )

    }

  }


  private ensureNotDisposed(): void {

    if (this.state === 'DISPOSED') {

      throw new Error(
        'RenderLoop has been disposed.'
      )

    }

  }


  public setFrameCallback(
    callback: RenderFrameCallback
  ): void {

    this.ensureNotDisposed()

    this.frameCallback = callback

  }


  public setErrorCallback(
    callback: RenderErrorCallback
  ): void {

    this.ensureNotDisposed()

    this.errorCallback = callback

  }


  public start(): void {

    this.ensureNotDisposed()

    if (this.state === 'RUNNING') {

      return

    }

    if (this.state === 'PAUSED') {

      this.resume()

      return

    }

    if (!this.frameCallback) {

      throw new Error(
        'Render frame callback is not configured.'
      )

    }

    this.cancelScheduledFrame()

    this.resetStatistics()

    this.state = 'RUNNING'

    this.scheduleFrame()

  }


  public pause(): void {

    this.ensureNotDisposed()

    if (this.state !== 'RUNNING') {

      return

    }

    this.state = 'PAUSED'

    this.cancelScheduledFrame()

    this.resetFrameTiming()

  }


  public resume(): void {

    this.ensureNotDisposed()

    if (this.state !== 'PAUSED') {

      return

    }

    this.resetFrameTiming()

    this.state = 'RUNNING'

    this.scheduleFrame()

  }


  public stop(): void {

    this.ensureNotDisposed()

    this.state = 'STOPPED'

    this.cancelScheduledFrame()

    this.resetFrameTiming()

  }


  private scheduleFrame(): void {

    if (

      this.state !== 'RUNNING' ||

      this.frameHandle !== null

    ) {

      return

    }

    const generation = this.generation

    try {

      this.frameHandle = this.scheduler.request(

        timestamp => {

          if (generation !== this.generation) {

            return

          }

          this.frameHandle = null

          this.processFrame(timestamp)

        }

      )

    } catch (error) {

      this.handleError(error)

    }

  }


  private cancelScheduledFrame(): void {

    this.generation++

    if (this.frameHandle !== null) {

      this.scheduler.cancel(
        this.frameHandle
      )

      this.frameHandle = null

    }

  }


  private processFrame(timestamp: number): void {

    if (this.state !== 'RUNNING') {

      return

    }

    if (

      !Number.isFinite(timestamp) ||

      (

        this.lastTimestamp !== null &&

        timestamp < this.lastTimestamp

      )

    ) {

      this.handleError(
        new Error('Invalid frame timestamp.')
      )

      return

    }

    if (!this.shouldRenderFrame(timestamp)) {

      this.scheduleFrame()

      return

    }

    const rawDeltaTime =

      this.lastTimestamp === null

        ? 0

        : (timestamp - this.lastTimestamp) / 1000

    this.lastTimestamp = timestamp

    this.deltaTime = Math.min(

      rawDeltaTime,

      this.configuration.maxDeltaTime

    )

    this.elapsedTime += this.deltaTime

    if (rawDeltaTime > 0) {

      this.measuredTime += rawDeltaTime

      this.measuredIntervals++

      this.currentFps = 1 / rawDeltaTime

    }

    this.totalFrames++

    const frame: Readonly<RenderFrame> = Object.freeze({

      frame: this.totalFrames,

      timestamp,

      deltaTime: this.deltaTime,

      elapsedTime: this.elapsedTime,

      fps: this.currentFps

    })

    try {

      this.frameCallback?.(frame)

    } catch (error) {

      this.handleError(error)

      return

    }

    this.scheduleFrame()

  }


  private shouldRenderFrame(
    timestamp: number
  ): boolean {

    const targetFps =
      this.configuration.targetFps

    if (

      targetFps ===
      RENDER_LOOP_CONSTANTS.UNLIMITED_FPS

    ) {

      return true

    }

    const interval = 1000 / targetFps

    if (this.nextFrameTimestamp === null) {

      this.nextFrameTimestamp =
        timestamp + interval

      return true

    }

    if (timestamp < this.nextFrameTimestamp) {

      return false

    }

    const missedIntervals = Math.floor(

      (timestamp - this.nextFrameTimestamp) /
      interval

    )

    this.nextFrameTimestamp +=

      (missedIntervals + 1) * interval

    return true

  }


  private handleError(error: unknown): void {

    this.state = 'ERROR'

    this.cancelScheduledFrame()

    this.resetFrameTiming()

    if (this.errorCallback) {

      this.errorCallback(error)

    } else {

      console.error(
        'RPTS RenderLoop error:',
        error
      )

    }

  }


  private resetFrameTiming(): void {

    this.lastTimestamp = null

    this.nextFrameTimestamp = null

    this.deltaTime = 0

    this.currentFps = 0

  }


  private resetStatistics(): void {

    this.resetFrameTiming()

    this.totalFrames = 0

    this.elapsedTime = 0

    this.measuredTime = 0

    this.measuredIntervals = 0

  }


  public setTargetFps(fps: number): void {

    this.ensureNotDisposed()

    this.validateTargetFps(fps)

    this.configuration.targetFps = fps

    this.nextFrameTimestamp = null

  }


  public getTargetFps(): number {

    return this.configuration.targetFps

  }


  public getState(): RenderLoopState {

    return this.state

  }


  public isRunning(): boolean {

    return this.state === 'RUNNING'

  }


  public getStatistics(): RenderLoopStatistics {

    const averageFps =

      this.measuredTime > 0

        ? this.measuredIntervals / this.measuredTime

        : 0

    return {

      state: this.state,

      totalFrames: this.totalFrames,

      elapsedTime: this.elapsedTime,

      deltaTime: this.deltaTime,

      currentFps: this.currentFps,

      averageFps,

      targetFps: this.configuration.targetFps

    }

  }


  public getConfiguration():
    Readonly<RenderLoopConfiguration> {

    return Object.freeze({

      ...this.configuration

    })

  }


  public dispose(): void {

    if (this.state === 'DISPOSED') {

      return

    }

    this.state = 'DISPOSED'

    this.cancelScheduledFrame()

    this.frameCallback = null

    this.errorCallback = null

    this.resetFrameTiming()

  }

}
