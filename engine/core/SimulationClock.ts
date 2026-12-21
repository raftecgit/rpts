import {
  assertSimulationTimeMs,
  type SimulationTimeMs
} from './SimulationTypes'

/** Read-only observation of an initialized clock, not an engine checkpoint. */
export interface SimulationClockState {

  readonly startTimeMs: SimulationTimeMs
  readonly currentTimeMs: SimulationTimeMs
  readonly elapsedTimeMs: SimulationTimeMs

}

/**
 * Authoritative logical clock for the discrete-event simulation engine.
 *
 * It owns simulation timestamps only. No timers, system clock, frame rate,
 * execution speed, lifecycle controller or event scheduler are used here.
 */
export class SimulationClock {

  private startTimeMs: SimulationTimeMs | null = null
  private currentTimeMs: SimulationTimeMs = 0

  public isInitialized(): boolean {

    return this.startTimeMs !== null

  }

  /**
   * Explicit one-time initialization of a scenario clock.
   * Use reset() to restart from that origin, or a new instance for a
   * different scenario.
   */
  public initialize(startTimeMs: SimulationTimeMs = 0): void {

    if (this.isInitialized()) {

      throw new Error('SimulationClock is already initialized.')

    }

    assertSimulationTimeMs(startTimeMs, 'Simulation start time')

    // Canonicalize negative zero so serialized results are consistent.
    const origin = startTimeMs === 0 ? 0 : startTimeMs

    this.startTimeMs = origin
    this.currentTimeMs = origin

  }

  public getStartTimeMs(): SimulationTimeMs {

    if (this.startTimeMs === null) {

      throw new Error('SimulationClock is not initialized.')

    }

    return this.startTimeMs

  }

  public getTimeMs(): SimulationTimeMs {

    this.getStartTimeMs()

    return this.currentTimeMs

  }

  public getElapsedTimeMs(): SimulationTimeMs {

    return this.currentTimeMs - this.getStartTimeMs()

  }

  /**
   * Advance to an absolute event timestamp. Equality is permitted because
   * several events can share the same authoritative timestamp.
   */
  public advanceTo(timeMs: SimulationTimeMs): SimulationTimeMs {

    const currentTimeMs = this.getTimeMs()

    assertSimulationTimeMs(timeMs, 'Target simulation time')

    if (timeMs < currentTimeMs) {

      throw new RangeError('Simulation time cannot move backward.')

    }

    this.currentTimeMs = timeMs === 0 ? 0 : timeMs

    return this.currentTimeMs

  }

  /** Advance by a validated logical interval; reject overflow before addition. */
  public advanceBy(deltaMs: SimulationTimeMs): SimulationTimeMs {

    const currentTimeMs = this.getTimeMs()

    assertSimulationTimeMs(deltaMs, 'Simulation time delta')

    if (deltaMs > Number.MAX_SAFE_INTEGER - currentTimeMs) {

      throw new RangeError('Simulation time exceeds Number.MAX_SAFE_INTEGER.')

    }

    return this.advanceTo(currentTimeMs + deltaMs)

  }

  /**
   * Explicit reset is the only backward-time operation implemented in
   * this activity. The engine will coordinate reset with the event queue
   * and entities in a later activity.
   */
  public reset(): SimulationTimeMs {

    this.currentTimeMs = this.getStartTimeMs()

    return this.currentTimeMs

  }

  /** Return an immutable, detached observation of the logical clock. */
  public getState(): Readonly<SimulationClockState> {

    return Object.freeze({

      startTimeMs: this.getStartTimeMs(),

      currentTimeMs: this.currentTimeMs,

      elapsedTimeMs: this.getElapsedTimeMs()

    })

  }

}
