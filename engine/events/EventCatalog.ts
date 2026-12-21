/**
 * Initial version-controlled vocabulary based on ADR-005, section 13,
 * and the event categories in Simulation Engine, section 14.
 *
 * The catalog documents known names, not working operational handlers.
 * Custom event types remain allowed for future extensions.
 */
export const EVENT_CATALOG = Object.freeze({

  SIMULATION: Object.freeze([
    'SIMULATION_INITIALIZED',
    'SIMULATION_STARTED',
    'SIMULATION_PAUSED',
    'SIMULATION_RESUMED',
    'SIMULATION_STOPPED',
    'SIMULATION_COMPLETED',
    'SIMULATION_FAILED'
  ] as const),

  VESSEL: Object.freeze([
    'VESSEL_ARRIVED',
    'VESSEL_BERTHED',
    'VESSEL_OPERATION_STARTED',
    'VESSEL_OPERATION_COMPLETED',
    'VESSEL_DEPARTED'
  ] as const),

  CONTAINER: Object.freeze([
    'CONTAINER_CREATED',
    'CONTAINER_PICKED_UP',
    'CONTAINER_TRANSFERRED',
    'CONTAINER_LANDED',
    'CONTAINER_STACKED',
    'CONTAINER_RELOCATED',
    'CONTAINER_DELIVERED'
  ] as const),

  EQUIPMENT: Object.freeze([
    'EQUIPMENT_INITIALIZED',
    'EQUIPMENT_AVAILABLE',
    'EQUIPMENT_ASSIGNED',
    'EQUIPMENT_MOVEMENT_STARTED',
    'EQUIPMENT_MOVEMENT_COMPLETED',
    'EQUIPMENT_OPERATION_STARTED',
    'EQUIPMENT_OPERATION_COMPLETED',
    'EQUIPMENT_UNAVAILABLE',
    'EQUIPMENT_BREAKDOWN',
    'EQUIPMENT_RECOVERED'
  ] as const),

  JOB: Object.freeze([
    'JOB_CREATED',
    'JOB_QUEUED',
    'JOB_ASSIGNED',
    'JOB_STARTED',
    'JOB_COMPLETED',
    'JOB_FAILED',
    'JOB_CANCELLED'
  ] as const),

  RESOURCE: Object.freeze([
    'RESOURCE_REQUESTED',
    'RESOURCE_RESERVED',
    'RESOURCE_ALLOCATED',
    'RESOURCE_RELEASED',
    'RESOURCE_UNAVAILABLE'
  ] as const),

  GATE: Object.freeze([
    'TRUCK_ARRIVED_AT_GATE',
    'GATE_PROCESSING_STARTED',
    'GATE_PROCESSING_COMPLETED',
    'TRUCK_ENTERED_TERMINAL',
    'TRUCK_EXITED_TERMINAL'
  ] as const),

  YARD: Object.freeze(['SLOT_RESERVED'] as const),

  MOVEMENT: Object.freeze([
    'MOVEMENT_STARTED',
    'MOVEMENT_COMPLETED'
  ] as const),

  TRANSPORTATION: Object.freeze([
    'TRANSPORT_STARTED',
    'TRANSPORT_COMPLETED'
  ] as const),

  MAINTENANCE: Object.freeze([
    'MAINTENANCE_STARTED',
    'MAINTENANCE_COMPLETED'
  ] as const),

  METRICS: Object.freeze(['METRICS_SAMPLE_RECORDED'] as const),

  SCENARIO: Object.freeze([
    'SCENARIO_INITIALIZED',
    'SCENARIO_COMPLETED'
  ] as const)

})

export type SimulationEventCategory = keyof typeof EVENT_CATALOG

export type KnownSimulationEventType =
  (typeof EVENT_CATALOG)[SimulationEventCategory][number]

const knownEventTypes = new Set<string>(Object.values(EVENT_CATALOG).flat())

export function isKnownSimulationEventType(value: unknown): value is KnownSimulationEventType {

  return typeof value === 'string' && knownEventTypes.has(value)

}
