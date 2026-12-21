import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SimulationClock } from '../../../../engine/core'
import {
  ResourceManager, ResourceUnavailableError, RESOURCE_TYPES, isKnownResourceType,
  type ResourceRegistration, type ReservationRequest
} from '../../../../engine/resources'
import {
  validateResourceRegistration, validateReservationRequest
} from '../../../../engine/resources/ResourceValidation'

const definition = (id = 'POOL-A', capacity = 3): ResourceRegistration => ({
  id, resourceType: 'SERVICE_POINT', capacity
})

const request = (quantity = 1, resourceId = 'POOL-A'): ReservationRequest => ({
  resourceId, requestingEntityId: 'ENTITY-A', jobId: 'JOB-A', quantity
})

describe('Resource catalog and validation', () => {

  it('provides a frozen distinct catalog and recognizes each known resource type', () => {
    expect(Object.isFrozen(RESOURCE_TYPES)).toBe(true)
    expect(new Set(RESOURCE_TYPES).size).toBe(9)
    for (const type of RESOURCE_TYPES) expect(isKnownResourceType(type)).toBe(true)
  })

  it.each(['custom', 'berth', 'constructor', null, 1])('does not classify %s as known', value => {
    expect(isKnownResourceType(value)).toBe(false)
  })

  it.each([null, undefined, 1, [], new Date()])('rejects malformed envelopes %s', input => {
    expect(() => validateResourceRegistration(input)).toThrow(/plain data object/)
    expect(() => validateReservationRequest(input)).toThrow(/plain data object/)
  })

  it.each(['id', 'resourceType', 'capacity'])('requires resource field %s', field => {
    const input: Record<string, unknown> = { ...definition() }
    delete input[field]
    expect(() => validateResourceRegistration(input)).toThrow(/missing required field/)
  })

  it.each(['resourceId', 'requestingEntityId', 'quantity'])('requires request field %s', field => {
    const input: Record<string, unknown> = { ...request() }
    delete input[field]
    expect(() => validateReservationRequest(input)).toThrow(/missing required field/)
  })

  it('rejects unknown fields, symbols, and caller-supplied lifecycle fields', () => {
    expect(() => validateResourceRegistration({ ...definition(), id2: 'x' })).toThrow(/unknown field/)
    expect(() => validateReservationRequest({ ...request(), status: 'OCCUPIED' })).toThrow(/unknown field/)
    expect(() => validateReservationRequest({ ...request(), [Symbol('extra')]: 1 })).toThrow(/unknown field/)
  })

  it('rejects getters without calling them and rejects nonenumerable fields', () => {
    const getter = vi.fn(() => 5)
    const input = Object.defineProperty(definition(), 'capacity', { get: getter })
    expect(() => validateResourceRegistration(input)).toThrow(/enumerable data property/)
    expect(getter).not.toHaveBeenCalled()
    const hidden = Object.defineProperty(request(), 'quantity', { enumerable: false })
    expect(() => validateReservationRequest(hidden)).toThrow(/enumerable data property/)
  })

  it('accepts null-prototype records and optional job ID', () => {
    expect(validateResourceRegistration(Object.assign(Object.create(null), definition()))).toEqual(definition())
    const noJob = { resourceId: 'POOL-A', requestingEntityId: 'ENTITY-A', quantity: 2 }
    expect(validateReservationRequest(noJob)).toEqual(noJob)
    expect(validateReservationRequest({ ...noJob, jobId: undefined })).toEqual(noJob)
    expect(Object.isFrozen(validateReservationRequest(noJob))).toBe(true)
  })

  it.each(['', '  ', ' ID', 'ID ', 1, null])('validates IDs and types (%s)', value => {
    expect(() => validateResourceRegistration({ ...definition(), id: value })).toThrow(/Resource ID/)
    expect(() => validateResourceRegistration({ ...definition(), resourceType: value })).toThrow(/Resource type/)
    expect(() => validateReservationRequest({ ...request(), resourceId: value })).toThrow(/Resource ID/)
    expect(() => validateReservationRequest({ ...request(), requestingEntityId: value })).toThrow(/Requesting entity ID/)
    expect(() => validateReservationRequest({ ...request(), jobId: value })).toThrow(/Job ID/)
  })

  it.each([0, -1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '1', null])(
    'requires positive safe integer units (%s)', value => {
      expect(() => validateResourceRegistration({ ...definition(), capacity: value })).toThrow(/positive safe integer/)
      expect(() => validateReservationRequest({ ...request(), quantity: value })).toThrow(/positive safe integer/)
    }
  )

})

