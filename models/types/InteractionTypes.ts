import type { Position3D } from '../../engine/core/spatial/SpatialTypes'

export type SelectionMode =
  | 'REPLACE'
  | 'ADD'
  | 'TOGGLE'

export type InteractionEventType =
  | 'SELECTION_CHANGED'
  | 'HOVER_CHANGED'

export interface PointerCoordinates {
  x: number
  y: number
}

export interface PointerViewport {
  left: number
  top: number
  width: number
  height: number
}

export interface InteractionConfiguration {
  enabled: boolean
  selectionEnabled: boolean
  multiSelectionEnabled: boolean
  hoverEnabled: boolean
  highlightEnabled: boolean
  clearSelectionOnEmptyClick: boolean
  selectionColor: number
  hoverColor: number
  clickMovementThreshold: number
  raycasterNear: number
  raycasterFar: number
}

export interface ObjectPickResult {
  objectId: string
  entityId?: string
  distance: number
  point: Position3D
  intersectedUUID: string
  instanceId?: number
}

export interface InteractionStatistics {
  selectedObjects: number
  hoveredObjects: number
  selectionHelpers: number
  raycastCount: number
  successfulPicks: number
  missedPicks: number
  selectionChanges: number
  hoverChanges: number
}

export interface InteractionState {
  initialized: boolean
  enabled: boolean
  selectionEnabled: boolean
  multiSelectionEnabled: boolean
  hoverEnabled: boolean
  highlightEnabled: boolean
  selectedIds: string[]
  hoveredId: string | null
  statistics: InteractionStatistics
}

export interface InteractionEvent {
  type: InteractionEventType
  selectedIds: string[]
  hoveredId: string | null
}

export type InteractionEventListener =
  (event: InteractionEvent) => void
