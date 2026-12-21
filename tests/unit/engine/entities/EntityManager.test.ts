import { beforeEach, describe, expect, it, vi } from 'vitest'

import { SimulationClock } from '../../../../engine/core'
import {
  ENTITY_TYPES,
  EntityManager,
  isKnownEntityType,
  type EntityRegistration,
  type EntitySnapshot,
  type EntityData
} from '../../../../engine/entities'

import { validateEntityRegistration } from '../../../../engine/entities/EntityValidation'

function createInput(id = 'CTR-01', entityType = 'CONTAINER'): EntityRegistration {

  return {
    id,
    entityType,
    configuration: { lengthMeters: 12.192, references: ['LINE-01'] },
    state: { status: 'INVENTORY', location: { blockId: 'A01', tier: 1 } }
  }

}

describe('Entity type catalog', () => {

  it('lists the fifteen documented entity types without duplicates', () => {
    expect(ENTITY_TYPES).toHaveLength(15)
    expect(new Set(ENTITY_TYPES).size).toBe(15)
    expect(ENTITY_TYPES).toContain('STS')
    expect(ENTITY_TYPES).toContain('RTG')
    expect(ENTITY_TYPES).toContain('YARD_SLOT')
    expect(Object.isFrozen(ENTITY_TYPES)).toBe(true)
    for (const type of ENTITY_TYPES) expect(isKnownEntityType(type)).toBe(true)
  })

  it.each(['UNKNOWN', 'container', 'toString', undefined, null, 1])(
    'does not classify %s as a known type', value => {
      expect(isKnownEntityType(value)).toBe(false)
    }
  )

})

describe('Entity registration validation', () => {

  it.each([null, undefined, 1, [], new Date()])(
    'rejects a malformed registration %s', input => {
      expect(() => validateEntityRegistration(input)).toThrow(/plain data object/)
    }
  )

  it('supports a null-prototype registration record', () => {
    expect(validateEntityRegistration(Object.assign(Object.create(null), createInput())))
      .toEqual(createInput())
  })

  it.each(['id', 'entityType', 'configuration', 'state'] as const)(
    'requires %s', field => {
      const input: Record<string, unknown> = { ...createInput() }
      delete input[field]
      expect(() => validateEntityRegistration(input)).toThrow(/missing required field/)
    }
  )

  it.each(['revision', 'createdAtSimulationTimeMs', 'unexpected'])(
    'rejects caller-owned extra field %s', field => {
      expect(() => validateEntityRegistration({ ...createInput(), [field]: 0 }))
        .toThrow(/Unknown entity registration field/)
    }
  )

  it('rejects symbols and nonenumerable fields', () => {
    expect(() => validateEntityRegistration({ ...createInput(), [Symbol('extra')]: 1 }))
      .toThrow(/Unknown entity registration field/)
    const hidden = Object.defineProperty(createInput(), 'state', { enumerable: false })
    expect(() => validateEntityRegistration(hidden)).toThrow(/enumerable data property/)
  })

  it('rejects getters without invoking them', () => {
    const getter = vi.fn(() => 'CTR-01')
    const input = Object.defineProperty(createInput(), 'id', { get: getter })
    expect(() => validateEntityRegistration(input)).toThrow(/enumerable data property/)
    expect(getter).not.toHaveBeenCalled()
  })

  it.each(['', '  ', ' CTR-01', 'CTR-01 ', 1, null, undefined])(
    'rejects invalid identifiers %s', value => {
      expect(() => validateEntityRegistration({ ...createInput(), id: value }))
        .toThrow(/Entity ID/)
      expect(() => validateEntityRegistration({ ...createInput(), entityType: value }))
        .toThrow(/Entity type/)
    }
  )

  it.each([null, [], 5, 'value', undefined])(
    'requires record roots for configuration and state (%s)', value => {
      expect(() => validateEntityRegistration({ ...createInput(), configuration: value }))
        .toThrow(/Entity configuration/)
      expect(() => validateEntityRegistration({ ...createInput(), state: value }))
        .toThrow(/Entity state/)
    }
  )

  it.each([
    { value: Infinity },
    { value: NaN },
    { value: undefined },
    { value: new Date() },
    { value: () => 1 },
    { value: BigInt(1) }
  ])('rejects unsupported nested data (%s)', state => {
    expect(() => validateEntityRegistration({ ...createInput(), state })).toThrow()
  })

  it('rejects circular state and getters in nested records', () => {
    const state: Record<string, unknown> = {}
    state.self = state
    expect(() => validateEntityRegistration({ ...createInput(), state })).toThrow(/circular/)
    const getter = vi.fn(() => 1)
    const nested = { value: Object.defineProperty({}, 'x', { get: getter, enumerable: true }) }
    expect(() => validateEntityRegistration({ ...createInput(), state: nested })).toThrow()
    expect(getter).not.toHaveBeenCalled()
  })

  it('accepts JSON-safe special keys as data, not prototype changes', () => {
    const state = JSON.parse('{"__proto__":{"marker":1},"constructor":"value"}')
    const entity = validateEntityRegistration({ ...createInput(), state })
    expect(Object.hasOwn(entity.state, '__proto__')).toBe(true)
    expect(entity.state['__proto__']).toEqual({ marker: 1 })
    expect(Object.getPrototypeOf(entity.state)).toBe(Object.prototype)
  })

})

