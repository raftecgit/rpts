import { SimulationClock, type SimulationConfig } from '../core'
import { EventDispatcher, type EventHandler } from '../events'
import { assertSynchronousCompletion } from '../events/EventRuntime'
import { EventScheduler } from '../scheduler'
import { EntityManager } from '../entities'
import { ResourceManager } from '../resources'
import { JobManager } from '../jobs'

import type {
  SimulationContext, SimulationSetup, SimulationSetupContext,
  EntityPort, ResourcePort, JobPort
} from './SimulationControllerTypes'

export interface SimulationRuntime {

  readonly clock: SimulationClock
  readonly scheduler: EventScheduler
  readonly dispatcher: EventDispatcher<undefined>
  readonly entities: EntityManager
  readonly resources: ResourceManager
  readonly jobs: JobManager

}

/** Each execution owns fresh managers. No old runtime is reused on reset. */
export function createSimulationRuntime(config: SimulationConfig, maxEventsPerTimestamp: number): SimulationRuntime {

  const clock = new SimulationClock()
  clock.initialize(config.startTimeMs)

  return {
    clock,
    scheduler: new EventScheduler(clock, config, { maxEventsPerTimestamp }),
    dispatcher: new EventDispatcher<undefined>(),
    entities: new EntityManager(clock),
    resources: new ResourceManager(clock),
    jobs: new JobManager(clock)
  }

}

const entityMethods = [
  'register', 'getById', 'has', 'getAll', 'getByType', 'size', 'replaceState', 'remove'
] as const satisfies readonly (keyof EntityPort)[]

const resourceMethods = [
  'register', 'getById', 'getAll', 'size', 'canReserve', 'getReservation',
  'getReservations', 'reserve', 'allocate', 'cancel', 'release', 'setEnabled', 'remove'
] as const satisfies readonly (keyof ResourcePort)[]

const jobMethods = [
  'create', 'getById', 'getAll', 'getByStatus', 'size', 'getQueuedJobs', 'peekNext',
  'getActiveJobForEquipment', 'enqueue', 'setPriority', 'assign', 'start', 'wait',
  'resume', 'complete', 'fail', 'cancel'
] as const satisfies readonly (keyof JobPort)[]

/** Expose only named manager methods, bound to a single synchronous scope. */
function scopedMethods<T extends object, K extends keyof T>(
  target: T, methods: readonly K[], assertActive: () => void
): Readonly<Pick<T, K>> {

  return Object.freeze(Object.fromEntries(methods.map(name => [
    name,
    (...args: unknown[]) => {
      assertActive()
      return Reflect.apply(target[name] as (...args: unknown[]) => unknown, target, args)
    }
  ]))) as Readonly<Pick<T, K>>

}

function createScope(runtime: SimulationRuntime, configuration: SimulationConfig) {

  let active = true

  function assertActive(): void {

    if (!active) throw new Error('Simulation context is no longer active.')

  }

  const context: SimulationContext = Object.freeze({
    configuration,
    entities: scopedMethods(runtime.entities, entityMethods, assertActive),
    resources: scopedMethods(runtime.resources, resourceMethods, assertActive),
    jobs: scopedMethods(runtime.jobs, jobMethods, assertActive),
    getTimeMs: () => {
      assertActive()
      return runtime.clock.getTimeMs()
    },
    schedule: (input: Parameters<SimulationContext['schedule']>[0]) => {
      assertActive()
      return runtime.scheduler.schedule(input)
    },
    scheduleAfter: (...args: Parameters<SimulationContext['scheduleAfter']>) => {
      assertActive()
      return runtime.scheduler.scheduleAfter(...args)
    },
    cancelEvent: (id: string) => {
      assertActive()
      return runtime.scheduler.cancel(id)
    }
  })

  return { context, assertActive, close: () => { active = false } }

}

/** Revoke setup and handler interfaces as soon as the corresponding callback returns. */
export function initializeScenario(
  runtime: SimulationRuntime,
  configuration: SimulationConfig,
  setup: SimulationSetup
): void {

  const scope = createScope(runtime, configuration)

  const context: SimulationSetupContext = Object.freeze({
    ...scope.context,
    registerHandler: (type: string, handler: EventHandler<SimulationContext>) => {
      scope.assertActive()

      if (typeof handler !== 'function') throw new TypeError('Event handler must be a function.')

      runtime.dispatcher.register(type, event => {
        const handlerScope = createScope(runtime, configuration)

        try {
          // Preserve a runtime Promise/thenable return so the dispatcher
          // can reject it. The scope closes before any observer executes.
          return handler(event, handlerScope.context)
        } finally {
          handlerScope.close()
        }
      })
    }
  })

  try {
    const result: unknown = setup(context)
    assertSynchronousCompletion(result, 'Simulation setup')
  } finally {
    scope.close()
  }

}
