import { describe, expect, it } from 'vitest'

import { SimulationClock, createSimulationConfig, type SimulationExecutionMode } from '../../../engine/core'
import { EventDispatcher, EventDispatchError } from '../../../engine/events'
import { EventScheduler } from '../../../engine/scheduler'
import { EntityManager, type EntitySnapshot } from '../../../engine/entities'

function createScenario(executionMode: SimulationExecutionMode, speedMultiplier: number) {

  const config = createSimulationConfig({
    durationMs: 1_000,
    startTimeMs: 100,
    executionMode,
    speedMultiplier
  })
  const clock = new SimulationClock()
  clock.initialize(config.startTimeMs)
  const scheduler = new EventScheduler(clock, config)
  const entities = new EntityManager(clock)
  const dispatcher = new EventDispatcher<EntityManager>()

  // A synthetic inventory scenario. No actual equipment behavior or
  // movement/ownership constraints are implemented by these fixtures.
  dispatcher.register('CONTAINER_CREATED', (event, context) => {
    context.register({
      id: event.sourceId!,
      entityType: 'CONTAINER',
      configuration: { size: '40FT' },
      state: { status: 'REGISTERED', locationId: 'AREA-A' }
    })
  })

  dispatcher.register('CONTAINER_RELOCATED', (event, context) => {
    context.replaceState(event.sourceId!, { status: 'INVENTORY', locationId: 'AREA-B' }, 0)
  })

  dispatcher.register('CONTAINER_DELIVERED', (event, context) => {
    context.replaceState(event.sourceId!, { status: 'DELIVERED', locationId: null }, 1)
  })

  const trace: Array<{
    eventId: string
    timeMs: number
    snapshot: EntitySnapshot | undefined
  }> = []

  dispatcher.getEventBus().subscribe('EVENT_PROCESSED', notice => {
    trace.push({
      eventId: notice.event.id,
      timeMs: clock.getTimeMs(),
      snapshot: entities.getById(notice.event.sourceId!)
    })
  })

  function schedule() {

    for (const [delayMs, type] of [
      [100, 'CONTAINER_CREATED'],
      [300, 'CONTAINER_RELOCATED'],
      [900, 'CONTAINER_DELIVERED']
    ] as const) {
      scheduler.scheduleAfter(delayMs, { type, sourceId: 'CONTAINER-01', priority: 1, payload: null })
    }

  }

  function run() {

    schedule()
    while (scheduler.size() > 0) {
      dispatcher.dispatch(scheduler.next()!, entities)
    }

    return {
      trace: [...trace],
      current: entities.getAll()
    }

  }

  function reset() {

    scheduler.reset()
    entities.reset()
    trace.length = 0

  }

  return { clock, scheduler, entities, dispatcher, trace, run, reset, schedule }

}

describe('EntityManager integration with discrete events', () => {

  it('updates the authoritative registry before observer notification and retains frozen historical versions', () => {

    const scenario = createScenario('HEADLESS', 1)
    const result = scenario.run()

    expect(result.trace.map(entry => ({
      eventId: entry.eventId,
      timeMs: entry.timeMs,
      revision: entry.snapshot?.revision,
      status: entry.snapshot?.state['status']
    }))).toEqual([
      { eventId: 'event-1', timeMs: 200, revision: 0, status: 'REGISTERED' },
      { eventId: 'event-2', timeMs: 400, revision: 1, status: 'INVENTORY' },
      { eventId: 'event-3', timeMs: 1000, revision: 2, status: 'DELIVERED' }
    ])
    expect(result.current).toHaveLength(1)
    expect(result.current[0]).toBe(result.trace[2]?.snapshot)
    expect(result.current[0]?.createdAtSimulationTimeMs).toBe(200)
    expect(result.current[0]?.updatedAtSimulationTimeMs).toBe(1000)
    expect(result.trace[0]?.snapshot?.state['locationId']).toBe('AREA-A')
    expect(Object.isFrozen(result.trace[0]?.snapshot?.state)).toBe(true)
    expect(scenario.entities.size('CONTAINER')).toBe(1)
    expect(scenario.clock.getTimeMs()).toBe(1000)
    expect(scenario.scheduler.size()).toBe(0)

  })

  it('rebuilds the same serialized entity and event trace after reset and across configured pacing modes', () => {

    const scenario = createScenario('HEADLESS', 1)
    const original = JSON.stringify(scenario.run())
    scenario.reset()
    expect(scenario.clock.getTimeMs()).toBe(100)
    expect(scenario.entities.size()).toBe(0)
    expect(JSON.stringify(scenario.run())).toBe(original)

    for (const [mode, speed] of [['REAL_TIME', 1], ['ACCELERATED', 100], ['SLOW_MOTION', 0.25]] as const) {
      expect(JSON.stringify(createScenario(mode, speed).run())).toBe(original)
    }

  })

  it('propagates a stale-state conflict without modifying the entity or consuming the next event', () => {

    const scenario = createScenario('HEADLESS', 1)
    scenario.schedule()
    scenario.dispatcher.dispatch(scenario.scheduler.next()!, scenario.entities)
    const revision = scenario.entities.replaceState('CONTAINER-01', { status: 'CHANGED' }, 0)

    const failures: string[] = []
    scenario.dispatcher.getEventBus().subscribe('EVENT_FAILED', notice => failures.push(notice.code))

    expect(() => scenario.dispatcher.dispatch(scenario.scheduler.next()!, scenario.entities))
      .toThrow(EventDispatchError)
    expect(failures).toEqual(['HANDLER_FAILED'])
    expect(scenario.entities.getById('CONTAINER-01')).toBe(revision)
    expect(scenario.trace).toHaveLength(1)
    expect(scenario.scheduler.size()).toBe(1)
    expect(scenario.scheduler.peek()?.type).toBe('CONTAINER_DELIVERED')

  })

  it('isolates an observer trying to mutate a frozen entity projection', () => {

    const scenario = createScenario('HEADLESS', 1)
    scenario.schedule()
    scenario.dispatcher.getEventBus().subscribe('EVENT_PROCESSED', notice => {
      const snapshot = scenario.entities.getById(notice.event.sourceId!)!
      ;(snapshot.state as Record<string, unknown>)['status'] = 'INVALID'
    })
    const result = scenario.dispatcher.dispatch(scenario.scheduler.next()!, scenario.entities)

    expect(result.status).toBe('PROCESSED')
    expect(result.publication.failed).toBe(1)
    expect(scenario.entities.getById('CONTAINER-01')?.state['status']).toBe('REGISTERED')

  })

})
