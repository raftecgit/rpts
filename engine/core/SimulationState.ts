/**
 * Lifecycle contract from ADR-005, section 9.
 * The future SimulationController owns transitions and enforcement.
 */
export type SimulationState =
  | 'CREATED'
  | 'INITIALIZING'
  | 'READY'
  | 'RUNNING'
  | 'PAUSED'
  | 'STOPPED'
  | 'COMPLETED'
  | 'FAILED'
