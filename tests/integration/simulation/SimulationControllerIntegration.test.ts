import { describe, expect, it } from 'vitest'
import { createSimulationConfig, type SimulationExecutionMode } from '../../../engine/core'
import { SimulationController, type SimulationSetup } from '../../../engine/simulation'

/** Abstract service-pool scenario; handlers are synthetic test fixtures. */
const demoSetup: SimulationSetup = ctx => {
  const serviceId = 'DEMO-SERVICE'
  const resourceId = 'DEMO-POOL'
  ctx.entities.register({
    id: serviceId, entityType: 'EQUIPMENT',
    configuration: { kind: 'SYNTHETIC' }, state: { activeJob: null }
  })
  ctx.resources.register({ id: resourceId, resourceType: 'SERVICE_POINT', capacity: 1 })

  ctx.registerHandler('DEMO_CREATE', (event, scope) => {
    scope.jobs.create({ id: event.sourceId!, jobType: 'DEMO_TASK', priority: event.payload as number })
    scope.jobs.enqueue(event.sourceId!)
  })

  ctx.registerHandler('DEMO_DISPATCH_NEXT', (_event, scope) => {
    const job = scope.jobs.peekNext()
    if (!job) return
    const entity = scope.entities.getById(serviceId)!
    if (scope.jobs.getActiveJobForEquipment(serviceId) || !scope.resources.canReserve(resourceId, 1)) {
      throw new Error('Synthetic service is already assigned')
    }
    const reservation = scope.resources.reserve({
      resourceId, requestingEntityId: serviceId, jobId: job.id, quantity: 1
    })
    scope.jobs.assign(job.id, serviceId)
    scope.resources.allocate(reservation.id)
    scope.jobs.start(job.id)
    scope.entities.replaceState(serviceId, { activeJob: job.id }, entity.revision)
    scope.scheduleAfter(10, {
      type: 'DEMO_FINISH', sourceId: job.id, priority: 1, payload: { reservationId: reservation.id }
    })
  })

  ctx.registerHandler('DEMO_FINISH', (event, scope) => {
    const job = scope.jobs.getById(event.sourceId!)!
    const reservationId = (event.payload as { readonly reservationId: string }).reservationId
    const entity = scope.entities.getById(serviceId)!
    if (job.status !== 'EXECUTING' || entity.state['activeJob'] !== job.id) {
      throw new Error('Unexpected synthetic job state')
    }
    scope.resources.release(reservationId)
    scope.jobs.complete(job.id)
    scope.entities.replaceState(serviceId, { activeJob: null }, entity.revision)
    if (scope.jobs.peekNext()) {
      scope.scheduleAfter(0, { type: 'DEMO_DISPATCH_NEXT', priority: 1, payload: null })
    }
  })

  ctx.scheduleAfter(10, { type: 'DEMO_CREATE', sourceId: 'DEMO-A', priority: 0, payload: 10 })
  ctx.scheduleAfter(10, { type: 'DEMO_CREATE', sourceId: 'DEMO-B', priority: 0, payload: 1 })
  const cancelled = ctx.scheduleAfter(900, { type: 'DEMO_UNUSED', priority: 0, payload: null })
  ctx.cancelEvent(cancelled)
  ctx.scheduleAfter(20, { type: 'DEMO_DISPATCH_NEXT', priority: 0, payload: null })
}

function scenario(mode: SimulationExecutionMode = 'HEADLESS', speedMultiplier = 1) {

  const controller = new SimulationController(createSimulationConfig({
    scenarioId: 'DEMO-QUEUE', durationMs: 1000, startTimeMs: 100,
    executionMode: mode, speedMultiplier
  }), demoSetup)

  const trace: Array<Record<string, unknown>> = []

  controller.subscribe('EVENT_PROCESSED', notice => {
    const projection = controller.getProjection()
    trace.push({
      eventId: notice.event.id, type: notice.event.type,
      timeMs: projection.summary.currentTimeMs,
      jobs: projection.jobs,
      resources: projection.resources,
      reservations: projection.reservations,
      entities: projection.entities,
      processedEvents: projection.summary.processedEvents
    })
  })

  return { controller, trace }

}

