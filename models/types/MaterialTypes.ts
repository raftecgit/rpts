export type MaterialCategory =

  | 'INFRASTRUCTURE'
  | 'ENVIRONMENT'
  | 'CONTAINER'
  | 'EQUIPMENT'
  | 'VEHICLE'
  | 'VESSEL'
  | 'MARKING'
  | 'INTERACTION'
  | 'DEBUG'
  | 'CUSTOM'


export type MaterialKind =

  | 'STANDARD'
  | 'BASIC'
  | 'LINE'


export interface MaterialDefinition {

  id: string

  name: string

  category: MaterialCategory

  kind: MaterialKind

  color: number

  roughness?: number

  metalness?: number

  opacity?: number

  transparent?: boolean

  wireframe?: boolean

  depthWrite?: boolean

  emissive?: number

  emissiveIntensity?: number

}


export interface MaterialLibraryConfiguration {

  preloadDefaults: boolean

}


export interface MaterialLibraryStatistics {

  registeredMaterials: number

  cachedMaterials: number

  standardMaterials: number

  basicMaterials: number

  lineMaterials: number

  cacheHits: number

  cacheMisses: number

  categories: Record<MaterialCategory, number>

}


export interface MaterialLibraryState {

  initialized: boolean

  statistics: MaterialLibraryStatistics

}
