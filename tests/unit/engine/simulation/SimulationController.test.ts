import { describe, expect, it } from 'vitest'
import { createSimulationConfig } from '../../../../engine/core'
import {
  SimulationController, MAX_SIMULATION_BATCH_SIZE,
  type SimulationContext, type SimulationSetup, type SimulationSetupContext
} from '../../../../engine/simulation'

const config = () => createSimulationConfig({ scenarioId: 'DEMO', startTimeMs: 100, durationMs: 1000 })

const setupEvents = (delays: readonly number[]): SimulationSetup => context => {
  context.registerHandler('DEMO_EVENT', () => {})
  for (const delay of delays) context.scheduleAfter(delay, { type: 'DEMO_EVENT', priority: 0, payload: null })
}

function ready(delays: readonly number[] = [10, 20, 30]) {
  const controller = new SimulationController(config(), setupEvents(delays))
  controller.initialize()
  return controller
}

describe('SimulationController configuration and initialization', () => {

  it('starts in CREATED with immutable configuration and empty projection', () => {
    const configuration = { ...config() }
    const controller = new SimulationController(configuration)
    configuration.scenarioId = 'CHANGED'
    expect(controller.getState()).toBe('CREATED')
    expect(controller.getConfiguration().scenarioId).toBe('DEMO')
    const view = controller.getProjection()
    expect(view.summary).toEqual({
      state: 'CREATED', scenarioId: 'DEMO', currentTimeMs: null, endTimeMs: 1100,
      pendingEvents: 0, processedEvents: 0, failedEvents: 0, observerFailures: 0,
      entities: 0, resources: 0, activeReservations: 0, jobs: 0,
      completedJobs: 0, failedJobs: 0, cancelledJobs: 0, unfinishedJobs: 0,
      completionReason: null, failure: null
    })
    for (const item of [view, view.configuration, view.summary, view.entities, view.resources, view.reservations, view.jobs, view.pendingEvents]) {
      expect(Object.isFrozen(item)).toBe(true)
    }
  })

  it('rejects malformed configuration and unsupported setup callback', () => {
    expect(() => new SimulationController({ ...config(), durationMs: -1 })).toThrow()
    expect(() => new SimulationController(config(), null as unknown as SimulationSetup)).toThrow(/must be a function/)
  })

  it.each([0, -1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '1'])(
    'rejects invalid same-timestamp guard %s', value => {
      expect(() => new SimulationController(config(), () => {}, value as number)).toThrow(/positive safe integer/)
    }
  )

  it('initializes the shared runtime and publishes state transitions without exposing setup state', () => {
    const controller = new SimulationController(config(), context => {
      expect(context.getTimeMs()).toBe(100)
      expect(context.configuration.scenarioId).toBe('DEMO')
      context.entities.register({ id: 'ENTITY-A', entityType: 'EQUIPMENT', configuration: {}, state: {} })
      context.resources.register({ id: 'POOL-A', resourceType: 'SERVICE_POINT', capacity: 2 })
      context.jobs.create({ id: 'JOB-A', jobType: 'DEMO_TASK', priority: 1 })
      context.registerHandler('DEMO_EVENT', () => {})
      context.schedule({ type: 'DEMO_EVENT', priority: 0, simulationTimeMs: 150, payload: { x: 1 } })
    })
    const transitions: string[] = []
    controller.subscribe('STATE_CHANGED', notice => {
      transitions.push(`${notice.previous}->${notice.current}`)
      expect(Object.isFrozen(notice)).toBe(true)
      expect(Object.isFrozen(notice.summary)).toBe(true)
      if (notice.current === 'INITIALIZING') expect(controller.getProjection().entities).toEqual([])
    })
    const summary = controller.initialize()
    expect(summary).toMatchObject({
      state: 'READY', currentTimeMs: 100, entities: 1, resources: 1, jobs: 1,
      unfinishedJobs: 1, pendingEvents: 1
    })
    expect(transitions).toEqual(['CREATED->INITIALIZING', 'INITIALIZING->READY'])
    expect(controller.getProjection().pendingEvents[0]?.id).toBe('event-1')
    expect(controller.getProjection().entities[0]?.createdAtSimulationTimeMs).toBe(100)
  })

  it('discards partially initialized data on setup failure and can reconstruct after reset', () => {
    let attempts = 0
    const controller = new SimulationController(config(), context => {
      context.entities.register({ id: 'ENTITY-A', entityType: 'EQUIPMENT', configuration: {}, state: {} })
      context.registerHandler('DEMO_EVENT', () => {})
      context.scheduleAfter(10, { type: 'DEMO_EVENT', priority: 0, payload: null })
      if (++attempts === 1) throw new Error('invalid scenario')
    })
    expect(controller.initialize()).toMatchObject({
      state: 'FAILED', currentTimeMs: null, entities: 0, pendingEvents: 0,
      failure: { code: 'INITIALIZATION_FAILED', message: 'invalid scenario', eventId: null, simulationTimeMs: null }
    })
    expect(controller.getProjection().entities).toEqual([])
    expect(controller.reset()).toMatchObject({ state: 'READY', entities: 1, pendingEvents: 1, failure: null })
    expect(controller.getProjection().pendingEvents[0]?.id).toBe('event-1')
  })

  it('rejects duplicate/invalid handlers or invalid initial scheduling as initialization failures', () => {
    for (const setup of [
      (context: SimulationSetupContext) => {
        context.registerHandler('DEMO_EVENT', () => {})
        context.registerHandler('DEMO_EVENT', () => {})
      },
      (context: SimulationSetupContext) => context.registerHandler('DEMO_EVENT', null as never),
      (context: SimulationSetupContext) => { context.scheduleAfter(1001, { type: 'DEMO_EVENT', priority: 0, payload: null }) }
    ]) {
      expect(new SimulationController(config(), setup).initialize().failure?.code).toBe('INITIALIZATION_FAILED')
    }
  })

  it('rejects asynchronous setup and revokes the retained setup scope', async () => {
    let attempted = false
    const controller = new SimulationController(config(), async context => {
      await Promise.resolve()
      expect(() => context.getTimeMs()).toThrow(/no longer active/)
      attempted = true
    })
    expect(controller.initialize()).toMatchObject({
      state: 'FAILED', failure: { code: 'INITIALIZATION_FAILED', message: expect.stringMatching(/synchronous/) }
    })
    await Promise.resolve()
    expect(attempted).toBe(true)
  })

  it('revokes setup and handler capabilities after callback return, before observer publication', () => {
    let savedSetup: SimulationSetupContext | undefined
    let savedHandler: SimulationContext | undefined
    const controller = new SimulationController(config(), context => {
      savedSetup = context
      context.registerHandler('DEMO_EVENT', (_event, ctx) => { savedHandler = ctx })
      context.scheduleAfter(10, { type: 'DEMO_EVENT', priority: 0, payload: null })
    })
    controller.initialize()
    expect(Object.isFrozen(savedSetup)).toBe(true)
    expect(Object.isFrozen(savedSetup?.entities)).toBe(true)
    expect(savedSetup?.entities).not.toHaveProperty('reset')
    expect(savedSetup?.resources).not.toHaveProperty('reset')
    expect(savedSetup?.jobs).not.toHaveProperty('reset')
    expect(savedSetup).not.toHaveProperty('clock')
    expect(savedSetup).not.toHaveProperty('scheduler')
    for (const action of [
      () => savedSetup!.getTimeMs(),
      () => savedSetup!.entities.size(),
      () => savedSetup!.jobs.create({ id: 'X', jobType: 'DEMO', priority: 0 }),
      () => savedSetup!.resources.size(),
      () => savedSetup!.schedule({ type: 'DEMO_EVENT', priority: 0, simulationTimeMs: 100, payload: null }),
      () => savedSetup!.scheduleAfter(1, { type: 'DEMO_EVENT', priority: 0, payload: null }),
      () => savedSetup!.cancelEvent('event-1'),
      () => savedSetup!.registerHandler('OTHER', () => {})
    ]) expect(action).toThrow(/no longer active/)

    let observerCalled = false
    controller.subscribe('EVENT_PROCESSED', () => {
      expect(() => savedHandler!.scheduleAfter(0, { type: 'DEMO_EVENT', priority: 0, payload: null }))
        .toThrow(/no longer active/)
      expect(savedHandler).not.toHaveProperty('registerHandler')
      observerCalled = true
    })
    const outcome = controller.step()
    expect(observerCalled).toBe(true)
    expect(outcome).toMatchObject({ status: 'PROCESSED', state: 'COMPLETED', publication: { failed: 0 } })
    expect(() => savedHandler!.jobs.size()).toThrow(/no longer active/)
  })

})

