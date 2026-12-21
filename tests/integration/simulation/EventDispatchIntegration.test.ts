import { describe, expect, it } from 'vitest'

import {
  SimulationClock,
  createSimulationConfig,
  type SimulationExecutionMode
} from '../../../engine/core'

import {
  EventBus,
  EventDispatcher,
  EventDispatchError,
  type SimulationEventNotifications
} from '../../../engine/events'

import {
  EventScheduler,
  type DelayedEventInput
} from '../../../engine/scheduler'

interface TestContext {

  jobState: 'WAITING' | 'CREATED' | 'COMPLETED'
  scheduleAfter(delayMs: number, input: DelayedEventInput): string

}

/**
 * A synthetic job workflow, not a calibrated port/equipment simulation.
 * Use actual engine components; the three handlers are test fixtures.
 */
function runScenario(mode: SimulationExecutionMode, speedMultiplier: number) {

  const config = createSimulationConfig({
    executionMode: mode,
    speedMultiplier,
    durationMs: 1_000
  })

  const clock = new SimulationClock()
  clock.initialize(config.startTimeMs)
  const scheduler = new EventScheduler(clock, config)
  const bus = new EventBus<SimulationEventNotifications>()
  const dispatcher = new EventDispatcher<TestContext>(bus)

  const context: TestContext = {

    jobState: 'WAITING',
    scheduleAfter: (delayMs, input) => scheduler.scheduleAfter(delayMs, input)

  }

  dispatcher.register('VESSEL_ARRIVED', (_event, state) => {

    state.scheduleAfter(100, {
      type: 'JOB_CREATED',
      priority: 1,
      payload: { jobId: 'JOB-01' }
    })

  })

  dispatcher.register('JOB_CREATED', (_event, state) => {

    if (state.jobState !== 'WAITING') throw new Error('Unexpected job state')

    state.jobState = 'CREATED'

    state.scheduleAfter(800, {
      type: 'JOB_COMPLETED',
      priority: 1,
      payload: { jobId: 'JOB-01' }
    })

  })

  dispatcher.register('JOB_COMPLETED', (_event, state) => {

    if (state.jobState !== 'CREATED') throw new Error('Unexpected job state')

    state.jobState = 'COMPLETED'

  })

  const trace: Array<{
    id: string
    type: string
    timeMs: number
    jobState: TestContext['jobState']
  }> = []

  const observerFailures: string[] = []

  // A faulty presentation observer is isolated without changing outcomes.
  bus.subscribe('EVENT_PROCESSED', () => { throw new Error('observer unavailable') })

  bus.subscribe('EVENT_PROCESSED', notice => {

    trace.push({
      id: notice.event.id,
      type: notice.event.type,
      timeMs: clock.getTimeMs(),
      jobState: context.jobState
    })

  })

  function execute() {

    scheduler.schedule({
      type: 'VESSEL_ARRIVED',
      simulationTimeMs: 100,
      priority: 1,
      payload: { vesselId: 'VESSEL-01' }
    })

    const cancelled = scheduler.schedule({
      type: 'JOB_CANCELLED',
      simulationTimeMs: 500,
      priority: 1,
      payload: null
    })

    scheduler.cancel(cancelled)

    while (scheduler.size() > 0) {

      const scheduledEvent = scheduler.next()!
      const outcome = dispatcher.dispatch(scheduledEvent, context)

      observerFailures.push(...outcome.publication.failures.map(item => item.message))

    }

    return {
      trace: [...trace],
      observerFailures: [...observerFailures],
      jobState: context.jobState,
      timeMs: clock.getTimeMs(),
      pendingEvents: scheduler.size()
    }

  }

  function reset() {

    scheduler.reset()
    context.jobState = 'WAITING'
    trace.length = 0
    observerFailures.length = 0

  }

  return { execute, reset }

}

describe('Event dispatch and observation integration', () => {

  it('schedules, consumes, executes and observes an entire synthetic workflow', () => {

    const result = runScenario('HEADLESS', 1).execute()

    expect(result).toEqual({
      trace: [
        { id: 'event-1', type: 'VESSEL_ARRIVED', timeMs: 100, jobState: 'WAITING' },
        { id: 'event-3', type: 'JOB_CREATED', timeMs: 200, jobState: 'CREATED' },
        { id: 'event-4', type: 'JOB_COMPLETED', timeMs: 1_000, jobState: 'COMPLETED' }
      ],
      observerFailures: ['observer unavailable', 'observer unavailable', 'observer unavailable'],
      jobState: 'COMPLETED',
      timeMs: 1_000,
      pendingEvents: 0
    })

  })

  it('reproduces the same trace after coordinated test scenario reset and across pacing settings', () => {

    const scenario = runScenario('HEADLESS', 1)
    const original = scenario.execute()

    scenario.reset()

    expect(scenario.execute()).toEqual(original)

    for (const [mode, speed] of [
      ['ACCELERATED', 100],
      ['SLOW_MOTION', 0.25],
      ['REAL_TIME', 1],
      ['INTERACTIVE', 5]
    ] as const) {

      expect(runScenario(mode, speed).execute()).toEqual(original)

    }

  })

  it('propagates handler failure to the caller, without consuming the next event', () => {

    const config = createSimulationConfig({ durationMs: 1_000 })
    const clock = new SimulationClock()
    clock.initialize(0)
    const scheduler = new EventScheduler(clock, config)
    const dispatcher = new EventDispatcher<{ applied: number }>()
    const context = { applied: 0 }
    const failures: string[] = []

    dispatcher.register('JOB_CREATED', () => { throw new Error('invalid job') })
    dispatcher.register('JOB_COMPLETED', (_event, state) => { state.applied++ })

    dispatcher.getEventBus().subscribe('EVENT_FAILED', notice => {

      failures.push(notice.event.id)

    })

    scheduler.schedule({
      type: 'JOB_CREATED', simulationTimeMs: 100, priority: 1, payload: null
    })

    scheduler.schedule({
      type: 'JOB_COMPLETED', simulationTimeMs: 200, priority: 1, payload: null
    })

    // The future engine must halt and handle this error rather than ignore it.
    expect(() => {

      while (scheduler.size() > 0) dispatcher.dispatch(scheduler.next()!, context)

    }).toThrow(EventDispatchError)

    expect(failures).toEqual(['event-1'])
    expect(clock.getTimeMs()).toBe(100)
    expect(scheduler.size()).toBe(1)
    expect(scheduler.peek()?.id).toBe('event-2')
    expect(context.applied).toBe(0)

  })

})
