import {
  MeshStandardMaterial,
  MeshBasicMaterial,
  LineBasicMaterial
} from 'three'

import type {
  MaterialCategory,
  MaterialDefinition,
  MaterialLibraryConfiguration,
  MaterialLibraryStatistics,
  MaterialLibraryState
} from '../types/MaterialTypes'

import {
  DEFAULT_MATERIAL_DEFINITIONS,
  DEFAULT_MATERIAL_LIBRARY_CONFIGURATION
} from '../../config/rendering/default-materials'


export type LibraryMaterial =

  | MeshStandardMaterial
  | MeshBasicMaterial
  | LineBasicMaterial


const MATERIAL_CATEGORIES: readonly MaterialCategory[] = [

  'INFRASTRUCTURE',
  'ENVIRONMENT',
  'CONTAINER',
  'EQUIPMENT',
  'VEHICLE',
  'VESSEL',
  'MARKING',
  'INTERACTION',
  'DEBUG',
  'CUSTOM'

]


export class MaterialLibrary {

  private initialized = false

  private definitions =
    new Map<string, Readonly<MaterialDefinition>>()

  private materials =
    new Map<string, LibraryMaterial>()

  private cacheHits = 0

  private cacheMisses = 0

  private configuration: MaterialLibraryConfiguration


  constructor(
    configuration: Partial<MaterialLibraryConfiguration> = {}
  ) {

    this.configuration = {

      ...DEFAULT_MATERIAL_LIBRARY_CONFIGURATION,

      ...configuration

    }

  }


  public initialize(): void {

    if (this.initialized) {

      throw new Error(
        'MaterialLibrary is already initialized.'
      )

    }

    try {

      this.initialized = true

      for (const definition of DEFAULT_MATERIAL_DEFINITIONS) {

        this.register(definition)

      }

      if (this.configuration.preloadDefaults) {

        this.preloadAll()

      }

    } catch (error) {

      this.dispose()

      throw error

    }

  }


  private ensureInitialized(): void {

    if (!this.initialized) {

      throw new Error(
        'MaterialLibrary is not initialized.'
      )

    }

  }


  private validateColor(color: number): void {

    if (

      !Number.isInteger(color) ||

      color < 0 ||

      color > 0xffffff

    ) {

      throw new Error(
        'Invalid material color.'
      )

    }

  }


  private validateDefinition(
    definition: MaterialDefinition
  ): void {

    if (!definition.id.trim()) {

      throw new Error(
        'Material ID is required.'
      )

    }

    if (!definition.name.trim()) {

      throw new Error(
        'Material name is required.'
      )

    }

    if (!MATERIAL_CATEGORIES.includes(definition.category)) {

      throw new Error(
        'Invalid material category.'
      )

    }

    if (
      !['STANDARD', 'BASIC', 'LINE'].includes(definition.kind)
    ) {

      throw new Error(
        'Invalid material kind.'
      )

    }

    this.validateColor(definition.color)

    if (definition.emissive !== undefined) {

      this.validateColor(definition.emissive)

    }

    const normalizedValues = [

      definition.roughness,

      definition.metalness,

      definition.opacity

    ]

    for (const value of normalizedValues) {

      if (

        value !== undefined &&

        (
          !Number.isFinite(value) ||
          value < 0 ||
          value > 1
        )

      ) {

        throw new Error(
          'Invalid material property.'
        )

      }

    }

    if (

      definition.emissiveIntensity !== undefined &&

      (
        !Number.isFinite(definition.emissiveIntensity) ||
        definition.emissiveIntensity < 0
      )

    ) {

      throw new Error(
        'Invalid emissive intensity.'
      )

    }

  }


  public register(
    definition: MaterialDefinition
  ): void {

    this.ensureInitialized()

    this.validateDefinition(definition)

    if (this.definitions.has(definition.id)) {

      throw new Error(
        `Material ${definition.id} is already registered.`
      )

    }

    this.definitions.set(

      definition.id,

      Object.freeze({ ...definition })

    )

  }


  public has(id: string): boolean {

    return this.definitions.has(id)

  }


  public isCached(id: string): boolean {

    return this.materials.has(id)

  }


  public getDefinition(
    id: string
  ): Readonly<MaterialDefinition> {

    this.ensureInitialized()

    const definition = this.definitions.get(id)

    if (!definition) {

      throw new Error(
        `Material ${id} is not registered.`
      )

    }

    return definition

  }