describe('SimulationController lifecycle and execution', () => {

  it('rejects invalid commands without advancing or altering state', () => {
    const controller = new SimulationController(config(), setupEvents([10]))
    for (const action of [
      () => controller.start(), () => controller.pause(), () => controller.resume(),
      () => controller.step(), () => controller.runBatch(), () => controller.stop(), () => controller.reset()
    ]) expect(action).toThrow(/state CREATED/)
    controller.initialize()
    const view = controller.getProjection()
    for (const action of [
      () => controller.initialize(), () => controller.resume(), () => controller.pause(),
      () => controller.stop(), () => controller.runBatch(), () => controller.reset()
    ]) expect(action).toThrow(/state READY/)
    expect(controller.getProjection()).toEqual(view)
  })

  it('starts, pauses and resumes without changing authoritative time', () => {
    const controller = ready()
    expect(controller.start().state).toBe('RUNNING')
    expect(() => controller.start()).toThrow(/state RUNNING/)
    expect(controller.pause()).toMatchObject({ state: 'PAUSED', currentTimeMs: 100, pendingEvents: 3 })
    expect(() => controller.runBatch()).toThrow(/state PAUSED/)
    expect(controller.resume()).toMatchObject({ state: 'RUNNING', currentTimeMs: 100 })
    expect(controller.step()).toMatchObject({ status: 'PROCESSED', state: 'RUNNING' })
    expect(controller.getSummary()).toMatchObject({ currentTimeMs: 110, processedEvents: 1, pendingEvents: 2 })
  })

  it('steps exactly one event from READY or PAUSED, then pauses unless finished', () => {
    const controller = ready()
    expect(controller.step()).toMatchObject({ status: 'PROCESSED', state: 'PAUSED', event: { id: 'event-1' } })
    expect(controller.getSummary()).toMatchObject({ currentTimeMs: 110, processedEvents: 1, pendingEvents: 2 })
    expect(controller.step()).toMatchObject({ status: 'PROCESSED', state: 'PAUSED', event: { id: 'event-2' } })
    expect(controller.step()).toMatchObject({ status: 'PROCESSED', state: 'COMPLETED', event: { id: 'event-3' } })
    expect(controller.getSummary()).toMatchObject({
      currentTimeMs: 130, processedEvents: 3, pendingEvents: 0, completionReason: 'QUEUE_DRAINED'
    })
    expect(() => controller.step()).toThrow(/state COMPLETED/)
  })

  it('runs bounded batches and returns processed count for each invocation', () => {
    const controller = ready()
    controller.start()
    const first = controller.runBatch(2)
    expect(first).toEqual({ processedEvents: 2, state: 'RUNNING', pendingEvents: 1 })
    expect(Object.isFrozen(first)).toBe(true)
    expect(controller.runBatch()).toEqual({ processedEvents: 1, state: 'COMPLETED', pendingEvents: 0 })
  })

  it.each([0, -1, 0.5, NaN, Infinity, MAX_SIMULATION_BATCH_SIZE + 1, '1'])(
    'rejects invalid batch size %s without mutation', maxEvents => {
      const controller = ready()
      controller.start()
      const initial = controller.getProjection()
      expect(() => controller.runBatch(maxEvents as number)).toThrow(/Batch size/)
      expect(controller.getProjection()).toEqual(initial)
    }
  )

  it('stops from RUNNING or PAUSED and retains pending queue for inspection', () => {
    for (const paused of [false, true]) {
      const controller = ready()
      controller.start()
      controller.step()
      if (paused) controller.pause()
      expect(controller.stop()).toMatchObject({ state: 'STOPPED', currentTimeMs: 110, processedEvents: 1, pendingEvents: 2 })
      expect(() => controller.resume()).toThrow(/state STOPPED/)
      const initial = controller.reset()
      expect(initial).toMatchObject({
        state: 'READY', currentTimeMs: 100, pendingEvents: 3, processedEvents: 0,
        failure: null, completionReason: null
      })
      expect(controller.getProjection().pendingEvents[0]?.id).toBe('event-1')
    }
  })

  it('supports default empty setup and reports zero work in a bounded batch', () => {
    const controller = new SimulationController(config())
    expect(controller.initialize()).toMatchObject({ state: 'READY', pendingEvents: 0 })
    controller.start()
    expect(controller.runBatch(1)).toEqual({ processedEvents: 0, state: 'COMPLETED', pendingEvents: 0 })
    expect(controller.getSummary().completionReason).toBe('QUEUE_DRAINED')
  })

  it('completes empty idle scenarios without advancing to the horizon', () => {
    const controller = ready([])
    expect(controller.step()).toEqual({ status: 'NO_EVENT', state: 'COMPLETED' })
    expect(controller.getSummary()).toMatchObject({
      currentTimeMs: 100, completionReason: 'QUEUE_DRAINED', processedEvents: 0
    })
  })

  it('processes every eligible same-time event at the inclusive horizon before completing', () => {
    const controller = ready([1000, 1000, 1000])
    controller.start()
    expect(controller.runBatch(2)).toMatchObject({ state: 'RUNNING', pendingEvents: 1 })
    expect(controller.getSummary().currentTimeMs).toBe(1100)
    expect(controller.runBatch(1)).toEqual({ state: 'COMPLETED', processedEvents: 1, pendingEvents: 0 })
    expect(controller.getSummary().completionReason).toBe('HORIZON_REACHED')
  })

  it('reports unfinished workload at the horizon instead of implying jobs completed', () => {
    const controller = new SimulationController(config(), ctx => {
      ctx.jobs.create({ id: 'J', jobType: 'DEMO', priority: 0 })
      ctx.registerHandler('DEMO_EVENT', () => {})
      ctx.scheduleAfter(1000, { type: 'DEMO_EVENT', priority: 0, payload: null })
    })
    controller.initialize()
    expect(controller.step()).toMatchObject({ status: 'PROCESSED', state: 'COMPLETED' })
    expect(controller.getSummary()).toMatchObject({ completionReason: 'HORIZON_REACHED', unfinishedJobs: 1, completedJobs: 0 })
  })

  it.each(['job', 'reservation'])('detects early empty-queue stalls with an unfinished %s', category => {
    const controller = new SimulationController(config(), ctx => {
      if (category === 'job') ctx.jobs.create({ id: 'J', jobType: 'DEMO', priority: 0 })
      else {
        ctx.resources.register({ id: 'POOL', resourceType: 'SERVICE_POINT', capacity: 1 })
        ctx.resources.reserve({ resourceId: 'POOL', requestingEntityId: 'E', quantity: 1 })
      }
    })
    controller.initialize()
    expect(controller.step()).toMatchObject({ status: 'FAILED', state: 'FAILED', failure: { code: 'STALLED' } })
    expect(controller.getSummary()).toMatchObject({ completionReason: null, pendingEvents: 0, processedEvents: 0 })
  })

  it('reports a stall after a successful final event when it leaves unfinished work', () => {
    const controller = new SimulationController(config(), ctx => {
      ctx.registerHandler('DEMO_EVENT', (_event, scope) => {
        scope.jobs.create({ id: 'J', jobType: 'DEMO', priority: 0 })
      })
      ctx.scheduleAfter(10, { type: 'DEMO_EVENT', priority: 0, payload: null })
    })
    controller.initialize()
    expect(controller.step()).toMatchObject({ status: 'PROCESSED', state: 'FAILED' })
    expect(controller.getSummary()).toMatchObject({ processedEvents: 1, failedEvents: 0, unfinishedJobs: 1, failure: { code: 'STALLED' } })
  })

  it('distinguishes completed, failed and cancelled terminal job counts', () => {
    const controller = new SimulationController(config(), ctx => {
      for (const id of ['A', 'B', 'C']) ctx.jobs.create({ id, jobType: 'DEMO', priority: 0 })
      for (const id of ['A', 'B']) {
        ctx.jobs.enqueue(id)
        ctx.jobs.assign(id, 'E')
        ctx.jobs.start(id)
        if (id === 'A') ctx.jobs.complete(id)
        else ctx.jobs.fail(id, 'DEMO_FAILURE')
      }
      ctx.jobs.cancel('C', 'DEMO_CANCEL')
    })
    controller.initialize()
    controller.step()
    expect(controller.getSummary()).toMatchObject({
      state: 'COMPLETED', jobs: 3, completedJobs: 1, failedJobs: 1, cancelledJobs: 1,
      unfinishedJobs: 0, completionReason: 'QUEUE_DRAINED'
    })
  })

  it('allows a handler to schedule and cancel subsequent events without advancing the clock directly', () => {
    const seen: string[] = []
    const controller = new SimulationController(config(), ctx => {
      const cancelled = ctx.scheduleAfter(20, { type: 'DEMO_EVENT', priority: 0, payload: null })
      ctx.registerHandler('DEMO_EVENT', (event, inner) => {
        seen.push(event.id)
        if (event.id === 'event-2') {
          expect(inner.cancelEvent(cancelled)).toBe(true)
          inner.scheduleAfter(0, { type: 'DEMO_EVENT', priority: -1, payload: null })
        }
      })
      ctx.scheduleAfter(10, { type: 'DEMO_EVENT', priority: 5, payload: null })
    })
    controller.initialize()
    controller.start()
    expect(controller.runBatch()).toMatchObject({ processedEvents: 2, state: 'COMPLETED' })
    expect(seen).toEqual(['event-2', 'event-3'])
    expect(controller.getSummary().currentTimeMs).toBe(110)
  })

})

