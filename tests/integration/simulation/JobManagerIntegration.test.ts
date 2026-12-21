import { describe, expect, it } from 'vitest'
import { SimulationClock, createSimulationConfig, type SimulationExecutionMode } from '../../../engine/core'
import { EventScheduler } from '../../../engine/scheduler'
import { EventDispatchError, EventDispatcher } from '../../../engine/events'
import { EntityManager } from '../../../engine/entities'
import { ResourceManager } from '../../../engine/resources'
import { JobManager } from '../../../engine/jobs'

/** Synthetic job queue and abstract service pool fixtures, not equipment behavior. */
function createScenario(mode: SimulationExecutionMode = 'HEADLESS', speed = 1) {

  const config = createSimulationConfig({ startTimeMs: 100, durationMs: 1000, executionMode: mode, speedMultiplier: speed })
  const clock = new SimulationClock()
  clock.initialize(config.startTimeMs)
  const scheduler = new EventScheduler(clock, config)
  const jobs = new JobManager(clock)
  const entities = new EntityManager(clock)
  const resources = new ResourceManager(clock)
  const context = { jobs, entities, resources }
  const dispatcher = new EventDispatcher<typeof context>()
  const trace: Array<Record<string, unknown>> = []

  const assigneeId = 'DEMO-SERVICE-A'

  function initialize() {
    entities.register({ id: assigneeId, entityType: 'EQUIPMENT', configuration: {}, state: { activeJob: null } })
    resources.register({ id: 'DEMO-POOL', resourceType: 'SERVICE_POINT', capacity: 1 })
  }

  dispatcher.register('JOB_CREATED', (event, { jobs }) => {
    jobs.create({ id: event.sourceId!, jobType: 'DEMO_TASK', priority: event.payload as number })
  })

  dispatcher.register('JOB_QUEUED', (event, { jobs }) => {
    jobs.enqueue(event.sourceId!)
  })

  dispatcher.register('TEST_ASSIGN_NEXT', (_event, { jobs, resources, entities }) => {
    const job = jobs.peekNext()!
    const assignee = entities.getById(assigneeId)!
    // Explicit fixture checks before coordinated local state changes.
    if (jobs.getActiveJobForEquipment(assignee.id) || !resources.canReserve('DEMO-POOL', 1)) {
      throw new Error('Demo service unavailable')
    }
    resources.reserve({ resourceId: 'DEMO-POOL', requestingEntityId: assignee.id, jobId: job.id, quantity: 1 })
    jobs.assign(job.id, assignee.id)
    entities.replaceState(assignee.id, { activeJob: job.id }, assignee.revision)
  })

  function currentReservation(id: string) {
    return resources.getReservations('DEMO-POOL').find(item => item.jobId === id)!
  }

  dispatcher.register('JOB_STARTED', (event, { jobs, resources }) => {
    const id = event.sourceId!
    const job = jobs.getById(id)
    if (job?.status !== 'ASSIGNED') throw new Error('Unexpected demo job state')
    resources.allocate(currentReservation(id).id)
    jobs.start(id)
  })

  dispatcher.register('TEST_JOB_WAIT', (event, { jobs }) => {
    jobs.wait(event.sourceId!, 'DEMO_WAIT')
  })

  dispatcher.register('TEST_JOB_RESUME', (event, { jobs }) => {
    jobs.resume(event.sourceId!)
  })

  dispatcher.register('JOB_COMPLETED', (event, { jobs, resources, entities }) => {
    const job = jobs.getById(event.sourceId!)
    if (job?.status !== 'EXECUTING') throw new Error('Unexpected demo job state')
    const reservation = currentReservation(job.id)
    const assignee = entities.getById(assigneeId)!
    resources.release(reservation.id)
    jobs.complete(job.id)
    entities.replaceState(assignee.id, { activeJob: null }, assignee.revision)
  })

  dispatcher.getEventBus().subscribe('EVENT_PROCESSED', notice => {
    trace.push({
      eventId: notice.event.id,
      timeMs: clock.getTimeMs(),
      jobs: jobs.getAll(),
      queuedIds: jobs.getQueuedJobs().map(job => job.id),
      activeJob: jobs.getActiveJobForEquipment(assigneeId)?.id ?? null,
      entity: entities.getById(assigneeId),
      resource: resources.getById('DEMO-POOL'),
      reservations: resources.getReservations()
    })
  })

  function run() {
    for (const [delay, type, sourceId, payload] of [
      [10, 'JOB_CREATED', 'JOB-A', 5],
      [10, 'JOB_CREATED', 'JOB-B', 1],
      [20, 'JOB_QUEUED', 'JOB-A', null],
      [20, 'JOB_QUEUED', 'JOB-B', null],
      [30, 'TEST_ASSIGN_NEXT', assigneeId, null],
      [40, 'JOB_STARTED', 'JOB-B', null],
      [50, 'TEST_JOB_WAIT', 'JOB-B', null],
      [60, 'TEST_JOB_RESUME', 'JOB-B', null],
      [70, 'JOB_COMPLETED', 'JOB-B', null],
      [80, 'TEST_ASSIGN_NEXT', assigneeId, null],
      [90, 'JOB_STARTED', 'JOB-A', null],
      [100, 'JOB_COMPLETED', 'JOB-A', null]
    ] as const) scheduler.scheduleAfter(delay, { type, sourceId, priority: 1, payload })
    while (scheduler.size() > 0) dispatcher.dispatch(scheduler.next()!, context)
    return { trace: [...trace], finalJobs: jobs.getAll(), resources: resources.getAll(), entities: entities.getAll() }
  }

  function reset() {
    scheduler.reset()
    jobs.reset()
    resources.reset()
    entities.reset()
    trace.length = 0
    initialize()
  }

  initialize()

  return { clock, scheduler, dispatcher, context, jobs, entities, resources, run, reset }

}