  private createMaterial(
    definition: Readonly<MaterialDefinition>
  ): LibraryMaterial {

    const opacity = definition.opacity ?? 1

    const transparent =
      definition.transparent ?? (opacity < 1)

    const common = {

      color: definition.color,

      opacity,

      transparent,

      depthWrite:
        definition.depthWrite ?? !transparent

    }

    let material: LibraryMaterial

    switch (definition.kind) {

      case 'STANDARD':

        material = new MeshStandardMaterial({

          ...common,

          roughness: definition.roughness ?? 0.7,

          metalness: definition.metalness ?? 0,

          wireframe: definition.wireframe ?? false,

          emissive: definition.emissive ?? 0x000000,

          emissiveIntensity:
            definition.emissiveIntensity ?? 1

        })

        break

      case 'BASIC':

        material = new MeshBasicMaterial({

          ...common,

          wireframe: definition.wireframe ?? false

        })

        break

      case 'LINE':

        material = new LineBasicMaterial(common)

        break

      default:

        throw new Error(
          'Unsupported material kind.'
        )

    }

    material.name = definition.name

    material.userData = {

      materialId: definition.id,

      category: definition.category,

      shared: true

    }

    return material

  }


  public get(id: string): LibraryMaterial {

    this.ensureInitialized()

    const cached = this.materials.get(id)

    if (cached) {

      this.cacheHits++

      return cached

    }

    const definition = this.getDefinition(id)

    const material = this.createMaterial(definition)

    this.materials.set(id, material)

    this.cacheMisses++

    return material

  }


  public getStandard(
    id: string
  ): MeshStandardMaterial {

    if (this.getDefinition(id).kind !== 'STANDARD') {

      throw new Error(
        `Material ${id} is not a standard material.`
      )

    }

    return this.get(id) as MeshStandardMaterial

  }


  public getBasic(
    id: string
  ): MeshBasicMaterial {

    if (this.getDefinition(id).kind !== 'BASIC') {

      throw new Error(
        `Material ${id} is not a basic material.`
      )

    }

    return this.get(id) as MeshBasicMaterial

  }


  public getLine(
    id: string
  ): LineBasicMaterial {

    if (this.getDefinition(id).kind !== 'LINE') {

      throw new Error(
        `Material ${id} is not a line material.`
      )

    }

    return this.get(id) as LineBasicMaterial

  }


  public clone(id: string): LibraryMaterial {

    const material = this.get(id).clone()

    material.userData = {

      ...material.userData,

      shared: false,

      sourceMaterialId: id

    }

    return material

  }


  public getIds(): string[] {

    return Array.from(
      this.definitions.keys()
    )

  }


  public getDefinitions():
    Readonly<MaterialDefinition>[] {

    return Array.from(
      this.definitions.values()
    )

  }


  public getByCategory(
    category: MaterialCategory
  ): Readonly<MaterialDefinition>[] {

    return this.getDefinitions().filter(

      definition =>
        definition.category === category

    )

  }


  public preload(ids: readonly string[]): void {

    this.ensureInitialized()

    // Validate all IDs before creating resources.

    for (const id of ids) {

      this.getDefinition(id)

    }

    for (const id of ids) {

      this.get(id)

    }

  }


  public preloadAll(): void {

    this.preload(this.getIds())

  }


  public getStatistics(): MaterialLibraryStatistics {

    const categories = Object.fromEntries(

      MATERIAL_CATEGORIES.map(
        category => [category, 0]
      )

    ) as Record<MaterialCategory, number>

    let standardMaterials = 0

    let basicMaterials = 0

    let lineMaterials = 0

    for (const definition of this.definitions.values()) {

      categories[definition.category]++

    }

    for (const material of this.materials.values()) {

      if (material instanceof MeshStandardMaterial) {

        standardMaterials++

      } else if (material instanceof MeshBasicMaterial) {

        basicMaterials++

      } else if (material instanceof LineBasicMaterial) {

        lineMaterials++

      }

    }

    return {

      registeredMaterials: this.definitions.size,

      cachedMaterials: this.materials.size,

      standardMaterials,

      basicMaterials,

      lineMaterials,

      cacheHits: this.cacheHits,

      cacheMisses: this.cacheMisses,

      categories

    }

  }


  public getConfiguration():
    Readonly<MaterialLibraryConfiguration> {

    return Object.freeze({

      ...this.configuration

    })

  }


  public getState(): MaterialLibraryState {

    return {

      initialized: this.initialized,

      statistics: this.getStatistics()

    }

  }


  public isInitialized(): boolean {

    return this.initialized

  }


  public dispose(): void {

    for (const material of this.materials.values()) {

      material.dispose()

    }

    this.materials.clear()

    this.definitions.clear()

    this.cacheHits = 0

    this.cacheMisses = 0

    this.initialized = false

  }

}
