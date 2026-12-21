import { describe, expect, it, vi } from 'vitest'

import {
  EventBus,
  EventDispatcher,
  EventDispatchError,
  type SimulationEventNotifications,
  type SimulationEvent
} from '../../../../engine/events'

const base = {
  id: 'event-1',
  type: 'JOB_CREATED',
  simulationTimeMs: 100,
  priority: 1,
  sequence: 1,
  payload: { jobId: 'JOB-01' }
} as const

describe('EventDispatcher', () => {

  it('starts with an independent bus and empty handler registry', () => {

    const first = new EventDispatcher()
    const second = new EventDispatcher()

    expect(first.getEventBus()).toBeInstanceOf(EventBus)
    expect(first.getEventBus()).not.toBe(second.getEventBus())
    expect(first.isDispatching()).toBe(false)
    expect(first.size()).toBe(0)
    expect(first.getRegisteredTypes()).toEqual([])
    expect(first.hasHandler('JOB_CREATED')).toBe(false)

  })

  it('registers one authoritative handler per event type and rejects duplicates', () => {

    const dispatcher = new EventDispatcher()
    const first = vi.fn()
    const second = vi.fn()

    dispatcher.register('JOB_CREATED', first)
    dispatcher.register('CUSTOM_EVENT', second)

    expect(dispatcher.hasHandler('JOB_CREATED')).toBe(true)
    expect(dispatcher.getRegisteredTypes()).toEqual(['JOB_CREATED', 'CUSTOM_EVENT'])
    expect(Object.isFrozen(dispatcher.getRegisteredTypes())).toBe(true)
    expect(dispatcher.size()).toBe(2)

    expect(() => dispatcher.register('JOB_CREATED', second)).toThrow('already registered')

    dispatcher.dispatch(base, undefined)

    expect(first).toHaveBeenCalledTimes(1)
    expect(second).not.toHaveBeenCalled()

  })

  it('unregisters and clears handlers outside dispatch', () => {

    const dispatcher = new EventDispatcher()

    dispatcher.register('JOB_CREATED', vi.fn())
    dispatcher.register('CUSTOM_EVENT', vi.fn())

    expect(dispatcher.unregister('JOB_CREATED')).toBe(true)
    expect(dispatcher.unregister('JOB_CREATED')).toBe(false)

    dispatcher.clear()

    expect(dispatcher.size()).toBe(0)
    expect(dispatcher.hasHandler('CUSTOM_EVENT')).toBe(false)

  })

  it.each(['', ' ', ' padded', 'padded ', 42, null])(
    'rejects invalid handler type %s',
    value => {

      const dispatcher = new EventDispatcher()
      const type = value as string

      expect(() => dispatcher.register(type, vi.fn())).toThrow('Event handler type')
      expect(() => dispatcher.unregister(type)).toThrow('Event handler type')
      expect(() => dispatcher.hasHandler(type)).toThrow('Event handler type')

    }
  )

  it('rejects non-function handlers', () => {

    const dispatcher = new EventDispatcher()

    expect(() => dispatcher.register('JOB_CREATED', null as never)).toThrow('must be a function')

  })

  it('passes a validated immutable event and controlled context before notifying observers', () => {

    const dispatcher = new EventDispatcher<{ jobs: number }>()
    const context = { jobs: 0 }
    const trace: string[] = []

    dispatcher.register('JOB_CREATED', (event, state) => {

      expect(dispatcher.isDispatching()).toBe(true)
      expect(event).toEqual(base)
      expect(event).not.toBe(base)
      expect(Object.isFrozen(event)).toBe(true)
      expect(Object.isFrozen(event.payload)).toBe(true)
      state.jobs++
      trace.push('handler')

    })

    const failure = vi.fn()
    dispatcher.getEventBus().subscribe('EVENT_FAILED', failure)
    dispatcher.getEventBus().subscribe('EVENT_PROCESSED', notice => {

      expect(Object.isFrozen(notice)).toBe(true)
      expect(notice.status).toBe('PROCESSED')
      expect(notice.event.id).toBe(base.id)
      expect(context.jobs).toBe(1)
      trace.push('observer')

    })

    const result = dispatcher.dispatch(base, context)

    expect(trace).toEqual(['handler', 'observer'])
    expect(result.status).toBe('PROCESSED')
    expect(Object.isFrozen(result)).toBe(true)
    expect(result.publication).toMatchObject({ delivered: 1, failed: 0 })
    expect(failure).not.toHaveBeenCalled()
    expect(dispatcher.isDispatching()).toBe(false)

  })

  it('does not make observer failures operational handler failures', () => {

    const bus = new EventBus<SimulationEventNotifications>()
    const dispatcher = new EventDispatcher(bus)
    const handler = vi.fn()
    const success = vi.fn()
    const failure = vi.fn()

    dispatcher.register('JOB_CREATED', handler)
    bus.subscribe('EVENT_FAILED', failure)
    bus.subscribe('EVENT_PROCESSED', () => { throw new Error('display unavailable') })
    bus.subscribe('EVENT_PROCESSED', success)

    const result = dispatcher.dispatch(base, undefined)

    expect(dispatcher.getEventBus()).toBe(bus)
    expect(handler).toHaveBeenCalledTimes(1)
    expect(success).toHaveBeenCalledTimes(1)
    expect(failure).not.toHaveBeenCalled()
    expect(result.status).toBe('PROCESSED')
    expect(result.publication.failures[0]?.message).toBe('display unavailable')

  })

  it('notifies and throws a missing-handler failure instead of silently consuming an event', () => {

    const dispatcher = new EventDispatcher()
    const failed = vi.fn()
    const processed = vi.fn()

    dispatcher.getEventBus().subscribe('EVENT_FAILED', failed)
    dispatcher.getEventBus().subscribe('EVENT_PROCESSED', processed)

    expect(() => dispatcher.dispatch(base, undefined)).toThrow(EventDispatchError)
    expect(failed).toHaveBeenCalledWith(expect.objectContaining({
      status: 'FAILED',
      code: 'HANDLER_NOT_FOUND',
      event: base
    }))
    expect(processed).not.toHaveBeenCalled()
    expect(dispatcher.isDispatching()).toBe(false)

  })

  it('preserves the original handler error and separate failure-observer diagnostics', () => {

    const dispatcher = new EventDispatcher()
    const original = new Error('operational constraint violated')
    const goodObserver = vi.fn()
    const processed = vi.fn()

    dispatcher.register('JOB_CREATED', () => { throw original })
    dispatcher.getEventBus().subscribe('EVENT_PROCESSED', processed)
    dispatcher.getEventBus().subscribe('EVENT_FAILED', notice => {

      expect(Object.isFrozen(notice)).toBe(true)
      throw new Error('failure observer unavailable')

    })
    dispatcher.getEventBus().subscribe('EVENT_FAILED', goodObserver)

    let failure: unknown

    try {

      dispatcher.dispatch(base, undefined)

    } catch (error) {

      failure = error

    }

    expect(failure).toBeInstanceOf(EventDispatchError)
    expect(failure).toMatchObject({
      name: 'EventDispatchError',
      code: 'HANDLER_FAILED',
      cause: original,
      event: base,
      publication: { attempted: 2, delivered: 1, failed: 1 }
    })
    expect((failure as Error).message).toContain(original.message)
    expect(goodObserver).toHaveBeenCalledTimes(1)
    expect(processed).not.toHaveBeenCalled()
    expect(dispatcher.isDispatching()).toBe(false)

    dispatcher.unregister('JOB_CREATED')
    dispatcher.register('JOB_CREATED', vi.fn())
    expect(dispatcher.dispatch(base, undefined).status).toBe('PROCESSED')

  })

  it('rejects malformed envelopes before invoking handlers or publishing outcomes', () => {

    const dispatcher = new EventDispatcher()
    const handler = vi.fn()
    const observer = vi.fn()

    dispatcher.register('JOB_CREATED', handler)
    dispatcher.getEventBus().subscribe('EVENT_PROCESSED', observer)
    dispatcher.getEventBus().subscribe('EVENT_FAILED', observer)

    expect(() => dispatcher.dispatch({ ...base, simulationTimeMs: -1 }, undefined))
      .toThrow('simulationTimeMs')

    expect(handler).not.toHaveBeenCalled()
    expect(observer).not.toHaveBeenCalled()
    expect(dispatcher.isDispatching()).toBe(false)

  })

  it('rejects asynchronous handlers and reports the operational failure', async () => {

    const dispatcher = new EventDispatcher()

    dispatcher.register('JOB_CREATED', async () => { throw new Error('async rejection') })

    expect(() => dispatcher.dispatch(base, undefined)).toThrow('must be synchronous')

    await Promise.resolve()

    expect(dispatcher.isDispatching()).toBe(false)

  })

  it('rejects a returned thenable without invoking its then method', () => {

    const dispatcher = new EventDispatcher()
    const then = vi.fn()

    dispatcher.register('JOB_CREATED', () => ({ then }))

    expect(() => dispatcher.dispatch(base, undefined)).toThrow('thenable results')
    expect(then).not.toHaveBeenCalled()

  })

  it('prevents nested dispatch from an operational handler', () => {

    const dispatcher = new EventDispatcher()

    dispatcher.register('JOB_CREATED', () => {

      dispatcher.dispatch({ ...base, id: 'nested' }, undefined)

    })

    expect(() => dispatcher.dispatch(base, undefined)).toThrow('Reentrant event dispatch')
    expect(dispatcher.isDispatching()).toBe(false)

  })

  it('isolates an observer trying to reenter the dispatcher', () => {

    const dispatcher = new EventDispatcher()
    const handler = vi.fn()

    dispatcher.register('JOB_CREATED', handler)

    dispatcher.getEventBus().subscribe('EVENT_PROCESSED', () => {

      dispatcher.dispatch({ ...base, id: 'nested' }, undefined)

    })

    const result = dispatcher.dispatch(base, undefined)

    expect(result.publication.failures[0]?.message).toContain('Reentrant event dispatch')
    expect(handler).toHaveBeenCalledTimes(1)

  })

  it('rejects handler registry changes during execution or observer notification', () => {

    const dispatcher = new EventDispatcher()

    dispatcher.register('JOB_CREATED', () => {

      expect(() => dispatcher.register('CUSTOM', vi.fn())).toThrow('registry cannot change')
      expect(() => dispatcher.unregister('JOB_CREATED')).toThrow('registry cannot change')
      expect(() => dispatcher.clear()).toThrow('registry cannot change')

    })

    dispatcher.getEventBus().subscribe('EVENT_PROCESSED', () => dispatcher.clear())

    const result = dispatcher.dispatch(base, undefined)

    expect(result.status).toBe('PROCESSED')
    expect(result.publication.failures[0]?.message).toContain('registry cannot change')
    expect(dispatcher.size()).toBe(1)

  })

  it('prevents observer dispatch and registry mutation even on external bus publications', () => {

    const bus = new EventBus<SimulationEventNotifications>()
    const dispatcher = new EventDispatcher(bus)
    const handler = vi.fn()

    dispatcher.register('JOB_CREATED', handler)

    bus.subscribe('EVENT_PROCESSED', () => dispatcher.dispatch(base, undefined))
    bus.subscribe('EVENT_PROCESSED', () => dispatcher.clear())

    const result = bus.publish('EVENT_PROCESSED', {
      status: 'PROCESSED',
      event: base
    })

    expect(result.failed).toBe(2)
    expect(handler).not.toHaveBeenCalled()
    expect(dispatcher.size()).toBe(1)

  })

})