describe('EntityManager', () => {

  let clock: SimulationClock
  let manager: EntityManager

  beforeEach(() => {
    clock = new SimulationClock()
    clock.initialize(100)
    manager = new EntityManager(clock)
  })

  it('requires an initialized logical clock', () => {
    expect(() => new EntityManager(new SimulationClock())).toThrow(/not initialized/)
  })

  it('starts empty with immutable query results', () => {
    expect(manager.size()).toBe(0)
    expect(manager.size('CONTAINER')).toBe(0)
    expect(manager.getById('missing')).toBeUndefined()
    expect(manager.has('missing')).toBe(false)
    expect(manager.getAll()).toEqual([])
    expect(Object.isFrozen(manager.getAll())).toBe(true)
    expect(Object.isFrozen(manager.getByType('MISSING'))).toBe(true)
  })

  it('assigns authoritative timestamps and initial revision', () => {
    clock.advanceBy(50)
    const entity = manager.register(createInput())
    expect(entity).toEqual({
      ...createInput(),
      createdAtSimulationTimeMs: 150,
      updatedAtSimulationTimeMs: 150,
      revision: 0
    })
    expect(manager.has(entity.id)).toBe(true)
    expect(manager.getById(entity.id)).toBe(entity)
    expect(clock.getTimeMs()).toBe(150)
  })

  it('allows custom types and indexes special string IDs safely', () => {
    manager.register(createInput('__proto__', 'CUSTOM'))
    manager.register(createInput('constructor', 'CUSTOM'))
    expect(manager.getByType('CUSTOM').map(item => item.id)).toEqual(['__proto__', 'constructor'])
    expect(manager.size('CUSTOM')).toBe(2)
  })

  it('indexes all documented types and preserves global registration order', () => {
    for (const [i, type] of ENTITY_TYPES.entries()) {
      manager.register(createInput(`entity-${i}`, type))
    }
    expect(manager.size()).toBe(15)
    expect(manager.getAll().map(item => item.entityType)).toEqual(ENTITY_TYPES)
    for (const type of ENTITY_TYPES) expect(manager.getByType(type)).toHaveLength(1)
  })

  it('rejects duplicate IDs across types without changing either index', () => {
    const original = manager.register(createInput())
    expect(() => manager.register(createInput(original.id, 'VESSEL'))).toThrow(/already been used/)
    expect(manager.getAll()).toEqual([original])
    expect(manager.size('VESSEL')).toBe(0)
  })

  it('does not consume an ID after rejected registration', () => {
    expect(() => manager.register({ ...createInput(), state: { value: NaN } })).toThrow()
    expect(manager.size()).toBe(0)
    expect(manager.register(createInput()).revision).toBe(0)
  })

  it('deeply detaches and freezes initial configuration and state', () => {
    const input = {
      id: 'TRUCK-01',
      entityType: 'TRUCK',
      configuration: { dimensions: { length: 12 }, labels: ['DEMO'] },
      state: { position: { x: 0 }, jobs: ['JOB-01'] }
    }
    const entity = manager.register(input)
    input.configuration.dimensions.length = 99
    input.configuration.labels.push('CHANGED')
    input.state.position.x = 10
    input.state.jobs.length = 0
    expect(entity.configuration).toEqual({ dimensions: { length: 12 }, labels: ['DEMO'] })
    expect(entity.state).toEqual({ position: { x: 0 }, jobs: ['JOB-01'] })
    expect(Object.isFrozen(entity)).toBe(true)
    expect(Object.isFrozen(entity.configuration)).toBe(true)
    expect(Object.isFrozen(entity.configuration['dimensions'])).toBe(true)
    expect(Object.isFrozen(entity.configuration['labels'])).toBe(true)
    expect(Object.isFrozen(entity.state)).toBe(true)
    expect(Object.isFrozen(entity.state['position'])).toBe(true)
    expect(Object.isFrozen(entity.state['jobs'])).toBe(true)
    expect(() => { (entity as { revision: number }).revision = 99 }).toThrow()
  })

  it('returns consistent immutable current snapshots after complete state replacement', () => {
    const old = manager.register(createInput())
    manager.register(createInput('CTR-02'))
    const previousList = manager.getAll()
    clock.advanceBy(100)
    const replacement = { location: { blockId: 'B01' } }
    const current = manager.replaceState(old.id, replacement, old.revision)
    replacement.location.blockId = 'CHANGED'
    expect(current.state).toEqual({ location: { blockId: 'B01' } })
    expect(old.state['status']).toBe('INVENTORY')
    expect(current.configuration).toBe(old.configuration)
    expect(current.createdAtSimulationTimeMs).toBe(100)
    expect(current.updatedAtSimulationTimeMs).toBe(200)
    expect(current.revision).toBe(1)
    expect(manager.getById(old.id)).toBe(current)
    expect(manager.getByType('CONTAINER')[0]).toBe(current)
    expect(previousList[0]).toBe(old)
    expect(Object.isFrozen(previousList)).toBe(true)
    expect(Object.isFrozen(current.state['location'])).toBe(true)
    expect(manager.getAll().map(item => item.id)).toEqual(['CTR-01', 'CTR-02'])
  })

  it('increments revision even if logical timestamp or state does not change', () => {
    const original = manager.register(createInput())
    const first = manager.replaceState(original.id, {})
    const second = manager.replaceState(original.id, {}, 1)
    expect(second.revision).toBe(2)
    expect(second.updatedAtSimulationTimeMs).toBe(first.updatedAtSimulationTimeMs)
  })

  it('rejects a stale revision without replacing a state', () => {
    const original = manager.register(createInput())
    const current = manager.replaceState(original.id, {}, 0)
    expect(() => manager.replaceState(original.id, { bad: true }, 0)).toThrow(/revision conflict/)
    expect(manager.getById(original.id)).toBe(current)
  })

  it.each([-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '0', null])(
    'rejects an invalid expected revision %s', revision => {
      const original = manager.register(createInput())
      expect(() => manager.replaceState(original.id, {}, revision as number))
        .toThrow(/non-negative safe integer/)
      expect(manager.getById(original.id)).toBe(original)
    }
  )

  it('guards revision overflow without committing', () => {
    const entity = manager.register(createInput())
    // Inject an otherwise impractical numeric boundary in the unit test.
    const boundary = Object.freeze({ ...entity, revision: Number.MAX_SAFE_INTEGER })
    const internal = manager as unknown as { entities: Map<string, EntitySnapshot> }
    internal.entities.set(entity.id, boundary)
    expect(() => manager.replaceState(entity.id, {})).toThrow(/revision limit/)
    expect(manager.getById(entity.id)).toBe(boundary)
  })

  it('rejects invalid replacement data without committing', () => {
    const original = manager.register(createInput())
    for (const invalid of [null, [], { value: NaN }]) {
      expect(() => manager.replaceState(original.id, invalid as EntityData)).toThrow()
      expect(manager.getById(original.id)).toBe(original)
    }
  })

  it('rejects missing entities and invalid lookup names', () => {
    expect(() => manager.replaceState('missing', {})).toThrow(/not found/)
    expect(() => manager.getById('')).toThrow(/Entity ID/)
    expect(() => manager.has('')).toThrow(/Entity ID/)
    expect(() => manager.remove('')).toThrow(/Entity ID/)
    expect(() => manager.getByType(' RTG')).toThrow(/Entity type/)
    expect(() => manager.size(' RTG')).toThrow(/Entity type/)
  })

  it('removes entities from both indexes without reusing their IDs', () => {
    const first = manager.register(createInput('CTR-01'))
    const second = manager.register(createInput('CTR-02'))
    const vessel = manager.register(createInput('V-01', 'VESSEL'))
    expect(manager.remove(first.id)).toBe(true)
    expect(manager.remove(first.id)).toBe(false)
    expect(manager.getByType('CONTAINER')).toEqual([second])
    expect(manager.size()).toBe(2)
    expect(manager.has(first.id)).toBe(false)
    expect(() => manager.register(createInput(first.id, 'RTG'))).toThrow(/already been used/)
    expect(manager.remove(second.id)).toBe(true)
    expect(manager.getByType('CONTAINER')).toEqual([])
    expect(manager.getAll()).toEqual([vessel])
    expect(manager.register(createInput('CTR-03')).entityType).toBe('CONTAINER')
  })

  it('returns false for a missing ID without changing any entities', () => {
    const item = manager.register(createInput())
    expect(manager.remove('missing')).toBe(false)
    expect(manager.getAll()).toEqual([item])
  })

  it('detects an external clock rewind before mutations', () => {
    const item = manager.register(createInput())
    clock.advanceBy(50)
    manager.replaceState(item.id, { status: 'CHANGED' })
    clock.reset()
    expect(() => manager.register(createInput('NEW'))).toThrow(/clock moved backward/)
    expect(() => manager.replaceState(item.id, {})).toThrow(/clock moved backward/)
    expect(() => manager.remove(item.id)).toThrow(/clock moved backward/)
    expect(manager.getById(item.id)?.revision).toBe(1)
  })

  it('requires a coordinated clock reset before clearing a non-origin execution', () => {
    const item = manager.register(createInput())
    clock.advanceBy(50)
    expect(() => manager.reset()).toThrow(/scenario origin/)
    expect(manager.getById(item.id)).toBe(item)
    expect(clock.getTimeMs()).toBe(150)
    clock.reset()
    manager.reset()
    expect(manager.getAll()).toEqual([])
    expect(manager.size('CONTAINER')).toBe(0)
    expect(manager.register(createInput()).createdAtSimulationTimeMs).toBe(100)
  })

  it('resets removed identities and supports repeated reset at the origin', () => {
    const original = manager.register(createInput())
    manager.remove(original.id)
    manager.reset()
    manager.reset()
    expect(manager.register(createInput())).toEqual(original)
  })

  it('produces JSON-serializable snapshots without graphical references', () => {
    manager.register(createInput())
    const json = JSON.stringify(manager.getAll())
    expect(JSON.parse(json)).toEqual(manager.getAll())
  })

})
