export type GeometryCategory =
  | 'PRIMITIVE'
  | 'INFRASTRUCTURE'
  | 'CONTAINER'
  | 'EQUIPMENT'
  | 'VEHICLE'
  | 'VESSEL'
  | 'INTERACTION'
  | 'DEBUG'
  | 'CUSTOM'


export type GeometryKind =
  | 'BOX'
  | 'PLANE'
  | 'CYLINDER'
  | 'SPHERE'
  | 'CONE'
  | 'RING'
  | 'TORUS'
  | 'EDGES'
  | 'CUSTOM'


export interface GeometryParameters {

  width?: number

  height?: number

  depth?: number

  radius?: number

  radiusTop?: number

  radiusBottom?: number

  innerRadius?: number

  outerRadius?: number

  tube?: number

  widthSegments?: number

  heightSegments?: number

  depthSegments?: number

  radialSegments?: number

  tubularSegments?: number

  thetaSegments?: number

  sourceGeometryId?: string

  thresholdAngle?: number

}


export interface GeometryDefinition {

  id: string

  name: string

  category: GeometryCategory

  kind: GeometryKind

  parameters: GeometryParameters

}


export interface GeometryLibraryConfiguration {

  preloadDefaults: boolean

  computeBoundingBox: boolean

  computeBoundingSphere: boolean

}


export interface GeometryBounds {

  min: {
    x: number
    y: number
    z: number
  }

  max: {
    x: number
    y: number
    z: number
  }

  size: {
    x: number
    y: number
    z: number
  }

}


export interface GeometryLibraryStatistics {

  registeredGeometries: number

  cachedGeometries: number

  totalVertices: number

  totalTriangles: number

  estimatedMemoryBytes: number

  cacheHits: number

  cacheMisses: number

  categories: Record<GeometryCategory, number>

}


export interface GeometryLibraryState {

  initialized: boolean

  statistics: GeometryLibraryStatistics

}
