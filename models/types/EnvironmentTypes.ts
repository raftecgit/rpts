import type {
  ColorRepresentation
} from 'three'

import type {
  Bounds3D
} from '../../engine/core/spatial/SpatialTypes'


export interface GroundPlaneConfiguration {

  terminalLength: number

  terminalWidth: number

  quayLength: number

  waterWidth: number

  groundLevel: number

  waterLevel: number

  groundColor: ColorRepresentation

  waterColor: ColorRepresentation

  quayColor: ColorRepresentation

  groundRoughness: number

  waterRoughness: number

  waterMetalness: number

  receiveShadow: boolean

  landVisible: boolean

  waterVisible: boolean

  quayVisible: boolean

}


export interface GroundPlaneDimensions {

  terminalLength: number

  terminalWidth: number

  quayLength: number

  waterWidth: number

  landArea: number

  waterArea: number

  totalArea: number

}


export interface GroundPlaneState {

  initialized: boolean

  visible: boolean

  landVisible: boolean

  waterVisible: boolean

  quayVisible: boolean

  receiveShadow: boolean

  dimensions: GroundPlaneDimensions

  bounds: Bounds3D

}
export interface GridConfiguration {

  length: number

  width: number

  elevation: number

  minorSpacing: number

  majorSpacing: number

  minorColor: ColorRepresentation

  majorColor: ColorRepresentation

  minorOpacity: number

  majorOpacity: number

  visible: boolean

  minorVisible: boolean

  majorVisible: boolean

}


export interface GridStatistics {

  length: number

  width: number

  area: number

  minorSpacing: number

  majorSpacing: number

  minorLines: number

  majorLines: number

  totalLines: number

  totalVertices: number

}


export interface GridState {

  initialized: boolean

  visible: boolean

  minorVisible: boolean

  majorVisible: boolean

  minorOpacity: number

  majorOpacity: number

  statistics: GridStatistics

}
export interface WorldAxesConfiguration {

  xLength: number

  yLength: number

  zLength: number

  xColor: ColorRepresentation

  yColor: ColorRepresentation

  zColor: ColorRepresentation

  originColor: ColorRepresentation

  originRadius: number

  arrowHeadLength: number

  arrowHeadWidth: number

  visible: boolean

  positiveAxesVisible: boolean

  negativeAxesVisible: boolean

  originVisible: boolean

}


export interface WorldAxesStatistics {

  positiveAxes: number

  negativeAxes: number

  totalAxes: number

  originMarkers: number

}


export interface WorldAxesState {

  initialized: boolean

  visible: boolean

  positiveAxesVisible: boolean

  negativeAxesVisible: boolean

  originVisible: boolean

  xLength: number

  yLength: number

  zLength: number

  statistics: WorldAxesStatistics

}
