/** Internal helpers for synchronous event execution and diagnostics. */
export function assertEventName(value: unknown, label: string): asserts value is string {

  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    value.trim() !== value
  ) {

    throw new TypeError(`${label} must be a non-empty string without surrounding whitespace.`)

  }

}

/**
 * Guard accidental async handlers/listeners. A native rejected Promise
 * is observed to avoid an unhandled rejection. Asynchronous work already
 * started by a callback cannot be undone; callbacks must be synchronous.
 */
export function assertSynchronousCompletion(result: unknown, label: string): void {

  if (result instanceof Promise) {

    void result.catch(() => {})

    throw new TypeError(`${label} must be synchronous; Promise results are not supported.`)

  }

  if (
    result !== null &&
    (typeof result === 'object' || typeof result === 'function') &&
    typeof (result as { then?: unknown }).then === 'function'
  ) {

    throw new TypeError(`${label} must be synchronous; thenable results are not supported.`)

  }

}

/** Do not let an unusual thrown value disrupt failure reporting. */
export function describeEventError(error: unknown): string {

  try {

    if (error instanceof Error) return String(error.message || error.name)

    return String(error)

  } catch {

    return 'Unknown event error.'

  }

}