describe('JobManager integration', () => {

  it('processes synthetic prioritized jobs with consistent registry, resource and assignee projections', () => {
    const scenario = createScenario()
    const outcome = scenario.run()
    expect(outcome.trace).toHaveLength(12)
    expect(outcome.trace[3]?.queuedIds).toEqual(['JOB-B', 'JOB-A'])
    expect(outcome.trace[4]).toMatchObject({
      activeJob: 'JOB-B',
      entity: { state: { activeJob: 'JOB-B' } },
      resource: { status: 'RESERVED', availableCapacity: 0 },
      reservations: [expect.objectContaining({ id: 'reservation-1', jobId: 'JOB-B' })]
    })
    expect(outcome.trace[6]).toMatchObject({
      activeJob: 'JOB-B',
      jobs: [expect.objectContaining({ status: 'QUEUED' }), expect.objectContaining({ status: 'WAITING' })],
      resource: { status: 'OCCUPIED', availableCapacity: 0 }
    })
    expect(outcome.trace[8]).toMatchObject({
      activeJob: null, reservations: [], resource: { status: 'AVAILABLE', availableCapacity: 1 }
    })
    expect(outcome.trace[9]).toMatchObject({
      activeJob: 'JOB-A',
      reservations: [expect.objectContaining({ id: 'reservation-2', jobId: 'JOB-A' })]
    })
    expect(outcome.finalJobs.map(job => job.status)).toEqual(['COMPLETED', 'COMPLETED'])
    expect(outcome.finalJobs.map(job => job.finishedAtSimulationTimeMs)).toEqual([200, 170])
    expect(scenario.jobs.peekNext()).toBeUndefined()
    expect(scenario.resources.getReservations()).toEqual([])
    expect(outcome.entities[0]?.state).toEqual({ activeJob: null })
  })

  it('replays identical job and resource traces after coordinated reset and across pacing modes', () => {
    const scenario = createScenario()
    const first = JSON.stringify(scenario.run())
    scenario.reset()
    expect(scenario.clock.getTimeMs()).toBe(100)
    expect(scenario.jobs.size()).toBe(0)
    expect(scenario.resources.getReservations()).toEqual([])
    expect(JSON.stringify(scenario.run())).toBe(first)
    expect(JSON.stringify(createScenario('ACCELERATED', 100).run())).toBe(first)
    expect(JSON.stringify(createScenario('SLOW_MOTION', 0.25).run())).toBe(first)
  })

  it('propagates an invalid lifecycle command and leaves the following event pending without changing the job', () => {
    const scenario = createScenario()
    scenario.jobs.create({ id: 'JOB-A', jobType: 'DEMO_TASK', priority: 0 })
    const before = scenario.jobs.getById('JOB-A')
    const resourceBefore = scenario.resources.getById('DEMO-POOL')
    scenario.dispatcher.register('TEST_INVALID_COMPLETE', (event, { jobs }) => { jobs.complete(event.sourceId!) })
    scenario.scheduler.scheduleAfter(10, { type: 'TEST_INVALID_COMPLETE', priority: 1, sourceId: 'JOB-A', payload: null })
    scenario.scheduler.scheduleAfter(20, { type: 'JOB_QUEUED', priority: 1, sourceId: 'JOB-A', payload: null })
    expect(() => scenario.dispatcher.dispatch(scenario.scheduler.next()!, scenario.context)).toThrow(EventDispatchError)
    expect(scenario.jobs.getById('JOB-A')).toBe(before)
    expect(scenario.resources.getById('DEMO-POOL')).toEqual(resourceBefore)
    expect(scenario.scheduler.peek()?.type).toBe('JOB_QUEUED')
    expect(scenario.scheduler.size()).toBe(1)
  })

  it('isolates an observer attempting to change a frozen job projection', () => {
    const scenario = createScenario()
    scenario.dispatcher.getEventBus().subscribe('EVENT_PROCESSED', notice => {
      const job = scenario.jobs.getById(notice.event.sourceId!)!
      ;(job as { priority: number }).priority = 999
    })
    scenario.scheduler.scheduleAfter(10, { type: 'JOB_CREATED', sourceId: 'JOB-A', priority: 1, payload: 0 })
    const result = scenario.dispatcher.dispatch(scenario.scheduler.next()!, scenario.context)
    expect(result.publication.failed).toBe(1)
    expect(result.status).toBe('PROCESSED')
    expect(scenario.jobs.getById('JOB-A')?.priority).toBe(0)
  })

})
