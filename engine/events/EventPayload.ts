/** Plain, losslessly JSON-serializable simulation data. */
export type EventPayload =
  | null
  | boolean
  | number
  | string
  | readonly EventPayload[]
  | { readonly [key: string]: EventPayload }

/** Protect typed payloads at compile time as well as at runtime. */
export type ReadonlyEventPayload<T> =
  T extends object ? { readonly [K in keyof T]: ReadonlyEventPayload<T[K]> } : T

/** Bound recursion explicitly; the event root payload has depth zero. */
export const MAX_EVENT_PAYLOAD_DEPTH = 64

/**
 * Detach and recursively freeze a payload, rejecting unsupported values
 * instead of silently changing the event during JSON serialization.
 */
export function cloneEventPayload(input: unknown): EventPayload {

  const ancestors = new Set<object>()

  function clone(value: unknown, depth: number): EventPayload {

    if (depth > MAX_EVENT_PAYLOAD_DEPTH) {

      throw new RangeError('Event payload exceeds maximum nesting depth.')

    }

    if (
      value === null ||
      typeof value === 'boolean' ||
      typeof value === 'string'
    ) {

      return value

    }

    if (typeof value === 'number') {

      if (!Number.isFinite(value)) {

        throw new TypeError('Event payload numbers must be finite.')

      }

      return value === 0 ? 0 : value

    }

    if (typeof value !== 'object') {

      throw new TypeError('Event payload must contain only JSON data.')

    }

    if (ancestors.has(value)) {

      throw new TypeError('Event payload cannot contain circular references.')

    }

    ancestors.add(value)

    try {

      const prototype = Object.getPrototypeOf(value)

      if (Array.isArray(value)) {

        if (prototype !== Array.prototype) {

          throw new TypeError('Event payload arrays must be plain arrays.')

        }

        // Only standard array elements and the length property are allowed.
        const keys = Reflect.ownKeys(value)

        if (keys.length !== value.length + 1) {

          throw new TypeError('Event payload arrays must be dense without extra properties.')

        }

        const result: EventPayload[] = []

        for (let index = 0; index < value.length; index++) {

          const descriptor = Object.getOwnPropertyDescriptor(value, String(index))

          if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) {

            throw new TypeError('Event payload arrays require enumerable data elements.')

          }

          result.push(clone(descriptor.value, depth + 1))

        }

        return Object.freeze(result)

      }

      if (prototype !== Object.prototype && prototype !== null) {

        throw new TypeError('Event payload objects must be plain data objects.')

      }

      const entries: Array<[string, EventPayload]> = []

      for (const key of Reflect.ownKeys(value)) {

        if (typeof key !== 'string') {

          throw new TypeError('Event payload objects must use string keys.')

        }

        const descriptor = Object.getOwnPropertyDescriptor(value, key)

        if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) {

          throw new TypeError('Event payload objects require enumerable data properties.')

        }

        entries.push([key, clone(descriptor.value, depth + 1)])

      }

      // fromEntries creates own data properties even for "__proto__".
      return Object.freeze(Object.fromEntries(entries))

    } finally {

      // Allow shared, non-circular data; clone each occurrence independently.
      ancestors.delete(value)

    }

  }

  return clone(input, 0)

}
