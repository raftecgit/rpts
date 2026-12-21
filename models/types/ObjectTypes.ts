import type { Object3D } from 'three'

import type {
  Position3D,
  Rotation3D,
  Scale3D
} from '../../engine/core/spatial/SpatialTypes'


export type ObjectCategory =
  | 'ENVIRONMENT'
  | 'INFRASTRUCTURE'
  | 'YARD'
  | 'CONTAINER'
  | 'EQUIPMENT'
  | 'VEHICLE'
  | 'VESSEL'
  | 'GATE'
  | 'MARKING'
  | 'HELPER'
  | 'DEBUG'
  | 'CUSTOM'


export type ObjectMetadataValue =
  | string
  | number
  | boolean
  | null


export type ObjectMetadata =
  Record<string, ObjectMetadataValue>


export interface ObjectDefinition {

  id: string

  name: string

  category: ObjectCategory

  type: string

  entityId?: string

  geometryId?: string

  materialId?: string

  selectable?: boolean

  visible?: boolean

  metadata?: ObjectMetadata

}


export interface ObjectRegistration
  extends ObjectDefinition {

  object: Object3D

}


export interface ObjectRecord {

  readonly id: string

  readonly uuid: string

  readonly name: string

  readonly category: ObjectCategory

  readonly type: string

  readonly entityId?: string

  readonly geometryId?: string

  readonly materialId?: string

  readonly selectable: boolean

  readonly visible: boolean

  readonly metadata: Readonly<ObjectMetadata>

  readonly object: Object3D

}


export interface ObjectTransformation {

  position: Position3D

  rotation: Rotation3D

  scale: Scale3D

}


export interface ObjectTransformationUpdate {

  position?: Partial<Position3D>

  rotation?: Partial<Rotation3D>

  scale?: Partial<Scale3D>

}


export interface ObjectSearchFilter {

  category?: ObjectCategory

  type?: string

  entityId?: string

  selectable?: boolean

  visible?: boolean

  query?: string

}


export interface ObjectRegistryStatistics {

  totalObjects: number

  visibleObjects: number

  hiddenObjects: number

  selectableObjects: number

  nonSelectableObjects: number

  mappedEntities: number

  categories: Record<ObjectCategory, number>

}


export interface ObjectRegistryState {

  initialized: boolean

  statistics: ObjectRegistryStatistics

}