describe('Coordinated discrete-event controller integration', () => {

  it('executes a full synthetic workload using all real simulation managers and deterministic event chaining', () => {
    const { controller, trace } = scenario()
    expect(controller.initialize()).toMatchObject({ state: 'READY', entities: 1, resources: 1, pendingEvents: 3 })
    controller.start()
    expect(controller.runBatch(3)).toMatchObject({ state: 'RUNNING', processedEvents: 3, pendingEvents: 1 })
    expect(controller.getProjection().jobs.map(job => job.status)).toEqual(['QUEUED', 'EXECUTING'])
    expect(controller.getProjection().reservations[0]).toMatchObject({
      id: 'reservation-1', status: 'OCCUPIED', jobId: 'DEMO-B'
    })
    expect(controller.getProjection().entities[0]?.state).toEqual({ activeJob: 'DEMO-B' })
    expect(controller.runBatch()).toMatchObject({ state: 'COMPLETED', processedEvents: 3, pendingEvents: 0 })
    expect(trace.map(entry => entry.eventId)).toEqual([
      'event-1', 'event-2', 'event-4', 'event-5', 'event-6', 'event-7'
    ])
    expect(trace.map(entry => entry.timeMs)).toEqual([110, 110, 120, 130, 130, 140])
    expect(trace[2]?.reservations).toEqual([expect.objectContaining({ id: 'reservation-1', jobId: 'DEMO-B' })])
    expect(trace[4]?.reservations).toEqual([expect.objectContaining({ id: 'reservation-2', jobId: 'DEMO-A' })])
    const final = controller.getProjection()
    expect(final.summary).toMatchObject({
      state: 'COMPLETED', completionReason: 'QUEUE_DRAINED', currentTimeMs: 140,
      processedEvents: 6, failedEvents: 0, completedJobs: 2, unfinishedJobs: 0, activeReservations: 0
    })
    expect(final.resources[0]).toMatchObject({ status: 'AVAILABLE', availableCapacity: 1 })
    expect(final.entities[0]?.state).toEqual({ activeJob: null })
    expect(final.jobs.map(job => job.finishedAtSimulationTimeMs)).toEqual([140, 130])
    expect(final.pendingEvents).toEqual([])
  })

  it('replays identical logical results across batch sizes, paused stepping, reset and configured pacing modes', () => {
    const original = scenario()
    original.controller.initialize()
    original.controller.start()
    original.controller.runBatch()
    const reference = JSON.stringify(original.trace)
    const final = original.controller.getProjection()
    original.trace.length = 0
    original.controller.reset()
    while (['READY', 'PAUSED'].includes(original.controller.getState())) original.controller.step()
    expect(JSON.stringify(original.trace)).toBe(reference)
    expect(original.controller.getProjection()).toEqual(final)

    for (const [mode, speed] of [
      ['REAL_TIME', 1], ['ACCELERATED', 100], ['SLOW_MOTION', 0.25], ['STEP', 1], ['INTERACTIVE', 1]
    ] as const) {
      const other = scenario(mode, speed)
      other.controller.initialize()
      other.controller.start()
      while (other.controller.getState() === 'RUNNING') other.controller.runBatch(2)
      expect(JSON.stringify(other.trace)).toBe(reference)
      expect(other.controller.getSummary()).toEqual(final.summary)
    }
  })

  it('preserves historical projections through stop/reset while reconstructing all managers and deterministic IDs', () => {
    const { controller, trace } = scenario()
    controller.initialize()
    controller.start()
    controller.runBatch(3)
    const beforeStop = controller.getProjection()
    controller.pause()
    expect(controller.stop()).toMatchObject({
      state: 'STOPPED', currentTimeMs: 120, pendingEvents: 1, activeReservations: 1
    })
    controller.reset()
    const reset = controller.getProjection()
    expect(reset.summary).toMatchObject({
      state: 'READY', currentTimeMs: 100, processedEvents: 0, jobs: 0, activeReservations: 0
    })
    expect(reset.entities[0]?.state).toEqual({ activeJob: null })
    expect(reset.resources[0]?.availableCapacity).toBe(1)
    expect(beforeStop.reservations[0]?.id).toBe('reservation-1')
    expect(beforeStop.entities[0]?.state).toEqual({ activeJob: 'DEMO-B' })
    expect(Object.isFrozen(beforeStop.entities[0]?.state)).toBe(true)
    trace.length = 0
    controller.start()
    controller.runBatch(3)
    expect(controller.getProjection()).toEqual(beforeStop)
  })

  it('detects a genuinely stalled unfinished workload and retains resources for diagnosis', () => {
    const controller = new SimulationController(createSimulationConfig({ durationMs: 100 }), ctx => {
      ctx.resources.register({ id: 'DEMO-POOL', resourceType: 'SERVICE_POINT', capacity: 1 })
      ctx.registerHandler('DEMO_EVENT', (_event, scope) => {
        scope.jobs.create({ id: 'DEMO-JOB', jobType: 'DEMO_TASK', priority: 1 })
        scope.jobs.enqueue('DEMO-JOB')
        scope.resources.reserve({ resourceId: 'DEMO-POOL', requestingEntityId: 'DEMO-ENTITY', jobId: 'DEMO-JOB', quantity: 1 })
      })
      ctx.scheduleAfter(10, { type: 'DEMO_EVENT', priority: 0, payload: null })
    })
    controller.initialize()
    controller.start()
    expect(controller.runBatch()).toMatchObject({ state: 'FAILED', processedEvents: 1, pendingEvents: 0 })
    const projection = controller.getProjection()
    expect(projection.summary).toMatchObject({
      unfinishedJobs: 1, activeReservations: 1, failedEvents: 0, failure: { code: 'STALLED' }
    })
    expect(projection.jobs[0]?.status).toBe('QUEUED')
    expect(projection.resources[0]?.availableCapacity).toBe(0)
  })

})
