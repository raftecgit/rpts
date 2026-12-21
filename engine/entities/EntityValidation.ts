import { cloneEventPayload } from '../events/EventPayload'

import type { EntityData, EntityRegistration } from './EntityTypes'

const REGISTRATION_FIELDS = ['id', 'entityType', 'configuration', 'state'] as const
const knownFields = new Set<string>(REGISTRATION_FIELDS)

export function validateEntityIdentifier(value: unknown, label: string): string {

  if (typeof value !== 'string' || value.length === 0 || value.trim() !== value) {

    throw new TypeError(`${label} must be a non-empty string without surrounding whitespace.`)

  }

  return value

}

/** Same JSON-only, deeply detached data policy as event payloads.
 * Entity configuration and state each have a record (not scalar/array) root.
 */
export function cloneEntityData(value: unknown, label: string): EntityData {

  if (value === null || typeof value !== 'object' || Array.isArray(value)) {

    throw new TypeError(`${label} must be a plain data object.`)

  }

  // The shared validator rejects non-plain objects, accessors, cycles,
  // unsupported values, excessive depth and non-finite numbers.
  return cloneEventPayload(value) as EntityData

}

export function validateEntityRegistration(input: unknown): Readonly<EntityRegistration> {

  if (typeof input !== 'object' || input === null || Array.isArray(input)) {

    throw new TypeError('Entity registration must be a plain data object.')

  }

  const prototype = Object.getPrototypeOf(input)

  if (prototype !== Object.prototype && prototype !== null) {

    throw new TypeError('Entity registration must be a plain data object.')

  }

  const fields: Record<string, unknown> = Object.create(null)

  for (const key of Reflect.ownKeys(input)) {

    if (typeof key !== 'string' || !knownFields.has(key)) {

      throw new TypeError(`Unknown entity registration field: ${String(key)}.`)

    }

    const descriptor = Object.getOwnPropertyDescriptor(input, key)

    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) {

      throw new TypeError(`Entity registration field ${key} must be an enumerable data property.`)

    }

    fields[key] = descriptor.value

  }

  for (const key of REGISTRATION_FIELDS) {

    if (!Object.hasOwn(fields, key)) {

      throw new TypeError(`Entity registration missing required field: ${key}.`)

    }

  }

  return Object.freeze({
    id: validateEntityIdentifier(fields.id, 'Entity ID'),
    entityType: validateEntityIdentifier(fields.entityType, 'Entity type'),
    configuration: cloneEntityData(fields.configuration, 'Entity configuration'),
    state: cloneEntityData(fields.state, 'Entity state')
  })

}
