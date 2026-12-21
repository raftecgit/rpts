import type { SimulationClock } from '../core/SimulationClock'
import type { SimulationTimeMs } from '../core/SimulationTypes'

import {
  isJobStatus,
  type JobQueuePolicy,
  type JobRegistration,
  type JobSnapshot,
  type JobStatus
} from './JobTypes'

import {
  validateJobIdentifier,
  validateJobPriority,
  validateJobRegistration
} from './JobValidation'

/**
 * Authoritative virtual job lifecycle for a single scenario.
 * Assignee IDs are reserved within this registry while a job is assigned,
 * executing or waiting. This is not a ResourceManager reservation or
 * a physical equipment controller. Cross-manager consistency belongs
 * to the future simulation controller.
 */
export class JobManager {

  private readonly jobs = new Map<string, JobSnapshot>()

  private readonly queuedIds = new Set<string>()

  private readonly activeAssignments = new Map<string, string>()

  private queueSequence = 0

  private lastMutationTimeMs: SimulationTimeMs

  constructor(private readonly clock: SimulationClock) {

    this.lastMutationTimeMs = clock.getTimeMs()

  }

  public create(input: JobRegistration): JobSnapshot {

    const definition = validateJobRegistration(input)
    const now = this.getMutationTime()

    if (this.jobs.has(definition.id)) {

      throw new Error(`Job ID already registered in this execution: ${definition.id}.`)

    }

    return this.commit({
      ...definition,
      status: 'CREATED',
      createdAtSimulationTimeMs: now,
      updatedAtSimulationTimeMs: now,
      queuedAtSimulationTimeMs: null,
      assignedAtSimulationTimeMs: null,
      startedAtSimulationTimeMs: null,
      finishedAtSimulationTimeMs: null,
      queueSequence: null,
      waitingReason: null,
      terminalReason: null
    })

  }

  public getById(id: string): JobSnapshot | undefined {

    return this.jobs.get(validateJobIdentifier(id, 'Job ID'))

  }

  public getAll(): readonly JobSnapshot[] {

    return Object.freeze([...this.jobs.values()])

  }

  public getByStatus(status: JobStatus): readonly JobSnapshot[] {

    if (!isJobStatus(status)) throw new TypeError('Unknown job status.')

    return Object.freeze([...this.jobs.values()].filter(job => job.status === status))

  }

  public size(): number {

    return this.jobs.size

  }

  /** FIFO uses enqueue sequence. PRIORITY uses lower priority, then FIFO. */
  public getQueuedJobs(policy: JobQueuePolicy = 'PRIORITY'): readonly JobSnapshot[] {

    if (policy !== 'FIFO' && policy !== 'PRIORITY') {

      throw new TypeError('Unknown job queue policy.')

    }

    const pending = [...this.queuedIds].map(id => this.jobs.get(id)!)

    if (policy === 'PRIORITY') {

      pending.sort((a, b) => {
        if (a.priority !== b.priority) return a.priority < b.priority ? -1 : 1
        return a.queueSequence! - b.queueSequence!
      })

    }

    // Set insertion order is enqueue order; priority changes do not alter it.
    return Object.freeze(pending)

  }

  public peekNext(policy: JobQueuePolicy = 'PRIORITY'): JobSnapshot | undefined {

    return this.getQueuedJobs(policy)[0]

  }

  public getActiveJobForEquipment(equipmentId: string): JobSnapshot | undefined {

    const id = this.activeAssignments.get(validateJobIdentifier(equipmentId, 'Equipment ID'))

    return id === undefined ? undefined : this.jobs.get(id)

  }

  public enqueue(id: string): JobSnapshot {

    const current = this.requireStatus(id, ['CREATED'], 'QUEUED')
    const now = this.getMutationTime()

    if (this.queueSequence === Number.MAX_SAFE_INTEGER) {

      throw new RangeError('Job queue sequence limit exceeded.')

    }

    const queueSequence = this.queueSequence + 1

    const next = this.commit({
      ...current, status: 'QUEUED', queueSequence,
      queuedAtSimulationTimeMs: now, updatedAtSimulationTimeMs: now
    })

    this.queuedIds.add(id)
    this.queueSequence = queueSequence

    return next

  }

  /** Explicit priority changes only before assignment; preserve FIFO tie order. */
  public setPriority(id: string, priority: number): JobSnapshot {

    const current = this.requireStatus(id, ['CREATED', 'QUEUED'], 'priority change')
    const value = validateJobPriority(priority)
    const now = this.getMutationTime()

    if (value === current.priority) return current

    return this.commit({ ...current, priority: value, updatedAtSimulationTimeMs: now })

  }

