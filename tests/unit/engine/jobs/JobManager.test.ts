import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SimulationClock } from '../../../../engine/core'
import {
  JobManager, JOB_TYPES, JOB_STATUSES, isJobStatus, isKnownJobType,
  type JobRegistration, type JobStatus, type JobQueuePolicy
} from '../../../../engine/jobs'
import { validateJobRegistration } from '../../../../engine/jobs/JobValidation'

const definition = (id = 'JOB-A', priority = 5): JobRegistration => ({
  id, jobType: 'INTERNAL_TRANSPORT', priority,
  containerId: 'CONTAINER-A', sourceLocationId: 'AREA-A', destinationLocationId: 'AREA-B'
})

describe('Job catalog and registration', () => {

  it('provides immutable distinct documented types and statuses', () => {
    expect(JOB_TYPES).toHaveLength(10)
    expect(JOB_STATUSES).toHaveLength(8)
    expect(new Set(JOB_TYPES).size).toBe(10)
    expect(new Set(JOB_STATUSES).size).toBe(8)
    expect(Object.isFrozen(JOB_TYPES)).toBe(true)
    expect(Object.isFrozen(JOB_STATUSES)).toBe(true)
    for (const value of JOB_TYPES) expect(isKnownJobType(value)).toBe(true)
    for (const value of JOB_STATUSES) expect(isJobStatus(value)).toBe(true)
  })

  it.each(['unknown', 'constructor', null, 1])('rejects noncatalog values (%s)', value => {
    expect(isKnownJobType(value)).toBe(false)
    expect(isJobStatus(value)).toBe(false)
  })

  it.each([null, undefined, 1, [], new Date()])('rejects malformed registrations %s', value => {
    expect(() => validateJobRegistration(value)).toThrow(/plain data object/)
  })

  it.each(['id', 'jobType', 'priority'])('requires field %s', key => {
    const input: Record<string, unknown> = { ...definition() }
    delete input[key]
    expect(() => validateJobRegistration(input)).toThrow(/missing required field/)
  })

  it('rejects unknown fields, lifecycle fields, symbols and hidden properties', () => {
    expect(() => validateJobRegistration({ ...definition(), status: 'QUEUED' })).toThrow(/unknown field/)
    expect(() => validateJobRegistration({ ...definition(), assignedEquipmentId: 'E' })).toThrow(/unknown field/)
    expect(() => validateJobRegistration({ ...definition(), [Symbol('extra')]: 1 })).toThrow(/unknown field/)
    const hidden = Object.defineProperty(definition(), 'priority', { enumerable: false })
    expect(() => validateJobRegistration(hidden)).toThrow(/enumerable data property/)
  })

  it('rejects a getter without calling it', () => {
    const get = vi.fn(() => 'JOB-A')
    expect(() => validateJobRegistration(Object.defineProperty(definition(), 'id', { get })))
      .toThrow(/enumerable data property/)
    expect(get).not.toHaveBeenCalled()
  })

  it('accepts optional references, custom types and null-prototype records', () => {
    const input = { id: 'J', jobType: 'CUSTOM', priority: -0 }
    const value = validateJobRegistration(Object.assign(Object.create(null), input))
    expect(value).toEqual({ id: 'J', jobType: 'CUSTOM', priority: 0 })
    expect(Object.is(value.priority, -0)).toBe(false)
    expect(Object.isFrozen(value)).toBe(true)
    expect(validateJobRegistration({ ...input, containerId: undefined })).toEqual(value)
  })

  it.each(['', ' ', ' ID', 'ID ', 1, null])('validates identifiers and optional references (%s)', value => {
    for (const field of ['id', 'jobType', 'containerId', 'sourceLocationId', 'destinationLocationId']) {
      expect(() => validateJobRegistration({ ...definition(), [field]: value })).toThrow(/non-empty string/)
    }
  })

  it.each([0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '0', null])(
    'requires safe integer priority (%s)', value => {
      expect(() => validateJobRegistration({ ...definition(), priority: value })).toThrow(/safe integer/)
    }
  )

})

