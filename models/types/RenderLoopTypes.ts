export type RenderLoopState =
  | 'IDLE'
  | 'RUNNING'
  | 'PAUSED'
  | 'STOPPED'
  | 'DISPOSED'
  | 'ERROR'


export interface RenderLoopConfiguration {

  targetFps: number

  maxDeltaTime: number

}


export interface RenderFrame {

  frame: number

  timestamp: number

  deltaTime: number

  elapsedTime: number

  fps: number

}


export interface RenderLoopStatistics {

  state: RenderLoopState

  totalFrames: number

  elapsedTime: number

  deltaTime: number

  currentFps: number

  averageFps: number

  targetFps: number

}


export type RenderFrameCallback = (
  frame: Readonly<RenderFrame>
) => void


export type RenderErrorCallback = (
  error: unknown
) => void


export interface FrameScheduler {

  request(
    callback: (timestamp: number) => void
  ): number

  cancel(handle: number): void

}
