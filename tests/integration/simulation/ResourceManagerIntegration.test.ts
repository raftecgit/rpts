import { describe, expect, it } from 'vitest'
import { SimulationClock, createSimulationConfig, type SimulationExecutionMode } from '../../../engine/core'
import { EventScheduler } from '../../../engine/scheduler'
import { EventDispatchError, EventDispatcher } from '../../../engine/events'
import { EntityManager } from '../../../engine/entities'
import { ResourceManager, ResourceUnavailableError } from '../../../engine/resources'

/** Synthetic finite-capacity service pool; not an actual equipment workflow. */
function createScenario(mode: SimulationExecutionMode = 'HEADLESS', speed = 1) {

  const config = createSimulationConfig({ startTimeMs: 100, durationMs: 1000, executionMode: mode, speedMultiplier: speed })
  const clock = new SimulationClock()
  clock.initialize(config.startTimeMs)
  const scheduler = new EventScheduler(clock, config)
  const entities = new EntityManager(clock)
  const resources = new ResourceManager(clock)
  const context = { entities, resources }
  const dispatcher = new EventDispatcher<typeof context>()
  const trace: Array<Record<string, unknown>> = []

  function initialize() {
    resources.register({ id: 'POOL-A', resourceType: 'SERVICE_POINT', capacity: 1 })
    for (const id of ['TASK-A', 'TASK-B']) {
      entities.register({ id, entityType: 'JOB', configuration: {}, state: { status: 'WAITING' } })
    }
  }

  dispatcher.register('RESOURCE_REQUESTED', (event, { entities, resources }) => {
    const id = event.sourceId!
    const job = entities.getById(id)!
    const reservation = resources.reserve({ resourceId: 'POOL-A', requestingEntityId: id, jobId: id, quantity: 1 })
    entities.replaceState(id, { status: 'RESERVED', reservationId: reservation.id }, job.revision)
  })

  dispatcher.register('RESOURCE_ALLOCATED', (event, { entities, resources }) => {
    const id = event.sourceId!
    const job = entities.getById(id)!
    const reservationId = job.state['reservationId'] as string
    resources.allocate(reservationId)
    entities.replaceState(id, { status: 'ACTIVE', reservationId }, job.revision)
  })

  dispatcher.register('RESOURCE_RELEASED', (event, { entities, resources }) => {
    const id = event.sourceId!
    const job = entities.getById(id)!
    resources.release(job.state['reservationId'] as string)
    entities.replaceState(id, { status: 'DONE' }, job.revision)
  })

  dispatcher.register('TEST_REQUEST_IF_AVAILABLE', (event, { entities, resources }) => {
    const id = event.sourceId!
    const job = entities.getById(id)!
    try {
      const reservation = resources.reserve({ resourceId: 'POOL-A', requestingEntityId: id, jobId: id, quantity: 1 })
      entities.replaceState(id, { status: 'RESERVED', reservationId: reservation.id }, job.revision)
    } catch (error) {
      if (!(error instanceof ResourceUnavailableError)) throw error
      // The fixture explicitly chooses not to queue or retry this request.
      entities.replaceState(id, { status: 'REJECTED', reason: error.reason }, job.revision)
    }
  })

  dispatcher.getEventBus().subscribe('EVENT_PROCESSED', notice => {
    trace.push({
      eventId: notice.event.id,
      timeMs: clock.getTimeMs(),
      job: entities.getById(notice.event.sourceId!),
      resource: resources.getById('POOL-A'),
      reservations: resources.getReservations()
    })
  })

  function schedule() {

    for (const [delayMs, type, sourceId, priority] of [
      [100, 'TEST_REQUEST_IF_AVAILABLE', 'TASK-B', 2],
      [100, 'RESOURCE_REQUESTED', 'TASK-A', 1],
      [200, 'RESOURCE_ALLOCATED', 'TASK-A', 1],
      [300, 'RESOURCE_RELEASED', 'TASK-A', 1],
      [400, 'RESOURCE_REQUESTED', 'TASK-B', 1],
      [500, 'RESOURCE_ALLOCATED', 'TASK-B', 1],
      [600, 'RESOURCE_RELEASED', 'TASK-B', 1]
    ] as const) {
      scheduler.scheduleAfter(delayMs, { type, sourceId, priority, payload: null })
    }

  }

  function run() {
    schedule()
    while (scheduler.size() > 0) dispatcher.dispatch(scheduler.next()!, context)
    return { trace: [...trace], resources: resources.getAll(), entities: entities.getAll(), active: resources.getReservations() }
  }

  function reset() {
    scheduler.reset()
    entities.reset()
    resources.reset()
    trace.length = 0
    initialize()
  }

  initialize()

  return { clock, scheduler, entities, resources, dispatcher, context, trace, run, reset }

}

