import { describe, it, expect } from 'vitest'

import { PriorityEventQueue } from '../../../../engine/scheduler'
import { SimulationClock } from '../../../../engine/core'
import type { SimulationEvent } from '../../../../engine/events'

function makeEvent(
  sequence: number,
  simulationTimeMs = sequence,
  priority = 1
): SimulationEvent<{ sequence: number }> {

  return {
    id: `event-${sequence}`,
    type: 'JOB_CREATED',
    simulationTimeMs,
    priority,
    sequence,
    payload: { sequence }
  }

}

/**
 * Independent ordering oracle: do not use the production comparator for
 * the expected result in the heap regression/stress tests.
 */
function referenceOrder(a: SimulationEvent, b: SimulationEvent): number {

  return a.simulationTimeMs - b.simulationTimeMs ||
    a.priority - b.priority ||
    a.sequence - b.sequence

}

function drain(queue: PriorityEventQueue): SimulationEvent[] {

  const events: SimulationEvent[] = []

  while (!queue.isEmpty()) {

    events.push(queue.dequeue()!)

  }

  return events

}

describe('PriorityEventQueue', () => {

  it('starts empty and safely supports empty operations', () => {

    const queue = new PriorityEventQueue()

    expect(queue.size()).toBe(0)
    expect(queue.isEmpty()).toBe(true)
    expect(queue.peek()).toBeUndefined()
    expect(queue.dequeue()).toBeUndefined()
    expect(queue.remove('missing')).toBeUndefined()
    expect(queue.has('missing')).toBe(false)
    expect(queue.getPendingEvents()).toEqual([])

    queue.clear()
    expect(queue.size()).toBe(0)

  })

  it('inserts, inspects and removes a single event', () => {

    const queue = new PriorityEventQueue()
    const input = makeEvent(1)

    const inserted = queue.enqueue(input)

    expect(queue.size()).toBe(1)
    expect(queue.has(input.id)).toBe(true)
    expect(queue.isEmpty()).toBe(false)
    expect(queue.peek()).toBe(inserted)
    expect(queue.peek()).toEqual(input)
    expect(queue.dequeue()).toBe(inserted)
    expect(queue.has(input.id)).toBe(false)
    expect(queue.size()).toBe(0)

  })

  it('does not consume events when peeking repeatedly', () => {

    const queue = new PriorityEventQueue()

    queue.enqueue(makeEvent(1))
    queue.enqueue(makeEvent(2))

    const first = queue.peek()

    expect(queue.peek()).toBe(first)
    expect(queue.size()).toBe(2)

  })

  it('reproduces the event-order example in ADR-005', () => {

    const queue = new PriorityEventQueue()

    queue.enqueue(makeEvent(4, 2_000, 1))
    queue.enqueue(makeEvent(3, 1_000, 5))
    queue.enqueue(makeEvent(2, 1_000, 1))
    queue.enqueue(makeEvent(1, 1_000, 1))

    expect(drain(queue).map(item => item.sequence)).toEqual([1, 2, 3, 4])

  })

  it('orders timestamps ahead of priority even at safe integer boundaries', () => {

    const queue = new PriorityEventQueue()

    queue.enqueue(makeEvent(1, Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER))
    queue.enqueue(makeEvent(2, 0, Number.MAX_SAFE_INTEGER))

    expect(queue.dequeue()?.sequence).toBe(2)
    expect(queue.dequeue()?.sequence).toBe(1)

  })

  it('orders signed integer priorities from lowest to highest', () => {

    const queue = new PriorityEventQueue()

    queue.enqueue(makeEvent(1, 100, 10))
    queue.enqueue(makeEvent(2, 100, -1))
    queue.enqueue(makeEvent(3, 100, 0))

    expect(drain(queue).map(item => item.sequence)).toEqual([2, 3, 1])

  })

  it('uses sequence to decide equal timestamp and priority independent of insertion order', () => {

    const queue = new PriorityEventQueue()

    for (const sequence of [5, 3, 4, 1, 2]) {

      queue.enqueue(makeEvent(sequence, 100, 1))

    }

    expect(drain(queue).map(item => item.sequence)).toEqual([1, 2, 3, 4, 5])

  })

  it('rejects duplicate pending IDs without changing queue contents', () => {

    const queue = new PriorityEventQueue()
    const first = makeEvent(1)

    queue.enqueue(first)

    expect(() => queue.enqueue({ ...makeEvent(2), id: first.id }))
      .toThrow('Duplicate pending event ID')

    expect(queue.getPendingEvents()).toEqual([first])
    expect(queue.size()).toBe(1)
    expect(queue.has('event-2')).toBe(false)

  })

  it('rejects a reused pending sequence even if timestamps and IDs differ', () => {

    const queue = new PriorityEventQueue()

    queue.enqueue(makeEvent(1))

    expect(() => queue.enqueue({
      ...makeEvent(1, 500),
      id: 'another-event'
    })).toThrow('Duplicate pending event sequence')

    expect(queue.size()).toBe(1)
    expect(queue.has('another-event')).toBe(false)

  })

  it('does not retain invalid events or reserve their indexes', () => {

    const queue = new PriorityEventQueue()

    queue.enqueue(makeEvent(1))

    expect(() => queue.enqueue(makeEvent(2, -1))).toThrow('simulationTimeMs')
    expect(() => queue.enqueue({ ...makeEvent(3), payload: new Date() }))
      .toThrow('plain data objects')

    expect(queue.size()).toBe(1)
    expect(queue.has('event-2')).toBe(false)
    expect(queue.has('event-3')).toBe(false)

    queue.enqueue(makeEvent(2))
    expect(drain(queue).map(item => item.sequence)).toEqual([1, 2])

  })

  it('detaches the queued event from caller mutations', () => {

    const queue = new PriorityEventQueue()

    const source = {
      ...makeEvent(1, 100),
      payload: { position: { x: 10 } }
    }

    const inserted = queue.enqueue(source)

    source.simulationTimeMs = 1_000
    source.payload.position.x = 500
    source.id = 'externally-changed'

    expect(queue.peek()).toBe(inserted)
    expect(queue.peek()).toMatchObject({
      id: 'event-1', simulationTimeMs: 100, payload: { position: { x: 10 } }
    })
    expect(Object.isFrozen(inserted)).toBe(true)
    expect(Object.isFrozen(inserted.payload)).toBe(true)
    expect(queue.has('event-1')).toBe(true)
    expect(queue.has('externally-changed')).toBe(false)

  })

  it('returns a sorted frozen inspection snapshot without consuming events', () => {

    const queue = new PriorityEventQueue()
    queue.enqueue(makeEvent(3))
    queue.enqueue(makeEvent(1))
    queue.enqueue(makeEvent(2))

    const snapshot = queue.getPendingEvents()

    expect(snapshot.map(item => item.sequence)).toEqual([1, 2, 3])
    expect(Object.isFrozen(snapshot)).toBe(true)

    queue.dequeue()
    queue.enqueue(makeEvent(4))

    expect(snapshot.map(item => item.sequence)).toEqual([1, 2, 3])
    expect(queue.getPendingEvents().map(item => item.sequence)).toEqual([2, 3, 4])

  })

  it('removes the root directly by ID and repairs the heap', () => {

    const queue = new PriorityEventQueue()

    for (const sequence of [4, 1, 3, 2]) queue.enqueue(makeEvent(sequence))

    expect(queue.remove('event-1')?.sequence).toBe(1)
    expect(queue.has('event-1')).toBe(false)

    expect(drain(queue).map(item => item.sequence)).toEqual([2, 3, 4])

  })

  it('removes a sole event by ID without leaving stale indexes', () => {

    const queue = new PriorityEventQueue()
    queue.enqueue(makeEvent(1))

    expect(queue.remove('event-1')?.id).toBe('event-1')
    expect(queue.remove('event-1')).toBeUndefined()
    expect(queue.isEmpty()).toBe(true)

    queue.enqueue(makeEvent(1))
    expect(queue.size()).toBe(1)

  })

  it('removes a leaf without disturbing the remaining ordering', () => {

    const queue = new PriorityEventQueue()

    for (let number = 1; number <= 7; number++) queue.enqueue(makeEvent(number))

    expect(queue.remove('event-7')?.sequence).toBe(7)
    expect(drain(queue).map(item => item.sequence)).toEqual([1, 2, 3, 4, 5, 6])

  })

  it('sifts a replacement upward after indexed removal', () => {

    const queue = new PriorityEventQueue()

    // Valid heap where removing 7 replaces it with 4 below parent 5.
    for (const sequence of [1, 5, 2, 6, 7, 3, 4]) queue.enqueue(makeEvent(sequence))

    expect(queue.remove('event-7')?.sequence).toBe(7)
    expect(queue.has('event-4')).toBe(true)
    expect(queue.remove('event-4')?.sequence).toBe(4)

    expect(drain(queue).map(item => item.sequence)).toEqual([1, 2, 3, 5, 6])

  })

  it('sifts a replacement downward after indexed removal', () => {

    const queue = new PriorityEventQueue()

    for (let number = 1; number <= 9; number++) queue.enqueue(makeEvent(number))

    expect(queue.remove('event-2')?.sequence).toBe(2)
    expect(queue.remove('event-9')?.sequence).toBe(9)
    expect(drain(queue).map(item => item.sequence)).toEqual([1, 3, 4, 5, 6, 7, 8])

  })

  it('does not change pending events when removing an unknown ID', () => {

    const queue = new PriorityEventQueue()
    queue.enqueue(makeEvent(10))
    queue.enqueue(makeEvent(20))

    const snapshot = queue.getPendingEvents()

    expect(queue.remove('nonexistent')).toBeUndefined()
    expect(queue.getPendingEvents()).toEqual(snapshot)

  })

  it('releases pending ID and sequence indexes after dequeue or removal', () => {

    const queue = new PriorityEventQueue()

    queue.enqueue(makeEvent(1))
    queue.enqueue(makeEvent(2))
    queue.dequeue()
    queue.remove('event-2')

    // Only pending uniqueness is a queue responsibility.
    queue.enqueue(makeEvent(1))
    queue.enqueue(makeEvent(2))

    expect(drain(queue).map(item => item.sequence)).toEqual([1, 2])

  })

  it('clears all pending state and permits reuse after a controlled reset', () => {

    const queue = new PriorityEventQueue()

    queue.enqueue(makeEvent(1))
    queue.enqueue(makeEvent(2))

    queue.clear()

    expect(queue.isEmpty()).toBe(true)
    expect(queue.peek()).toBeUndefined()
    expect(queue.has('event-1')).toBe(false)
    expect(queue.has('event-2')).toBe(false)
    expect(queue.getPendingEvents()).toEqual([])

    queue.enqueue(makeEvent(2))
    queue.enqueue(makeEvent(1))

    expect(drain(queue).map(item => item.sequence)).toEqual([1, 2])

  })

  it('accepts new earlier pending events after another event is consumed', () => {

    const queue = new PriorityEventQueue()

    queue.enqueue(makeEvent(1, 100))
    queue.enqueue(makeEvent(3, 300))

    expect(queue.dequeue()?.sequence).toBe(1)

    // Simulates scheduling a new event during a future handler.
    queue.enqueue(makeEvent(2, 200))
    expect(drain(queue).map(item => item.sequence)).toEqual([2, 3])

  })

  it('does not advance or reset the authoritative clock by itself', () => {

    const clock = new SimulationClock()
    clock.initialize(100)

    const queue = new PriorityEventQueue()
    queue.enqueue(makeEvent(1, 500))
    queue.dequeue()
    queue.clear()

    expect(clock.getTimeMs()).toBe(100)

  })

  it('keeps independent queue instances isolated', () => {

    const first = new PriorityEventQueue()
    const second = new PriorityEventQueue()

    first.enqueue(makeEvent(1, 100))
    second.enqueue(makeEvent(1, 500))
    first.clear()

    expect(first.isEmpty()).toBe(true)
    expect(second.size()).toBe(1)
    expect(second.peek()?.simulationTimeMs).toBe(500)

  })

  it('matches an independent sorted reference after mixed deterministic operations', () => {

    const queue = new PriorityEventQueue()
    const reference = new Map<string, SimulationEvent>()

    let sequence = 1
    let seed = 12345

    function random(): number {

      seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0
      return seed

    }

    for (let step = 0; step < 2_000; step++) {

      const operation = random() % 5

      if (operation < 3 || reference.size === 0) {

        const item = makeEvent(sequence++, random() % 200, (random() % 9) - 4)
        reference.set(item.id, item)
        queue.enqueue(item)

      } else if (operation === 3) {

        const keys = [...reference.keys()]
        const id = keys[random() % keys.length]!

        expect(queue.remove(id)).toEqual(reference.get(id))
        reference.delete(id)

      } else {

        const expected = [...reference.values()].sort(referenceOrder)[0]!
        expect(queue.dequeue()).toEqual(expected)
        reference.delete(expected.id)

      }

      expect(queue.size()).toBe(reference.size)
      expect(queue.peek()).toEqual([...reference.values()].sort(referenceOrder)[0])

    }

    expect(drain(queue)).toEqual([...reference.values()].sort(referenceOrder))
    expect(queue.isEmpty()).toBe(true)

  })

  it('orders 10,000 events with equal timestamps, multiple priorities and indexed cancellation', () => {

    const queue = new PriorityEventQueue()

    const events = Array.from({ length: 10_000 }, (_, index) => {

      const sequence = 10_000 - index
      return makeEvent(sequence, (sequence * 97) % 100, (sequence % 11) - 5)

    })

    for (const item of events) queue.enqueue(item)

    expect(queue.size()).toBe(10_000)

    const cancelled = new Set(
      events.filter(item => item.sequence % 7 === 0).map(item => item.id)
    )

    for (const id of cancelled) {

      expect(queue.remove(id)?.id).toBe(id)
      expect(queue.has(id)).toBe(false)

    }

    const expected = events.filter(item => !cancelled.has(item.id)).sort(referenceOrder)

    expect(queue.size()).toBe(expected.length)
    expect(queue.getPendingEvents()).toEqual(expected)

    const actual = drain(queue)

    expect(actual).toEqual(expected)
    expect(queue.size()).toBe(0)
    expect(queue.dequeue()).toBeUndefined()

  })

})
