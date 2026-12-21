import {
  assertEventName,
  assertSynchronousCompletion,
  describeEventError
} from './EventRuntime'

export type EventTopic<TTopics extends object> = Extract<keyof TTopics, string>

export type EventListener<TPayload> = (payload: TPayload) => void

export interface EventObserverFailure {

  /** One-based position in the current publication's listener snapshot. */
  readonly listenerIndex: number
  readonly message: string

}

export interface EventPublicationResult {

  readonly topic: string
  readonly attempted: number
  readonly delivered: number
  readonly failed: number
  readonly failures: readonly Readonly<EventObserverFailure>[]

}

interface Subscription {

  readonly invoke: EventListener<unknown>

}

/**
 * Synchronous, typed, in-memory notification bus.
 *
 * Observers run in registration order against a snapshot of the current
 * subscribers. Observer errors are isolated and returned as diagnostics.
 * The bus is not a scheduler or a dispatcher of authoritative operations.
 * Generic payload ownership belongs to the publisher; the dispatcher
 * publishes frozen event notifications.
 */
export class EventBus<TTopics extends object = Record<string, unknown>> {

  private readonly subscriptions = new Map<string, Set<Subscription>>()

  private publishing = false

  public isPublishing(): boolean {

    return this.publishing

  }

  public subscribe<K extends EventTopic<TTopics>>(
    topic: K,
    listener: EventListener<TTopics[K]>
  ): () => boolean {

    assertEventName(topic, 'Notification topic')

    if (typeof listener !== 'function') {

      throw new TypeError('Event listener must be a function.')

    }

    let entries = this.subscriptions.get(topic)

    if (!entries) {

      entries = new Set()
      this.subscriptions.set(topic, entries)

    }

    // Independent registrations even when the same callback is used twice.
    const subscription: Subscription = {
      invoke: payload => listener(payload as TTopics[K])
    }

    const bucket = entries

    bucket.add(subscription)

    return () => {

      const removed = bucket.delete(subscription)

      if (bucket.size === 0 && this.subscriptions.get(topic) === bucket) {

        this.subscriptions.delete(topic)

      }

      return removed

    }

  }

  public publish<K extends EventTopic<TTopics>>(
    topic: K,
    payload: TTopics[K]
  ): EventPublicationResult {

    assertEventName(topic, 'Notification topic')

    if (this.publishing) {

      throw new Error('Reentrant event publication is not allowed.')

    }

    const snapshot = [...(this.subscriptions.get(topic) ?? [])]
    const failures: Readonly<EventObserverFailure>[] = []
    let delivered = 0

    this.publishing = true

    try {

      for (let index = 0; index < snapshot.length; index++) {

        const subscription = snapshot[index]!

        try {

          const result: unknown = subscription.invoke(payload)

          assertSynchronousCompletion(result, 'Event listener')

          delivered++

        } catch (error) {

          failures.push(Object.freeze({
            listenerIndex: index + 1,
            message: describeEventError(error)
          }))

        }

      }

    } finally {

      this.publishing = false

    }

    return Object.freeze({

      topic,
      attempted: snapshot.length,
      delivered,
      failed: failures.length,
      failures: Object.freeze(failures)

    })

  }

  public listenerCount(topic?: EventTopic<TTopics>): number {

    if (topic !== undefined) {

      assertEventName(topic, 'Notification topic')

      return this.subscriptions.get(topic)?.size ?? 0

    }

    let total = 0

    for (const bucket of this.subscriptions.values()) total += bucket.size

    return total

  }

  public clear(topic?: EventTopic<TTopics>): void {

    if (topic !== undefined) {

      assertEventName(topic, 'Notification topic')

      this.subscriptions.get(topic)?.clear()
      this.subscriptions.delete(topic)

      return

    }

    for (const bucket of this.subscriptions.values()) bucket.clear()

    this.subscriptions.clear()

  }

}