describe('ResourceManager', () => {

  let clock: SimulationClock
  let manager: ResourceManager

  beforeEach(() => {
    clock = new SimulationClock()
    clock.initialize(100)
    manager = new ResourceManager(clock)
  })

  it('requires initialized clock', () => {
    expect(() => new ResourceManager(new SimulationClock())).toThrow(/not initialized/)
  })

  it('starts with empty frozen results', () => {
    expect(manager.size()).toBe(0)
    expect(manager.getById('MISSING')).toBeUndefined()
    expect(manager.getReservation('MISSING')).toBeUndefined()
    expect(manager.getAll()).toEqual([])
    expect(Object.isFrozen(manager.getAll())).toBe(true)
    expect(Object.isFrozen(manager.getReservations())).toBe(true)
  })

  it('registers with detached immutable capacity and logical timestamps', () => {
    const input = { ...definition() }
    clock.advanceBy(50)
    const resource = manager.register(input)
    input.capacity = 100
    expect(resource).toEqual({
      ...definition(),
      enabled: true, status: 'AVAILABLE',
      reservedCapacity: 0, occupiedCapacity: 0, availableCapacity: 3,
      activeReservationCount: 0,
      createdAtSimulationTimeMs: 150, updatedAtSimulationTimeMs: 150
    })
    expect(manager.getById(resource.id)).toEqual(resource)
    expect(Object.isFrozen(resource)).toBe(true)
    expect(() => { (resource as { capacity: number }).capacity = 99 }).toThrow()
    expect(clock.getTimeMs()).toBe(150)
  })

  it('accepts custom resource types and special string IDs without collisions', () => {
    manager.register({ ...definition('__proto__'), resourceType: 'CUSTOM' })
    manager.register(definition('constructor'))
    expect(manager.getAll().map(resource => resource.id)).toEqual(['__proto__', 'constructor'])
    expect(manager.size()).toBe(2)
  })

  it('rejects duplicate IDs and invalid registration without altering state', () => {
    const resource = manager.register(definition())
    expect(() => manager.register({ ...definition(), capacity: 4 })).toThrow(/already been used/)
    expect(() => manager.register(definition('POOL-B', 0))).toThrow()
    expect(manager.getAll()).toEqual([resource])
    expect(manager.register(definition('POOL-B')).availableCapacity).toBe(3)
  })

  it('reports capacity independently of the aggregate resource status', () => {
    manager.register(definition())
    expect(manager.canReserve('POOL-A', 3)).toBe(true)
    expect(manager.canReserve('POOL-A', 4)).toBe(false)
    manager.reserve(request(1))
    expect(manager.getById('POOL-A')).toMatchObject({ status: 'RESERVED', availableCapacity: 2 })
    expect(manager.canReserve('POOL-A', 2)).toBe(true)
  })

  it('holds exclusive capacity then allocates and releases it with correct logical timestamps', () => {
    const initial = manager.register(definition('POOL-A', 1))
    clock.advanceBy(10)
    const reserved = manager.reserve(request())
    expect(reserved).toEqual({
      ...request(), id: 'reservation-1', status: 'RESERVED',
      createdAtSimulationTimeMs: 110, updatedAtSimulationTimeMs: 110
    })
    expect(manager.getById('POOL-A')).toMatchObject({
      status: 'RESERVED', reservedCapacity: 1, occupiedCapacity: 0,
      availableCapacity: 0, activeReservationCount: 1
    })
    expect(manager.getReservation(reserved.id)).toBe(reserved)
    expect(Object.isFrozen(reserved)).toBe(true)
    expect(initial.availableCapacity).toBe(1)

    clock.advanceBy(10)
    const allocated = manager.allocate(reserved.id)
    expect(allocated).toMatchObject({
      status: 'OCCUPIED', createdAtSimulationTimeMs: 110, updatedAtSimulationTimeMs: 120
    })
    expect(manager.getById('POOL-A')).toMatchObject({
      status: 'OCCUPIED', reservedCapacity: 0, occupiedCapacity: 1, availableCapacity: 0
    })
    expect(reserved.status).toBe('RESERVED')

    clock.advanceBy(10)
    const released = manager.release(allocated.id)
    expect(released).toMatchObject({ status: 'RELEASED', updatedAtSimulationTimeMs: 130 })
    expect(manager.getReservation(released.id)).toBeUndefined()
    expect(manager.getById('POOL-A')).toMatchObject({
      status: 'AVAILABLE', reservedCapacity: 0, occupiedCapacity: 0, availableCapacity: 1,
      activeReservationCount: 0, updatedAtSimulationTimeMs: 130
    })
    expect(manager.getReservations()).toEqual([])
  })

  it('rejects conflicting reservations without consuming sequence numbers or changing counts', () => {
    manager.register(definition())
    const first = manager.reserve(request(2))
    const before = manager.getById('POOL-A')
    try {
      manager.reserve(request(2))
      throw new Error('Unexpected success')
    } catch (error) {
      expect(error).toBeInstanceOf(ResourceUnavailableError)
      expect(error).toMatchObject({
        name: 'ResourceUnavailableError', reason: 'INSUFFICIENT_CAPACITY',
        resourceId: 'POOL-A', requestedCapacity: 2, availableCapacity: 1
      })
    }
    expect(manager.getById('POOL-A')).toEqual(before)
    expect(manager.getReservations()).toEqual([first])
    expect(manager.reserve(request(1)).id).toBe('reservation-2')
  })

  it('supports multiple simultaneous holds, occupancy, cancellation and distinct resources', () => {
    manager.register(definition())
    manager.register(definition('POOL-B', 2))
    const first = manager.reserve(request(2))
    const second = manager.reserve({ ...request(), requestingEntityId: 'ENTITY-B', jobId: 'JOB-B' })
    const third = manager.reserve(request(1, 'POOL-B'))
    expect(manager.getReservations('POOL-A')).toEqual([first, second])
    expect(manager.getReservations('POOL-B')).toEqual([third])
    const oldList = manager.getReservations()
    expect(Object.isFrozen(oldList)).toBe(true)
    expect(Object.isFrozen(manager.getReservations('POOL-A'))).toBe(true)

    const allocated = manager.allocate(first.id)
    expect(manager.getReservations()).toEqual([allocated, second, third])
    expect(oldList[0]).toBe(first)
    expect(manager.getById('POOL-A')).toMatchObject({
      status: 'MIXED', reservedCapacity: 1, occupiedCapacity: 2, availableCapacity: 0
    })
    const cancelled = manager.cancel(second.id)
    expect(cancelled.status).toBe('CANCELLED')
    expect(manager.getById('POOL-A')).toMatchObject({
      status: 'OCCUPIED', occupiedCapacity: 2, availableCapacity: 1
    })
    expect(manager.getReservation(second.id)).toBeUndefined()
    expect(manager.getById('POOL-B')).toMatchObject({ reservedCapacity: 1, availableCapacity: 1 })
    expect(manager.reserve(request()).id).toBe('reservation-4')
  })

  it('supports reservations without a job and detaches mutable inputs', () => {
    manager.register(definition())
    const input = { resourceId: 'POOL-A', requestingEntityId: 'ENTITY-X', quantity: 1 }
    const reservation = manager.reserve(input)
    input.requestingEntityId = 'CHANGED'
    input.quantity = 99
    expect(Object.hasOwn(reservation, 'jobId')).toBe(false)
    expect(reservation.requestingEntityId).toBe('ENTITY-X')
    expect(reservation.quantity).toBe(1)
  })

  it('rejects illegal and repeated transitions atomically', () => {
    manager.register(definition())
    const reserved = manager.reserve(request())
    expect(() => manager.release(reserved.id)).toThrow(/Invalid reservation transition/)
    expect(manager.getReservation(reserved.id)).toBe(reserved)
    const occupied = manager.allocate(reserved.id)
    expect(() => manager.allocate(occupied.id)).toThrow(/Invalid reservation transition/)
    expect(() => manager.cancel(occupied.id)).toThrow(/Invalid reservation transition/)
    expect(manager.getReservation(occupied.id)).toBe(occupied)
    manager.release(occupied.id)
    expect(() => manager.release(occupied.id)).toThrow(/Active reservation not found/)
    expect(() => manager.allocate(occupied.id)).toThrow(/Active reservation not found/)
    expect(() => manager.cancel(occupied.id)).toThrow(/Active reservation not found/)
  })

  it('returns all capacity on cancellation without reusing reservation ID', () => {
    manager.register(definition())
    const first = manager.reserve(request(3))
    expect(manager.cancel(first.id).status).toBe('CANCELLED')
    expect(manager.getById('POOL-A')?.availableCapacity).toBe(3)
    expect(manager.reserve(request(3)).id).toBe('reservation-2')
  })

  it('disables idle resources, rejects requests, and enables them again', () => {
    manager.register(definition())
    clock.advanceBy(10)
    expect(manager.setEnabled('POOL-A', false)).toMatchObject({
      enabled: false, status: 'UNAVAILABLE', availableCapacity: 0, updatedAtSimulationTimeMs: 110
    })
    expect(manager.canReserve('POOL-A', 1)).toBe(false)
    expect(() => manager.reserve(request())).toThrow(ResourceUnavailableError)
    try { manager.reserve(request()) } catch (error) {
      expect(error).toMatchObject({ reason: 'RESOURCE_DISABLED', availableCapacity: 0 })
    }
    clock.advanceBy(10)
    expect(manager.setEnabled('POOL-A', false).updatedAtSimulationTimeMs).toBe(110)
    expect(manager.setEnabled('POOL-A', true)).toMatchObject({
      status: 'AVAILABLE', enabled: true, availableCapacity: 3, updatedAtSimulationTimeMs: 120
    })
    expect(manager.reserve(request()).id).toBe('reservation-1')
  })

  it('rejects disabling or removing resources while reserved or occupied', () => {
    manager.register(definition())
    const reserved = manager.reserve(request())
    for (const phase of ['RESERVED', 'OCCUPIED']) {
      if (phase === 'OCCUPIED') manager.allocate(reserved.id)
      const before = manager.getById('POOL-A')
      expect(() => manager.setEnabled('POOL-A', false)).toThrow(/active reservations/)
      expect(() => manager.remove('POOL-A')).toThrow(/active reservations/)
      expect(manager.getById('POOL-A')).toEqual(before)
      expect(manager.setEnabled('POOL-A', true)).toEqual(before)
    }
    manager.release(reserved.id)
    expect(manager.remove('POOL-A')).toBe(true)
  })

  it('removes idle resources without reusing identity', () => {
    manager.register(definition())
    manager.register(definition('POOL-B'))
    expect(manager.remove('POOL-A')).toBe(true)
    expect(manager.remove('POOL-A')).toBe(false)
    expect(manager.getById('POOL-A')).toBeUndefined()
    expect(manager.size()).toBe(1)
    expect(() => manager.register(definition())).toThrow(/already been used/)
  })

  it('validates lookup IDs, quantities, and enabled flag', () => {
    manager.register(definition())
    expect(() => manager.getById(' ')).toThrow(/Resource ID/)
    expect(() => manager.getReservation(' ')).toThrow(/Reservation ID/)
    expect(() => manager.remove(' ')).toThrow(/Resource ID/)
    expect(() => manager.canReserve('POOL-A', 0)).toThrow(/positive safe integer/)
    expect(() => manager.setEnabled('POOL-A', 1 as unknown as boolean)).toThrow(/must be a boolean/)
    expect(() => manager.reserve(request(0))).toThrow(/positive safe integer/)
  })

  it('rejects actions on unknown resources', () => {
    expect(() => manager.reserve(request())).toThrow(/Resource not found/)
    expect(() => manager.canReserve('MISSING', 1)).toThrow(/Resource not found/)
    expect(() => manager.getReservations('MISSING')).toThrow(/Resource not found/)
    expect(() => manager.setEnabled('MISSING', false)).toThrow(/Resource not found/)
  })

  it('guards the maximum safe capacity without overflow', () => {
    const limit = Number.MAX_SAFE_INTEGER
    manager.register(definition('POOL-A', limit))
    const a = manager.reserve(request(limit - 1))
    const b = manager.reserve(request(1))
    expect(manager.getById('POOL-A')?.availableCapacity).toBe(0)
    expect(() => manager.reserve(request())).toThrow(ResourceUnavailableError)
    manager.allocate(a.id)
    manager.allocate(b.id)
    expect(manager.getById('POOL-A')?.occupiedCapacity).toBe(limit)
    manager.release(a.id)
    manager.release(b.id)
    expect(manager.getById('POOL-A')?.availableCapacity).toBe(limit)
  })

  it('guards reservation sequence exhaustion without mutating capacity', () => {
    manager.register(definition())
    const internal = manager as unknown as { sequence: number }
    internal.sequence = Number.MAX_SAFE_INTEGER
    expect(() => manager.reserve(request())).toThrow(/sequence limit/)
    expect(manager.getReservations()).toEqual([])
    expect(manager.getById('POOL-A')?.availableCapacity).toBe(3)
  })

  it('rejects external clock rewind before mutations', () => {
    manager.register(definition())
    clock.advanceBy(50)
    const reserved = manager.reserve(request())
    clock.reset()
    expect(() => manager.reserve(request())).toThrow(/clock moved backward/)
    expect(() => manager.allocate(reserved.id)).toThrow(/clock moved backward/)
    expect(() => manager.cancel(reserved.id)).toThrow(/clock moved backward/)
    expect(() => manager.register(definition('POOL-B'))).toThrow(/clock moved backward/)
    expect(() => manager.setEnabled('POOL-A', true)).toThrow(/clock moved backward/)
    expect(() => manager.remove('POOL-A')).toThrow(/clock moved backward/)
    expect(manager.getReservation(reserved.id)).toBe(reserved)
  })

  it('requires reset at origin, clears active and retired identities and restarts deterministic sequence', () => {
    manager.register(definition())
    manager.register(definition('POOL-B'))
    manager.remove('POOL-B')
    clock.advanceBy(10)
    manager.reserve(request())
    expect(() => manager.reset()).toThrow(/scenario origin/)
    expect(manager.getReservations()).toHaveLength(1)
    clock.reset()
    manager.reset()
    manager.reset()
    expect(manager.getAll()).toEqual([])
    expect(manager.getReservations()).toEqual([])
    manager.register(definition())
    manager.register(definition('POOL-B'))
    expect(manager.reserve(request()).id).toBe('reservation-1')
    expect(manager.getById('POOL-A')?.updatedAtSimulationTimeMs).toBe(100)
  })

  it('conserves capacity across a deterministic varied sequence of reservations and transitions', () => {
    manager.register(definition('POOL-A', 17))
    let seed = 1234
    let expectedSequence = 0
    for (let i = 0; i < 500; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const active = manager.getReservations()
      const quantity = 1 + ((seed >>> 16) % 6)
      const option = seed % 4
      if (option === 0 || active.length === 0) {
        if (manager.canReserve('POOL-A', quantity)) {
          expect(manager.reserve(request(quantity)).id).toBe(`reservation-${++expectedSequence}`)
        } else {
          expect(() => manager.reserve(request(quantity))).toThrow(ResourceUnavailableError)
        }
      } else {
        const item = active[(seed >>> 8) % active.length]!
        if (item.status === 'OCCUPIED') manager.release(item.id)
        else if (option === 1) manager.allocate(item.id)
        else manager.cancel(item.id)
      }
      clock.advanceBy(1)
      const state = manager.getById('POOL-A')!
      const reservations = manager.getReservations('POOL-A')
      expect(state.reservedCapacity).toBe(reservations.filter(r => r.status === 'RESERVED').reduce((sum, r) => sum + r.quantity, 0))
      expect(state.occupiedCapacity).toBe(reservations.filter(r => r.status === 'OCCUPIED').reduce((sum, r) => sum + r.quantity, 0))
      expect(state.activeReservationCount).toBe(reservations.length)
      expect(state.availableCapacity).toBeGreaterThanOrEqual(0)
      expect(state.reservedCapacity + state.occupiedCapacity + state.availableCapacity).toBe(17)
    }
  })

})
