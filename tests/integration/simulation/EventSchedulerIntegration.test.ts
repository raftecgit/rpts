import { describe, expect, it } from 'vitest'

import {
  SimulationClock,
  createSimulationConfig,
  type SimulationExecutionMode
} from '../../../engine/core'

import { EventScheduler } from '../../../engine/scheduler'

/**
 * A deliberately small artificial event chain (not an equipment model).
 * Exercise all four real modules without a browser or wall-clock timers.
 */
function scenario(executionMode: SimulationExecutionMode, speedMultiplier: number) {

  const config = createSimulationConfig({
    scenarioId: 'scheduler-integration',
    startTimeMs: 1_000,
    durationMs: 1_000,
    executionMode,
    speedMultiplier
  })

  const clock = new SimulationClock()
  clock.initialize(config.startTimeMs)

  const scheduler = new EventScheduler(clock, config)

  function executeTrace() {

    scheduler.schedule({
      type: 'VESSEL_ARRIVED', simulationTimeMs: 1_100, priority: 5,
      payload: { vesselId: 'VESSEL-01' }
    })
    scheduler.schedule({
      type: 'EQUIPMENT_AVAILABLE', simulationTimeMs: 1_100, priority: 1,
      payload: { equipmentId: 'STS-01' }
    })
    const discarded = scheduler.schedule({
      type: 'JOB_CANCELLED', simulationTimeMs: 1_200, priority: 0,
      payload: { jobId: 'DISCARDED' }
    })
    scheduler.cancel(discarded)

    const trace = []

    while (scheduler.size() > 0) {

      const event = scheduler.next()!
      trace.push({ id: event.id, type: event.type, timeMs: clock.getTimeMs() })

      // A test-controlled event generator stands in for future handlers.
      if (event.type === 'VESSEL_ARRIVED') {

        scheduler.scheduleAfter(100, {
          type: 'JOB_CREATED', priority: 1, payload: { jobId: 'JOB-01' }
        })

      } else if (event.type === 'JOB_CREATED') {

        scheduler.scheduleAfter(800, {
          type: 'JOB_COMPLETED', priority: 1, payload: { jobId: 'JOB-01' }
        })

      }

    }

    return trace

  }

  return { clock, scheduler, executeTrace }

}

describe('Simulation event scheduling integration', () => {

  it('uses the real clock, config, event validator and heap for a deterministic event chain', () => {

    const { clock, scheduler, executeTrace } = scenario('HEADLESS', 1)

    expect(executeTrace()).toEqual([
      { id: 'event-2', type: 'EQUIPMENT_AVAILABLE', timeMs: 1_100 },
      { id: 'event-1', type: 'VESSEL_ARRIVED', timeMs: 1_100 },
      { id: 'event-4', type: 'JOB_CREATED', timeMs: 1_200 },
      { id: 'event-5', type: 'JOB_COMPLETED', timeMs: 2_000 }
    ])

    expect(clock.getTimeMs()).toBe(2_000)
    expect(scheduler.size()).toBe(0)

  })

  it('reproduces the complete scheduling trace after explicit reset', () => {

    const { scheduler, executeTrace } = scenario('HEADLESS', 1)
    const initialTrace = executeTrace()

    scheduler.reset()

    expect(executeTrace()).toEqual(initialTrace)

  })

  it('keeps logical scheduling outcomes identical for all valid pacing configurations', () => {

    const baseline = scenario('HEADLESS', 1).executeTrace()

    for (const [mode, multiplier] of [
      ['INTERACTIVE', 5],
      ['REAL_TIME', 1],
      ['ACCELERATED', 100],
      ['SLOW_MOTION', 0.25]
    ] as const) {

      expect(scenario(mode, multiplier).executeTrace()).toEqual(baseline)

    }

  })

})
