import type { JobRegistration } from './JobTypes'

const required = ['id', 'jobType', 'priority'] as const
const optional = ['containerId', 'sourceLocationId', 'destinationLocationId'] as const
const allowed = new Set<string>([...required, ...optional])

export function validateJobIdentifier(value: unknown, label: string): string {

  if (typeof value !== 'string' || value.length === 0 || value.trim() !== value) {

    throw new TypeError(`${label} must be a non-empty string without surrounding whitespace.`)

  }

  return value

}

export function validateJobPriority(value: unknown): number {

  if (typeof value !== 'number' || !Number.isSafeInteger(value)) {

    throw new RangeError('Job priority must be a safe integer.')

  }

  return value === 0 ? 0 : value

}

export function validateJobRegistration(input: unknown): Readonly<JobRegistration> {

  if (typeof input !== 'object' || input === null || Array.isArray(input)) {

    throw new TypeError('Job registration must be a plain data object.')

  }

  const prototype = Object.getPrototypeOf(input)

  if (prototype !== Object.prototype && prototype !== null) {

    throw new TypeError('Job registration must be a plain data object.')

  }

  const fields: Record<string, unknown> = Object.create(null)

  for (const key of Reflect.ownKeys(input)) {

    if (typeof key !== 'string' || !allowed.has(key)) {

      throw new TypeError(`Job registration contains unknown field: ${String(key)}.`)

    }

    const descriptor = Object.getOwnPropertyDescriptor(input, key)

    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) {

      throw new TypeError(`Job registration field ${key} must be an enumerable data property.`)

    }

    fields[key] = descriptor.value

  }

  for (const key of required) {

    if (!Object.hasOwn(fields, key)) {

      throw new TypeError(`Job registration missing required field: ${key}.`)

    }

  }

  const references = Object.fromEntries(optional.flatMap(key =>
    fields[key] === undefined ? [] : [[key, validateJobIdentifier(fields[key], key)]]
  ))

  return Object.freeze({
    id: validateJobIdentifier(fields.id, 'Job ID'),
    jobType: validateJobIdentifier(fields.jobType, 'Job type'),
    priority: validateJobPriority(fields.priority),
    ...references
  })

}
