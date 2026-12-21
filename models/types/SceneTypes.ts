import type { ColorRepresentation } from 'three'

export type SceneGroupName =
  | 'environment'
  | 'infrastructure'
  | 'equipment'
  | 'containers'
  | 'vehicles'
  | 'vessels'
  | 'lighting'
  | 'helpers'
  | 'debug'
  | 'selection'

export interface SceneFogConfiguration {
  enabled: boolean
  color: ColorRepresentation
  near: number
  far: number
}

export interface SceneConfiguration {
  name: string
  backgroundColor: ColorRepresentation
  fog: SceneFogConfiguration
}

export interface SceneGroupStatistics {
  name: SceneGroupName
  visible: boolean
  directChildren: number
  totalObjects: number
}

export interface SceneStatistics {
  name: string
  groups: number
  totalObjects: number
  meshes: number
  lights: number
  visibleMeshes: number
  groupStatistics: SceneGroupStatistics[]
}
