import {
  validateSimulationEvent,
  type SimulationEvent
} from './SimulationEvent'

import type { EventPayload } from './EventPayload'

import {
  EventBus,
  type EventPublicationResult
} from './EventBus'

import {
  assertEventName,
  assertSynchronousCompletion,
  describeEventError
} from './EventRuntime'

export type DispatchedSimulationEvent = SimulationEvent<EventPayload>

export type EventHandler<TContext> = (
  event: DispatchedSimulationEvent,
  context: TContext
) => void

export type EventDispatchFailureCode =
  | 'HANDLER_NOT_FOUND'
  | 'HANDLER_FAILED'

export interface EventProcessedNotification {

  readonly status: 'PROCESSED'
  readonly event: DispatchedSimulationEvent

}

export interface EventFailedNotification {

  readonly status: 'FAILED'
  readonly event: DispatchedSimulationEvent
  readonly code: EventDispatchFailureCode
  readonly message: string

}

export interface SimulationEventNotifications {

  EVENT_PROCESSED: Readonly<EventProcessedNotification>
  EVENT_FAILED: Readonly<EventFailedNotification>

}

export interface EventDispatchResult extends EventProcessedNotification {

  readonly publication: EventPublicationResult

}

export class EventDispatchError extends Error {

  constructor(
    public readonly code: EventDispatchFailureCode,
    public readonly event: DispatchedSimulationEvent,
    message: string,
    public readonly publication: EventPublicationResult,
    cause?: unknown
  ) {

    super(message, { cause })

    this.name = 'EventDispatchError'

  }

}

/**
 * Single authoritative synchronous handler per event type.
 *
 * The future engine supplies a controlled operational context. Successful
 * dispatch generates an immutable observer notification. Operational
 * failures are notified and thrown, while observer failures remain
 * separate diagnostics. This component does not advance the clock,
 * schedule events by itself, or roll back an unsuccessful handler.
 */
export class EventDispatcher<TContext = undefined> {

  private readonly handlers = new Map<string, EventHandler<TContext>>()

  private dispatching = false

  constructor(
    private readonly bus = new EventBus<SimulationEventNotifications>()
  ) {}

  public getEventBus(): EventBus<SimulationEventNotifications> {

    return this.bus

  }

  public isDispatching(): boolean {

    return this.dispatching

  }

  public register(type: string, handler: EventHandler<TContext>): void {

    this.ensureRegistryMutable()

    assertEventName(type, 'Event handler type')

    if (typeof handler !== 'function') {

      throw new TypeError('Event handler must be a function.')

    }

    if (this.handlers.has(type)) {

      throw new Error(`Handler already registered for event type: ${type}.`)

    }

    this.handlers.set(type, handler)

  }

  public unregister(type: string): boolean {

    this.ensureRegistryMutable()
    assertEventName(type, 'Event handler type')

    return this.handlers.delete(type)

  }

  public hasHandler(type: string): boolean {

    assertEventName(type, 'Event handler type')

    return this.handlers.has(type)

  }

  public size(): number {

    return this.handlers.size

  }

  public getRegisteredTypes(): readonly string[] {

    return Object.freeze([...this.handlers.keys()])

  }

  public clear(): void {

    this.ensureRegistryMutable()

    this.handlers.clear()

  }

  public dispatch(
    input: SimulationEvent,
    context: TContext
  ): Readonly<EventDispatchResult> {

    // Prevent nested execution both from handlers and from presentation
    // observers (including direct publications on the injected bus).
    if (this.dispatching || this.bus.isPublishing()) {

      throw new Error('Reentrant event dispatch is not allowed.')

    }

    this.dispatching = true

    try {

      const event = validateSimulationEvent(input)

      const handler = this.handlers.get(event.type)

      if (!handler) {

        this.fail(
          event,
          'HANDLER_NOT_FOUND',
          `No handler registered for event type: ${event.type}.`
        )

      }

      try {

        const result: unknown = handler(event, context)

        assertSynchronousCompletion(result, 'Event handler')

      } catch (error) {

        this.fail(
          event,
          'HANDLER_FAILED',
          `Handler failed for event ${event.id} (${event.type}): ${describeEventError(error)}`,
          error
        )

      }

      const notification: EventProcessedNotification = Object.freeze({
        status: 'PROCESSED',
        event
      })

      const publication = this.bus.publish('EVENT_PROCESSED', notification)

      return Object.freeze({ ...notification, publication })

    } finally {

      this.dispatching = false

    }

  }

  private fail(
    event: DispatchedSimulationEvent,
    code: EventDispatchFailureCode,
    message: string,
    cause?: unknown
  ): never {

    const notification: EventFailedNotification = Object.freeze({
      status: 'FAILED',
      code,
      message,
      event
    })

    const publication = this.bus.publish('EVENT_FAILED', notification)

    throw new EventDispatchError(code, event, message, publication, cause)

  }

  private ensureRegistryMutable(): void {

    if (this.dispatching || this.bus.isPublishing()) {

      throw new Error('Event handler registry cannot change during dispatch or publication.')

    }

  }

}
