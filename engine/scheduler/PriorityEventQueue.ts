import {
  compareSimulationEvents,
  validateSimulationEvent,
  type EventPayload,
  type SimulationEvent
} from '../events'

/**
 * A pending event has already been validated and recursively frozen.
 * The queue owns an independent copy of the input envelope and payload.
 */
export type QueuedSimulationEvent = SimulationEvent<EventPayload>

/**
 * Deterministic binary min-heap with indexed removal by event ID.
 *
 * Ordering: simulation time, priority (lower first), sequence.
 * Heap insertion/removal is O(log n), peek/size is O(1), and indexed
 * cancellation is O(log n) after an expected O(1) map lookup.
 * Enqueue also validates/clones the input payload (O(payload size)).
 *
 * The future scheduler, not this queue, owns global sequence generation,
 * scenario horizons, clock-relative eligibility and event execution.
 */
export class PriorityEventQueue {

  private readonly heap: QueuedSimulationEvent[] = []

  private readonly indexById = new Map<string, number>()

  private readonly pendingSequences = new Set<number>()

  public size(): number {

    return this.heap.length

  }

  public isEmpty(): boolean {

    return this.heap.length === 0

  }

  public has(eventId: string): boolean {

    return this.indexById.has(eventId)

  }

  public peek(): QueuedSimulationEvent | undefined {

    return this.heap[0]

  }

  /** Validate before mutating the heap or its indexes. */
  public enqueue(input: SimulationEvent): QueuedSimulationEvent {

    const event = validateSimulationEvent(input)

    if (this.indexById.has(event.id)) {

      throw new Error(`Duplicate pending event ID: ${event.id}.`)

    }

    if (this.pendingSequences.has(event.sequence)) {

      throw new Error(`Duplicate pending event sequence: ${event.sequence}.`)

    }

    const index = this.heap.length

    this.heap.push(event)
    this.indexById.set(event.id, index)
    this.pendingSequences.add(event.sequence)

    this.siftUp(index)

    return event

  }

  /** Remove and return the next event, without advancing the clock. */
  public dequeue(): QueuedSimulationEvent | undefined {

    if (this.isEmpty()) return undefined

    return this.removeAt(0)

  }

  /**
   * Remove a pending event by ID, returning undefined if it is absent.
   * The scheduler will expose this operation as cancellation.
   */
  public remove(eventId: string): QueuedSimulationEvent | undefined {

    const index = this.indexById.get(eventId)

    if (index === undefined) return undefined

    return this.removeAt(index)

  }

  /**
   * Return a sorted, immutable observation without changing the heap.
   * O(n log n) sorting is intended for inspection, not every processed event.
   */
  public getPendingEvents(): readonly QueuedSimulationEvent[] {

    return Object.freeze([...this.heap].sort(compareSimulationEvents))

  }

  public clear(): void {

    this.heap.length = 0

    this.indexById.clear()

    this.pendingSequences.clear()

  }

  /**
   * Remove an existing node and restore both the heap and ID index.
   * Replacing a non-root node can require movement in either direction.
   */
  private removeAt(index: number): QueuedSimulationEvent {

    const removed = this.heap[index]!
    const last = this.heap.pop()!

    this.indexById.delete(removed.id)
    this.pendingSequences.delete(removed.sequence)

    // If the removed event was the last element, no replacement is needed.
    if (index === this.heap.length) return removed

    this.heap[index] = last
    this.indexById.set(last.id, index)

    if (
      index > 0 &&
      compareSimulationEvents(last, this.heap[this.parentIndex(index)]!) < 0
    ) {

      this.siftUp(index)

    } else {

      this.siftDown(index)

    }

    return removed

  }

  private parentIndex(index: number): number {

    return Math.floor((index - 1) / 2)

  }

  private siftUp(startIndex: number): void {

    let index = startIndex

    while (index > 0) {

      const parent = this.parentIndex(index)

      if (compareSimulationEvents(this.heap[index]!, this.heap[parent]!) >= 0) {

        break

      }

      this.swap(index, parent)

      index = parent

    }

  }

  private siftDown(startIndex: number): void {

    let index = startIndex

    while (true) {

      const left = 2 * index + 1
      const right = left + 1

      if (left >= this.heap.length) break

      let smallest = left

      if (
        right < this.heap.length &&
        compareSimulationEvents(this.heap[right]!, this.heap[left]!) < 0
      ) {

        smallest = right

      }

      if (compareSimulationEvents(this.heap[smallest]!, this.heap[index]!) >= 0) {

        break

      }

      this.swap(index, smallest)

      index = smallest

    }

  }

  private swap(firstIndex: number, secondIndex: number): void {

    const first = this.heap[firstIndex]!
    const second = this.heap[secondIndex]!

    this.heap[firstIndex] = second
    this.heap[secondIndex] = first

    this.indexById.set(first.id, secondIndex)
    this.indexById.set(second.id, firstIndex)

  }

}