  /** Explicitly select a queued job; the caller decides compatibility/order. */
  public assign(id: string, equipmentId: string): JobSnapshot {

    const current = this.requireStatus(id, ['QUEUED'], 'ASSIGNED')
    const assignee = validateJobIdentifier(equipmentId, 'Equipment ID')
    const now = this.getMutationTime()

    if (this.activeAssignments.has(assignee)) {

      throw new Error(`Equipment already has an active job: ${assignee}.`)

    }

    const next = this.commit({
      ...current, status: 'ASSIGNED', assignedEquipmentId: assignee,
      assignedAtSimulationTimeMs: now, updatedAtSimulationTimeMs: now
    })

    this.queuedIds.delete(id)
    this.activeAssignments.set(assignee, id)

    return next

  }

  public start(id: string): JobSnapshot {

    const current = this.requireStatus(id, ['ASSIGNED'], 'EXECUTING')
    const now = this.getMutationTime()

    return this.commit({
      ...current, status: 'EXECUTING',
      startedAtSimulationTimeMs: now, updatedAtSimulationTimeMs: now
    })

  }

  public wait(id: string, reason: string): JobSnapshot {

    const current = this.requireStatus(id, ['EXECUTING'], 'WAITING')
    const waitingReason = validateJobIdentifier(reason, 'Waiting reason')
    const now = this.getMutationTime()

    return this.commit({ ...current, status: 'WAITING', waitingReason, updatedAtSimulationTimeMs: now })

  }

  public resume(id: string): JobSnapshot {

    const current = this.requireStatus(id, ['WAITING'], 'EXECUTING')
    const now = this.getMutationTime()

    return this.commit({ ...current, status: 'EXECUTING', waitingReason: null, updatedAtSimulationTimeMs: now })

  }

  /**
   * Caller must first confirm successful authoritative domain transitions.
   * The registry only validates lifecycle, not inventory/resource outcomes.
   */
  public complete(id: string): JobSnapshot {

    const current = this.requireStatus(id, ['EXECUTING'], 'COMPLETED')

    return this.finish(current, 'COMPLETED', null)

  }

  /** Fail an executing or waiting job, clearing its active assignment. */
  public fail(id: string, reason: string): JobSnapshot {

    const current = this.requireStatus(id, ['EXECUTING', 'WAITING'], 'FAILED')
    const terminalReason = validateJobIdentifier(reason, 'Failure reason')

    return this.finish(current, 'FAILED', terminalReason)

  }

  /** Cancellation is restricted to jobs whose execution has not started. */
  public cancel(id: string, reason: string): JobSnapshot {

    const current = this.requireStatus(id, ['CREATED', 'QUEUED', 'ASSIGNED'], 'CANCELLED')
    const terminalReason = validateJobIdentifier(reason, 'Cancellation reason')

    return this.finish(current, 'CANCELLED', terminalReason)

  }

  /** Complete reset requires clock at origin; coordinate with other managers. */
  public reset(): void {

    const now = this.clock.getTimeMs()

    if (now !== this.clock.getStartTimeMs()) {

      throw new Error('JobManager reset requires the clock at its scenario origin.')

    }

    this.jobs.clear()
    this.queuedIds.clear()
    this.activeAssignments.clear()
    this.queueSequence = 0
    this.lastMutationTimeMs = now

  }

  private finish(
    current: JobSnapshot,
    status: 'COMPLETED' | 'FAILED' | 'CANCELLED',
    terminalReason: string | null
  ): JobSnapshot {

    const now = this.getMutationTime()

    const next = this.commit({
      ...current, status, waitingReason: null, terminalReason,
      finishedAtSimulationTimeMs: now, updatedAtSimulationTimeMs: now
    })

    this.queuedIds.delete(current.id)

    if (current.assignedEquipmentId !== undefined) {

      this.activeAssignments.delete(current.assignedEquipmentId)

    }

    return next

  }

  private requireStatus(id: string, allowed: readonly JobStatus[], target: string): JobSnapshot {

    const current = this.getById(id)

    if (!current) throw new Error(`Job not found: ${id}.`)

    if (!allowed.includes(current.status)) {

      throw new Error(`Invalid job transition: ${current.status} -> ${target}.`)

    }

    return current

  }

  private getMutationTime(): SimulationTimeMs {

    const now = this.clock.getTimeMs()

    if (now < this.lastMutationTimeMs) {

      throw new Error('Simulation clock moved backward; coordinate the JobManager reset.')

    }

    return now

  }

  private commit(job: JobSnapshot): JobSnapshot {

    const snapshot = Object.freeze(job)

    this.jobs.set(snapshot.id, snapshot)
    this.lastMutationTimeMs = snapshot.updatedAtSimulationTimeMs

    return snapshot

  }

}
