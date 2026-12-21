import type { ReservationRequest, ResourceRegistration } from './ResourceTypes'

function readRecord(
  input: unknown,
  label: string,
  required: readonly string[],
  optional: readonly string[] = []
): Record<string, unknown> {

  if (typeof input !== 'object' || input === null || Array.isArray(input)) {

    throw new TypeError(`${label} must be a plain data object.`)

  }

  const prototype = Object.getPrototypeOf(input)

  if (prototype !== Object.prototype && prototype !== null) {

    throw new TypeError(`${label} must be a plain data object.`)

  }

  const allowed = new Set([...required, ...optional])
  const result: Record<string, unknown> = Object.create(null)

  for (const key of Reflect.ownKeys(input)) {

    if (typeof key !== 'string' || !allowed.has(key)) {

      throw new TypeError(`${label} contains unknown field: ${String(key)}.`)

    }

    const descriptor = Object.getOwnPropertyDescriptor(input, key)

    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) {

      throw new TypeError(`${label} field ${key} must be an enumerable data property.`)

    }

    result[key] = descriptor.value

  }

  for (const key of required) {

    if (!Object.hasOwn(result, key)) {

      throw new TypeError(`${label} missing required field: ${key}.`)

    }

  }

  return result

}

export function validateResourceIdentifier(value: unknown, label: string): string {

  if (typeof value !== 'string' || value.length === 0 || value.trim() !== value) {

    throw new TypeError(`${label} must be a non-empty string without surrounding whitespace.`)

  }

  return value

}

export function validateCapacity(value: unknown, label: string): number {

  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {

    throw new RangeError(`${label} must be a positive safe integer.`)

  }

  return value

}

export function validateResourceRegistration(input: unknown): Readonly<ResourceRegistration> {

  const fields = readRecord(input, 'Resource registration', ['id', 'resourceType', 'capacity'])

  return Object.freeze({
    id: validateResourceIdentifier(fields.id, 'Resource ID'),
    resourceType: validateResourceIdentifier(fields.resourceType, 'Resource type'),
    capacity: validateCapacity(fields.capacity, 'Resource capacity')
  })

}

export function validateReservationRequest(input: unknown): Readonly<ReservationRequest> {

  const fields = readRecord(input, 'Reservation request',
    ['resourceId', 'requestingEntityId', 'quantity'], ['jobId'])

  const jobId = fields.jobId === undefined
    ? undefined
    : validateResourceIdentifier(fields.jobId, 'Job ID')

  return Object.freeze({
    resourceId: validateResourceIdentifier(fields.resourceId, 'Resource ID'),
    requestingEntityId: validateResourceIdentifier(fields.requestingEntityId, 'Requesting entity ID'),
    ...(jobId === undefined ? {} : { jobId }),
    quantity: validateCapacity(fields.quantity, 'Requested capacity')
  })

}