describe('SimulationController failure and observer isolation', () => {

  it('halts on missing handlers and preserves later events with immutable diagnostics', () => {
    const controller = new SimulationController(config(), ctx => {
      ctx.scheduleAfter(10, { type: 'UNREGISTERED', priority: 0, payload: null })
      ctx.scheduleAfter(20, { type: 'OTHER', priority: 0, payload: null })
    })
    const failures: string[] = []
    controller.subscribe('EVENT_FAILED', notice => {
      failures.push(notice.code)
      expect(controller.getState()).toBe('FAILED')
      expect(Object.isFrozen(notice)).toBe(true)
    })
    controller.initialize()
    const result = controller.step()
    expect(result).toMatchObject({
      status: 'FAILED', state: 'FAILED', failure: {
        code: 'DISPATCH_FAILED', eventId: 'event-1', eventType: 'UNREGISTERED', simulationTimeMs: 110
      }
    })
    expect(Object.isFrozen(result)).toBe(true)
    expect(Object.isFrozen(controller.getSummary().failure)).toBe(true)
    expect(failures).toEqual(['HANDLER_NOT_FOUND'])
    expect(controller.getSummary()).toMatchObject({ processedEvents: 0, failedEvents: 1, pendingEvents: 1 })
    expect(controller.getProjection().pendingEvents[0]?.id).toBe('event-2')
    expect(() => controller.start()).toThrow(/state FAILED/)
  })

  it('retains partial domain changes for inspection and does not blindly retry failed handlers', () => {
    const controller = new SimulationController(config(), ctx => {
      ctx.registerHandler('DEMO_EVENT', (_event, inner) => {
        inner.entities.register({ id: 'E', entityType: 'EQUIPMENT', configuration: {}, state: {} })
        throw new Error('handler failed')
      })
      ctx.scheduleAfter(10, { type: 'DEMO_EVENT', priority: 0, payload: null })
      ctx.scheduleAfter(20, { type: 'DEMO_EVENT', priority: 0, payload: null })
    })
    controller.initialize()
    controller.start()
    expect(controller.runBatch()).toEqual({ processedEvents: 0, state: 'FAILED', pendingEvents: 1 })
    expect(controller.getProjection().entities.map(entity => entity.id)).toEqual(['E'])
    expect(controller.getSummary().failure?.message).toContain('handler failed')
    expect(controller.reset()).toMatchObject({ state: 'READY', entities: 0, failedEvents: 0, pendingEvents: 2 })
  })

  it('fails a same-timestamp recursion guard before consuming the next event', () => {
    const controller = new SimulationController(config(), ctx => {
      ctx.registerHandler('DEMO_EVENT', (_event, inner) => {
        inner.scheduleAfter(0, { type: 'DEMO_EVENT', priority: 0, payload: null })
      })
      ctx.scheduleAfter(0, { type: 'DEMO_EVENT', priority: 0, payload: null })
    }, 2)
    controller.initialize()
    controller.start()
    expect(controller.runBatch()).toMatchObject({ state: 'FAILED', processedEvents: 2, pendingEvents: 1 })
    expect(controller.getSummary()).toMatchObject({
      failedEvents: 0, currentTimeMs: 100, failure: { code: 'SCHEDULER_FAILED', eventId: 'event-3', simulationTimeMs: 100 }
    })
    expect(controller.getProjection().pendingEvents[0]?.id).toBe('event-3')
  })

  it('revokes async handler capabilities and halts when its callback returns a Promise', async () => {
    let attempted = false
    const controller = new SimulationController(config(), ctx => {
      ctx.registerHandler('DEMO_EVENT', async (_event, inner) => {
        await Promise.resolve()
        expect(() => inner.entities.size()).toThrow(/no longer active/)
        attempted = true
      })
      ctx.scheduleAfter(10, { type: 'DEMO_EVENT', priority: 0, payload: null })
    })
    controller.initialize()
    expect(controller.step()).toMatchObject({ state: 'FAILED', status: 'FAILED', failure: { message: expect.stringMatching(/synchronous/) } })
    await Promise.resolve()
    expect(attempted).toBe(true)
  })

  it('isolates observer errors and reentrant commands, keeps observer subscriptions across reset', () => {
    const controller = ready([10])
    let calls = 0
    const unsubscribeState = controller.subscribe('STATE_CHANGED', () => { controller.stop() })
    const unsubscribe = controller.subscribe('EVENT_PROCESSED', () => {
      calls++
      expect(controller.getSummary().processedEvents).toBe(1)
      controller.step()
    })
    const result = controller.step()
    expect(result).toMatchObject({ status: 'PROCESSED', state: 'COMPLETED', publication: { failed: 1 } })
    expect(controller.getSummary()).toMatchObject({ processedEvents: 1, failedEvents: 0, observerFailures: 3 })
    expect(controller.reset().observerFailures).toBe(2)
    expect(controller.step()).toMatchObject({ state: 'COMPLETED' })
    expect(calls).toBe(2)
    expect(unsubscribeState()).toBe(true)
    expect(unsubscribe()).toBe(true)
    expect(unsubscribe()).toBe(false)
  })

  it('counts a failed failure-notification observer without masking dispatch failure', () => {
    const controller = new SimulationController(config(), ctx => {
      ctx.scheduleAfter(10, { type: 'UNKNOWN', priority: 0, payload: null })
    })
    controller.subscribe('EVENT_FAILED', () => { throw new Error('observer failed') })
    controller.initialize()
    controller.step()
    expect(controller.getSummary()).toMatchObject({ state: 'FAILED', observerFailures: 1, failure: { code: 'DISPATCH_FAILED' } })
  })

  it('rejects reentrant controller calls from a handler and then fails without recursive processing', () => {
    let controller: SimulationController
    controller = new SimulationController(config(), ctx => {
      ctx.registerHandler('DEMO_EVENT', () => { controller.step() })
      ctx.scheduleAfter(10, { type: 'DEMO_EVENT', priority: 0, payload: null })
    })
    controller.initialize()
    expect(controller.step()).toMatchObject({ status: 'FAILED', failure: { message: expect.stringMatching(/Reentrant/) } })
  })

})
