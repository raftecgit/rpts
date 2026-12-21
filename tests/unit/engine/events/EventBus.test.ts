import { describe, expect, it, vi } from 'vitest'

import { EventBus } from '../../../../engine/events'

interface Topics {
  ARRIVAL: { id: string }
  UPDATE: number
}

describe('EventBus', () => {

  it('begins empty and returns immutable empty publication diagnostics', () => {

    const bus = new EventBus<Topics>()

    expect(bus.listenerCount()).toBe(0)
    expect(bus.listenerCount('ARRIVAL')).toBe(0)
    expect(bus.isPublishing()).toBe(false)

    const result = bus.publish('ARRIVAL', { id: 'V-01' })

    expect(result).toEqual({
      topic: 'ARRIVAL', attempted: 0, delivered: 0, failed: 0, failures: []
    })
    expect(Object.isFrozen(result)).toBe(true)
    expect(Object.isFrozen(result.failures)).toBe(true)

  })

  it('publishes typed payloads in registration order and isolates topics', () => {

    const bus = new EventBus<Topics>()
    const trace: string[] = []
    const update = vi.fn()

    bus.subscribe('ARRIVAL', value => { trace.push(`first:${value.id}`) })
    bus.subscribe('UPDATE', update)
    bus.subscribe('ARRIVAL', value => { trace.push(`second:${value.id}`) })

    const result = bus.publish('ARRIVAL', { id: 'V-01' })

    expect(trace).toEqual(['first:V-01', 'second:V-01'])
    expect(update).not.toHaveBeenCalled()
    expect(result).toMatchObject({ attempted: 2, delivered: 2, failed: 0 })
    expect(bus.listenerCount()).toBe(3)
    expect(bus.listenerCount('ARRIVAL')).toBe(2)

    bus.publish('UPDATE', 42)
    expect(update).toHaveBeenCalledWith(42)

  })

  it('allows independent registrations of the same callback and idempotent unsubscribe', () => {

    const bus = new EventBus<Topics>()
    const listener = vi.fn()
    const removeFirst = bus.subscribe('UPDATE', listener)
    const removeSecond = bus.subscribe('UPDATE', listener)

    expect(bus.listenerCount('UPDATE')).toBe(2)
    bus.publish('UPDATE', 1)
    expect(listener).toHaveBeenCalledTimes(2)

    expect(removeFirst()).toBe(true)
    expect(removeFirst()).toBe(false)
    expect(bus.listenerCount('UPDATE')).toBe(1)

    bus.publish('UPDATE', 2)
    expect(listener).toHaveBeenCalledTimes(3)

    expect(removeSecond()).toBe(true)
    expect(bus.listenerCount()).toBe(0)

  })

  it('applies subscription changes only to subsequent publications', () => {

    const bus = new EventBus<Topics>()
    const trace: string[] = []
    let removeSecond: () => boolean = () => false
    let firstPublication = true

    bus.subscribe('UPDATE', () => {

      trace.push('first')

      if (firstPublication) {

        firstPublication = false
        removeSecond()
        bus.subscribe('UPDATE', () => { trace.push('new') })

      }

    })

    removeSecond = bus.subscribe('UPDATE', () => { trace.push('second') })

    bus.publish('UPDATE', 1)
    bus.publish('UPDATE', 2)

    expect(trace).toEqual(['first', 'second', 'first', 'new'])

  })

  it('clears individual topics and all topics without stale unsubscribe side effects', () => {

    const bus = new EventBus<Topics>()
    const remove = bus.subscribe('UPDATE', vi.fn())
    bus.subscribe('ARRIVAL', vi.fn())

    bus.clear('UPDATE')

    expect(bus.listenerCount('UPDATE')).toBe(0)
    expect(bus.listenerCount('ARRIVAL')).toBe(1)

    const next = bus.subscribe('UPDATE', vi.fn())

    expect(remove()).toBe(false)
    expect(bus.listenerCount('UPDATE')).toBe(1)

    bus.clear('UPDATE')
    bus.clear('UPDATE')
    bus.clear()

    expect(bus.listenerCount()).toBe(0)
    expect(next()).toBe(false)

  })

  it('continues delivering after observer exceptions and reports immutable diagnostics', () => {

    const bus = new EventBus<Topics>()
    const successful = vi.fn()

    bus.subscribe('UPDATE', () => { throw new Error('panel unavailable') })
    bus.subscribe('UPDATE', successful)
    bus.subscribe('UPDATE', () => { throw 'observer failure' })

    const result = bus.publish('UPDATE', 10)

    expect(successful).toHaveBeenCalledWith(10)
    expect(result).toEqual({
      topic: 'UPDATE',
      attempted: 3,
      delivered: 1,
      failed: 2,
      failures: [
        { listenerIndex: 1, message: 'panel unavailable' },
        { listenerIndex: 3, message: 'observer failure' }
      ]
    })

    expect(Object.isFrozen(result.failures[0])).toBe(true)
    expect(bus.isPublishing()).toBe(false)

  })

  it('isolates unusual thrown values with safe diagnostic messages', () => {

    const bus = new EventBus<Topics>()

    bus.subscribe('UPDATE', () => { throw new Error() })
    bus.subscribe('UPDATE', () => { throw Object.create(null) })

    expect(bus.publish('UPDATE', 1).failures.map(failure => failure.message))
      .toEqual(['Error', 'Unknown event error.'])

  })

  it('rejects reentrant publications without interrupting the other observers', () => {

    const bus = new EventBus<Topics>()
    const observer = vi.fn()

    bus.subscribe('UPDATE', () => {

      expect(bus.isPublishing()).toBe(true)
      bus.publish('UPDATE', 2)

    })

    bus.subscribe('UPDATE', observer)

    const result = bus.publish('UPDATE', 1)

    expect(result.failures[0]?.message).toContain('Reentrant event publication')
    expect(observer).toHaveBeenCalledTimes(1)
    expect(bus.isPublishing()).toBe(false)

  })

  it('reports Promise and thenable observers rather than awaiting asynchronous work', async () => {

    const bus = new EventBus<Topics>()
    const then = vi.fn()

    bus.subscribe('UPDATE', async () => { throw new Error('async rejection') })
    bus.subscribe('UPDATE', () => ({ then }))
    bus.subscribe('UPDATE', () => 42)

    const result = bus.publish('UPDATE', 1)

    expect(result.delivered).toBe(1)
    expect(result.failed).toBe(2)
    expect(result.failures[0]?.message).toContain('Promise results')
    expect(result.failures[1]?.message).toContain('thenable results')
    expect(then).not.toHaveBeenCalled()

    await Promise.resolve()

  })

  it.each(['', ' ', ' padded', 'padded ', 42, null])(
    'rejects invalid notification topic %s',
    value => {

      const bus = new EventBus()
      const topic = value as string

      expect(() => bus.subscribe(topic, vi.fn())).toThrow('Notification topic')
      expect(() => bus.publish(topic, null)).toThrow('Notification topic')
      expect(() => bus.listenerCount(topic)).toThrow('Notification topic')
      expect(() => bus.clear(topic)).toThrow('Notification topic')

    }
  )

  it('rejects a non-function listener', () => {

    const bus = new EventBus()

    expect(() => bus.subscribe('UPDATE', null as never)).toThrow('must be a function')
    expect(bus.listenerCount()).toBe(0)

  })

  it('keeps separate buses isolated', () => {

    const first = new EventBus<Topics>()
    const second = new EventBus<Topics>()
    const observer = vi.fn()

    first.subscribe('UPDATE', observer)
    second.publish('UPDATE', 1)

    expect(observer).not.toHaveBeenCalled()

  })

})