describe('ResourceManager integration', () => {

  it('applies deterministic priority order for competing capacity requests and later reuse', () => {
    const scenario = createScenario()
    const result = scenario.run()
    expect(result.trace.map(entry => entry.eventId)).toEqual([
      'event-2', 'event-1', 'event-3', 'event-4', 'event-5', 'event-6', 'event-7'
    ])
    expect(result.trace[1]?.job).toMatchObject({
      id: 'TASK-B', state: { status: 'REJECTED', reason: 'INSUFFICIENT_CAPACITY' }
    })
    expect(result.trace[1]?.resource).toMatchObject({ status: 'RESERVED', availableCapacity: 0 })
    expect(result.trace[2]?.resource).toMatchObject({ status: 'OCCUPIED', occupiedCapacity: 1 })
    expect(result.trace[3]?.resource).toMatchObject({ status: 'AVAILABLE', availableCapacity: 1 })
    expect(result.trace[4]?.reservations).toEqual([
      expect.objectContaining({ id: 'reservation-2', requestingEntityId: 'TASK-B' })
    ])
    expect(result.trace[0]?.reservations).toEqual([
      expect.objectContaining({ id: 'reservation-1', status: 'RESERVED' })
    ])
    expect(result.resources).toEqual([expect.objectContaining({ status: 'AVAILABLE', availableCapacity: 1 })])
    expect(result.entities.map(entity => entity.state['status'])).toEqual(['DONE', 'DONE'])
    expect(result.active).toEqual([])
  })

  it('replays identical state and reservation IDs after coordinated reset and across configured modes', () => {
    const scenario = createScenario()
    const first = JSON.stringify(scenario.run())
    scenario.reset()
    expect(scenario.clock.getTimeMs()).toBe(100)
    expect(scenario.resources.getReservations()).toEqual([])
    expect(JSON.stringify(scenario.run())).toBe(first)
    expect(JSON.stringify(createScenario('ACCELERATED', 100).run())).toBe(first)
    expect(JSON.stringify(createScenario('SLOW_MOTION', 0.25).run())).toBe(first)
  })

  it('propagates an unhandled resource conflict as a dispatcher failure, preserving the following pending event', () => {
    const scenario = createScenario()
    for (const id of ['TASK-A', 'TASK-B']) {
      scenario.scheduler.scheduleAfter(10, { type: 'RESOURCE_REQUESTED', sourceId: id, priority: 1, payload: null })
    }
    scenario.scheduler.scheduleAfter(20, { type: 'RESOURCE_ALLOCATED', sourceId: 'TASK-A', priority: 1, payload: null })
    scenario.dispatcher.dispatch(scenario.scheduler.next()!, scenario.context)
    const before = scenario.entities.getById('TASK-B')
    const resourceBefore = scenario.resources.getById('POOL-A')
    const failures: string[] = []
    scenario.dispatcher.getEventBus().subscribe('EVENT_FAILED', notice => { failures.push(notice.code) })
    try {
      scenario.dispatcher.dispatch(scenario.scheduler.next()!, scenario.context)
      throw new Error('Unexpected success')
    } catch (error) {
      expect(error).toBeInstanceOf(EventDispatchError)
      expect((error as EventDispatchError).cause).toBeInstanceOf(ResourceUnavailableError)
    }
    expect(failures).toEqual(['HANDLER_FAILED'])
    expect(scenario.entities.getById('TASK-B')).toBe(before)
    expect(scenario.resources.getById('POOL-A')).toEqual(resourceBefore)
    expect(scenario.scheduler.size()).toBe(1)
    expect(scenario.scheduler.peek()?.type).toBe('RESOURCE_ALLOCATED')
  })

  it('isolates an observer attempting to modify a read-only resource projection', () => {
    const scenario = createScenario()
    scenario.dispatcher.getEventBus().subscribe('EVENT_PROCESSED', () => {
      const projection = scenario.resources.getById('POOL-A')!
      ;(projection as { availableCapacity: number }).availableCapacity = 100
    })
    scenario.scheduler.scheduleAfter(10, { type: 'RESOURCE_REQUESTED', sourceId: 'TASK-A', priority: 1, payload: null })
    const result = scenario.dispatcher.dispatch(scenario.scheduler.next()!, scenario.context)
    expect(result.publication.failed).toBe(1)
    expect(result.status).toBe('PROCESSED')
    expect(scenario.resources.getById('POOL-A')?.availableCapacity).toBe(0)
  })

})