describe('JobManager', () => {

  let clock: SimulationClock
  let manager: JobManager

  beforeEach(() => {
    clock = new SimulationClock()
    clock.initialize(100)
    manager = new JobManager(clock)
  })

  function enqueue(id = 'JOB-A', priority = 5) {
    manager.create(definition(id, priority))
    return manager.enqueue(id)
  }

  function assign(id = 'JOB-A', equipmentId = 'EQUIPMENT-A') {
    enqueue(id)
    return manager.assign(id, equipmentId)
  }

  function start(id = 'JOB-A', equipmentId = 'EQUIPMENT-A') {
    assign(id, equipmentId)
    return manager.start(id)
  }

  it('requires initialized clock', () => {
    expect(() => new JobManager(new SimulationClock())).toThrow(/not initialized/)
  })

  it('starts with empty immutable queries', () => {
    expect(manager.size()).toBe(0)
    expect(manager.getById('MISSING')).toBeUndefined()
    expect(manager.getActiveJobForEquipment('E-MISSING')).toBeUndefined()
    expect(manager.getAll()).toEqual([])
    expect(manager.peekNext()).toBeUndefined()
    expect(Object.isFrozen(manager.getAll())).toBe(true)
    expect(Object.isFrozen(manager.getByStatus('CREATED'))).toBe(true)
    expect(Object.isFrozen(manager.getQueuedJobs())).toBe(true)
  })

  it('creates detached immutable definitions using logical time', () => {
    const input = { ...definition() }
    clock.advanceBy(20)
    const job = manager.create(input)
    input.priority = 100
    expect(job).toEqual({
      ...definition(), status: 'CREATED', createdAtSimulationTimeMs: 120,
      updatedAtSimulationTimeMs: 120, queuedAtSimulationTimeMs: null,
      assignedAtSimulationTimeMs: null, startedAtSimulationTimeMs: null,
      finishedAtSimulationTimeMs: null, queueSequence: null,
      waitingReason: null, terminalReason: null
    })
    expect(manager.getById(job.id)).toBe(job)
    expect(Object.isFrozen(job)).toBe(true)
    expect(() => { (job as { priority: number }).priority = 9 }).toThrow()
    expect(manager.getByStatus('CREATED')).toEqual([job])
    expect(manager.getQueuedJobs()).toEqual([])
    expect(clock.getTimeMs()).toBe(120)
  })

  it('accepts special IDs, rejects duplicates even for terminal jobs', () => {
    const first = manager.create(definition('__proto__'))
    manager.create(definition('constructor'))
    manager.cancel(first.id, 'not needed')
    expect(() => manager.create(definition(first.id))).toThrow(/already registered/)
    expect(manager.getAll().map(job => job.id)).toEqual(['__proto__', 'constructor'])
    expect(manager.size()).toBe(2)
  })

  it('rejects invalid registration without consuming identity', () => {
    expect(() => manager.create(definition('JOB-A', NaN))).toThrow(/safe integer/)
    expect(manager.size()).toBe(0)
    expect(manager.create(definition()).id).toBe('JOB-A')
  })

  it('orders lower priority first and uses actual enqueue order for equal priorities', () => {
    manager.create(definition('A', 5))
    manager.create(definition('B', 5))
    manager.create(definition('C', -1))
    const b = manager.enqueue('B')
    const a = manager.enqueue('A')
    const c = manager.enqueue('C')
    expect([b.queueSequence, a.queueSequence, c.queueSequence]).toEqual([1, 2, 3])
    expect(manager.getQueuedJobs('FIFO')).toEqual([b, a, c])
    expect(manager.getQueuedJobs('PRIORITY')).toEqual([c, b, a])
    expect(manager.peekNext()).toBe(c)
    expect(manager.peekNext('FIFO')).toBe(b)
    expect(manager.getAll().map(job => job.id)).toEqual(['A', 'B', 'C'])
    expect(manager.getByStatus('QUEUED')).toHaveLength(3)
  })

  it('orders signed safe integer priority boundaries without overflow', () => {
    const low = enqueue('LOW', Number.MAX_SAFE_INTEGER)
    const high = enqueue('HIGH', Number.MIN_SAFE_INTEGER)
    expect(manager.getQueuedJobs()).toEqual([high, low])
  })

  it('changes priority before assignment without altering enqueue order, and preserves old versions', () => {
    manager.create(definition('A', 10))
    clock.advanceBy(10)
    const changed = manager.setPriority('A', -1)
    expect(changed).toMatchObject({ status: 'CREATED', priority: -1, updatedAtSimulationTimeMs: 110 })
    const a = manager.enqueue('A')
    const b = enqueue('B', 0)
    const oldList = manager.getQueuedJobs()
    clock.advanceBy(10)
    const updated = manager.setPriority('A', 1)
    expect(manager.peekNext()).toBe(b)
    expect(manager.getQueuedJobs('FIFO')).toEqual([updated, b])
    expect(updated.queueSequence).toBe(a.queueSequence)
    expect(updated.queuedAtSimulationTimeMs).toBe(a.queuedAtSimulationTimeMs)
    expect(oldList[0]).toBe(a)
    expect(a.priority).toBe(-1)
    clock.advanceBy(10)
    expect(manager.setPriority('A', 1)).toBe(updated)
    expect(() => manager.setPriority('A', NaN)).toThrow(/safe integer/)
    expect(manager.getById('A')).toBe(updated)
    manager.assign('A', 'E')
    expect(() => manager.setPriority('A', 0)).toThrow(/Invalid job transition/)
  })

  it('protects queue sequence exhaustion without mutating a created job', () => {
    const job = manager.create(definition())
    ;(manager as unknown as { queueSequence: number }).queueSequence = Number.MAX_SAFE_INTEGER
    expect(() => manager.enqueue(job.id)).toThrow(/sequence limit/)
    expect(manager.getById(job.id)).toBe(job)
    expect(manager.getQueuedJobs()).toEqual([])
  })

  it('enforces exclusive active assignment while permitting explicit compatible job selection', () => {
    const first = enqueue('A', 1)
    const second = enqueue('B', 0)
    clock.advanceBy(10)
    const assigned = manager.assign(first.id, 'E')
    expect(assigned).toMatchObject({
      status: 'ASSIGNED', assignedEquipmentId: 'E', assignedAtSimulationTimeMs: 110
    })
    expect(manager.getActiveJobForEquipment('E')).toBe(assigned)
    expect(manager.getQueuedJobs()).toEqual([second])
    expect(() => manager.assign(second.id, 'E')).toThrow(/already has an active job/)
    expect(manager.getById(second.id)).toBe(second)
    expect(manager.getQueuedJobs()).toEqual([second])
    manager.start(first.id)
    expect(() => manager.assign(second.id, 'E')).toThrow(/already has an active job/)
    manager.wait(first.id, 'DEMO_WAIT')
    expect(() => manager.assign(second.id, 'E')).toThrow(/already has an active job/)
    manager.resume(first.id)
    manager.complete(first.id)
    expect(manager.getActiveJobForEquipment('E')).toBeUndefined()
    expect(manager.assign(second.id, 'E').status).toBe('ASSIGNED')
  })

  it('keeps creation, queue, assignment, first start and terminal timestamps through wait/resume', () => {
    const created = manager.create(definition())
    clock.advanceBy(10)
    manager.enqueue(created.id)
    clock.advanceBy(10)
    manager.assign(created.id, 'E')
    clock.advanceBy(10)
    const executing = manager.start(created.id)
    clock.advanceBy(10)
    const waiting = manager.wait(created.id, 'DEMO_WAIT')
    expect(waiting).toMatchObject({ status: 'WAITING', waitingReason: 'DEMO_WAIT', startedAtSimulationTimeMs: 130 })
    expect(executing.status).toBe('EXECUTING')
    clock.advanceBy(10)
    const resumed = manager.resume(created.id)
    expect(resumed.waitingReason).toBeNull()
    expect(resumed.startedAtSimulationTimeMs).toBe(130)
    clock.advanceBy(10)
    const completed = manager.complete(created.id)
    expect(completed).toMatchObject({
      status: 'COMPLETED', createdAtSimulationTimeMs: 100,
      queuedAtSimulationTimeMs: 110, assignedAtSimulationTimeMs: 120,
      startedAtSimulationTimeMs: 130, finishedAtSimulationTimeMs: 160,
      updatedAtSimulationTimeMs: 160, assignedEquipmentId: 'E',
      terminalReason: null, waitingReason: null
    })
    expect(manager.getActiveJobForEquipment('E')).toBeUndefined()
    expect(manager.getByStatus('COMPLETED')).toEqual([completed])
  })

  it.each(['EXECUTING', 'WAITING'] as const)('fails a %s job and clears active assignment', status => {
    start()
    if (status === 'WAITING') manager.wait('JOB-A', 'DEMO_WAIT')
    clock.advanceBy(20)
    const failed = manager.fail('JOB-A', 'DEMO_FAILURE')
    expect(failed).toMatchObject({
      status: 'FAILED', terminalReason: 'DEMO_FAILURE', waitingReason: null,
      finishedAtSimulationTimeMs: 120, assignedEquipmentId: 'EQUIPMENT-A'
    })
    expect(manager.getActiveJobForEquipment('EQUIPMENT-A')).toBeUndefined()
  })

  it.each(['CREATED', 'QUEUED', 'ASSIGNED'] as const)('cancels a %s job and clears queue/assignment', status => {
    manager.create(definition())
    if (status !== 'CREATED') manager.enqueue('JOB-A')
    if (status === 'ASSIGNED') manager.assign('JOB-A', 'E')
    clock.advanceBy(10)
    const cancelled = manager.cancel('JOB-A', 'NOT_REQUIRED')
    expect(cancelled).toMatchObject({
      status: 'CANCELLED', terminalReason: 'NOT_REQUIRED', startedAtSimulationTimeMs: null,
      finishedAtSimulationTimeMs: 110
    })
    expect(manager.getQueuedJobs()).toEqual([])
    expect(manager.getActiveJobForEquipment('E')).toBeUndefined()
    expect(manager.getById('JOB-A')).toBe(cancelled)
  })

  it('rejects empty IDs, reasons, policy and status', () => {
    manager.create(definition())
    expect(() => manager.getById('')).toThrow(/Job ID/)
    expect(() => manager.getActiveJobForEquipment(' ')).toThrow(/Equipment ID/)
    expect(() => manager.getQueuedJobs('OTHER' as JobQueuePolicy)).toThrow(/Unknown job queue policy/)
    expect(() => manager.getByStatus('OTHER' as JobStatus)).toThrow(/Unknown job status/)
    expect(() => manager.cancel('JOB-A', '')).toThrow(/Cancellation reason/)
    manager.enqueue('JOB-A')
    expect(() => manager.assign('JOB-A', '')).toThrow(/Equipment ID/)
    manager.assign('JOB-A', 'E')
    manager.start('JOB-A')
    expect(() => manager.wait('JOB-A', '')).toThrow(/Waiting reason/)
    expect(() => manager.fail('JOB-A', '')).toThrow(/Failure reason/)
    expect(manager.getById('JOB-A')?.status).toBe('EXECUTING')
  })

  it('rejects missing jobs and invalid lifecycle transitions atomically', () => {
    expect(() => manager.enqueue('MISSING')).toThrow(/Job not found/)
    const created = manager.create(definition())
    expect(() => manager.assign(created.id, 'E')).toThrow(/Invalid job transition/)
    expect(() => manager.start(created.id)).toThrow(/Invalid job transition/)
    expect(() => manager.complete(created.id)).toThrow(/Invalid job transition/)
    expect(() => manager.fail(created.id, 'FAIL')).toThrow(/Invalid job transition/)
    expect(manager.getById(created.id)).toBe(created)
    manager.enqueue(created.id)
    expect(() => manager.enqueue(created.id)).toThrow(/Invalid job transition/)
    manager.assign(created.id, 'E')
    manager.start(created.id)
    expect(() => manager.cancel(created.id, 'CANCEL')).toThrow(/Invalid job transition/)
    manager.wait(created.id, 'WAIT')
    expect(() => manager.complete(created.id)).toThrow(/Invalid job transition/)
    expect(() => manager.cancel(created.id, 'CANCEL')).toThrow(/Invalid job transition/)
    manager.resume(created.id)
    expect(() => manager.resume(created.id)).toThrow(/Invalid job transition/)
    const completed = manager.complete(created.id)
    for (const action of [
      () => manager.enqueue(created.id), () => manager.assign(created.id, 'E'),
      () => manager.start(created.id), () => manager.wait(created.id, 'WAIT'),
      () => manager.resume(created.id), () => manager.complete(created.id),
      () => manager.fail(created.id, 'FAIL'), () => manager.cancel(created.id, 'CANCEL'),
      () => manager.setPriority(created.id, 1)
    ]) expect(action).toThrow(/Invalid job transition/)
    expect(manager.getById(created.id)).toBe(completed)
  })

  it('serializes snapshots and retains terminal jobs in registration order', () => {
    start('A')
    manager.complete('A')
    manager.create(definition('B'))
    manager.cancel('B', 'NOT_NEEDED')
    expect(JSON.parse(JSON.stringify(manager.getAll()))).toEqual(manager.getAll())
    expect(manager.getAll().map(job => job.status)).toEqual(['COMPLETED', 'CANCELLED'])
  })

  it('detects externally rewound clocks before mutation', () => {
    const job = enqueue()
    clock.advanceBy(10)
    const current = manager.setPriority(job.id, 0)
    clock.reset()
    expect(() => manager.create(definition('B'))).toThrow(/clock moved backward/)
    expect(() => manager.assign(job.id, 'E')).toThrow(/clock moved backward/)
    expect(() => manager.setPriority(job.id, 1)).toThrow(/clock moved backward/)
    expect(() => manager.cancel(job.id, 'CANCEL')).toThrow(/clock moved backward/)
    expect(manager.getById(job.id)).toBe(current)
  })

  it('resets queue sequence, active assignments and all identities only at clock origin', () => {
    assign()
    enqueue('B')
    clock.advanceBy(20)
    expect(() => manager.reset()).toThrow(/scenario origin/)
    expect(manager.size()).toBe(2)
    clock.reset()
    manager.reset()
    manager.reset()
    expect(manager.size()).toBe(0)
    expect(manager.getQueuedJobs()).toEqual([])
    expect(manager.getActiveJobForEquipment('EQUIPMENT-A')).toBeUndefined()
    expect(enqueue().queueSequence).toBe(1)
  })

})
