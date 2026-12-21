/**
 * Initial safety limit for consecutive dequeues at one simulation timestamp.
 * This is a configurable development default, not a throughput benchmark.
 */
export const DEFAULT_EVENT_SCHEDULER_CONFIG = Object.freeze({
  maxEventsPerTimestamp: 10_000
})
