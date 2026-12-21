import {
  BufferGeometry,
  BoxGeometry,
  PlaneGeometry,
  CylinderGeometry,
  SphereGeometry,
  ConeGeometry,
  RingGeometry,
  TorusGeometry,
  EdgesGeometry,
  Vector3
} from 'three'

import type {
  GeometryCategory,
  GeometryDefinition,
  GeometryBounds,
  GeometryLibraryConfiguration,
  GeometryLibraryStatistics,
  GeometryLibraryState
} from '../types/GeometryTypes'

import {
  DEFAULT_GEOMETRY_DEFINITIONS,
  DEFAULT_GEOMETRY_LIBRARY_CONFIGURATION
} from '../../config/rendering/default-geometries'


const GEOMETRY_CATEGORIES: readonly GeometryCategory[] = [

  'PRIMITIVE',
  'INFRASTRUCTURE',
  'CONTAINER',
  'EQUIPMENT',
  'VEHICLE',
  'VESSEL',
  'INTERACTION',
  'DEBUG',
  'CUSTOM'

]


export class GeometryLibrary {

  private initialized = false

  private definitions =
    new Map<string, Readonly<GeometryDefinition>>()

  private geometries =
    new Map<string, BufferGeometry>()

  private cacheHits = 0

  private cacheMisses = 0

  private configuration: GeometryLibraryConfiguration


  constructor(
    configuration: Partial<GeometryLibraryConfiguration> = {}
  ) {

    this.configuration = {

      ...DEFAULT_GEOMETRY_LIBRARY_CONFIGURATION,

      ...configuration

    }

  }


  public initialize(): void {

    if (this.initialized) {

      throw new Error(
        'GeometryLibrary is already initialized.'
      )

    }

    try {

      this.initialized = true

      for (const definition of DEFAULT_GEOMETRY_DEFINITIONS) {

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
        'GeometryLibrary is not initialized.'
      )

    }

  }


  private validatePositive(
    value: number | undefined,
    property: string
  ): void {

    if (
      value === undefined ||
      !Number.isFinite(value) ||
      value <= 0
    ) {

      throw new Error(
        `Invalid geometry parameter: ${property}.`
      )

    }

  }


  private validateSegments(
    value: number | undefined,
    property: string,
    minimum: number
  ): void {

    if (value === undefined) return

    if (
      !Number.isInteger(value) ||
      value < minimum ||
      value > 256
    ) {

      throw new Error(
        `Invalid geometry segments: ${property}.`
      )

    }

  }


  private validateDefinition(
    definition: GeometryDefinition
  ): void {

    if (!definition.id.trim()) {

      throw new Error('Geometry ID is required.')

    }

    if (!definition.name.trim()) {

      throw new Error('Geometry name is required.')

    }

    if (!GEOMETRY_CATEGORIES.includes(definition.category)) {

      throw new Error('Invalid geometry category.')

    }

    const p = definition.parameters

    this.validateSegments(p.widthSegments, 'widthSegments', 1)

    this.validateSegments(p.heightSegments, 'heightSegments', 1)

    this.validateSegments(p.depthSegments, 'depthSegments', 1)

    this.validateSegments(p.radialSegments, 'radialSegments', 3)

    this.validateSegments(p.tubularSegments, 'tubularSegments', 3)

    this.validateSegments(p.thetaSegments, 'thetaSegments', 3)

    switch (definition.kind) {

      case 'BOX':

        this.validatePositive(p.width, 'width')
        this.validatePositive(p.height, 'height')
        this.validatePositive(p.depth, 'depth')

        break

      case 'PLANE':

        this.validatePositive(p.width, 'width')
        this.validatePositive(p.height, 'height')

        break

      case 'CYLINDER':

        this.validatePositive(p.radiusTop, 'radiusTop')
        this.validatePositive(p.radiusBottom, 'radiusBottom')
        this.validatePositive(p.height, 'height')

        break

      case 'SPHERE':

        this.validatePositive(p.radius, 'radius')
        this.validateSegments(p.widthSegments, 'widthSegments', 3)
        this.validateSegments(p.heightSegments, 'heightSegments', 2)

        break

      case 'CONE':

        this.validatePositive(p.radius, 'radius')
        this.validatePositive(p.height, 'height')

        break

      case 'RING':

        this.validatePositive(p.innerRadius, 'innerRadius')
        this.validatePositive(p.outerRadius, 'outerRadius')

        if (p.innerRadius! >= p.outerRadius!) {

          throw new Error(
            'Inner radius must be smaller than outer radius.'
          )

        }

        break

      case 'TORUS':

        this.validatePositive(p.radius, 'radius')
        this.validatePositive(p.tube, 'tube')

        break

      case 'EDGES':

        if (!p.sourceGeometryId) {

          throw new Error(
            'Source geometry ID is required.'
          )

        }

        if (p.sourceGeometryId === definition.id) {

          throw new Error(
            'Geometry cannot reference itself.'
          )

        }

        const source = this.definitions.get(
          p.sourceGeometryId
        )

        if (!source || source.kind === 'EDGES') {

          throw new Error(
            'Invalid source geometry for edges.'
          )

        }

        if (
          p.thresholdAngle !== undefined &&
          (
            !Number.isFinite(p.thresholdAngle) ||
            p.thresholdAngle < 0 ||
            p.thresholdAngle > 180
          )
        ) {

          throw new Error(
            'Invalid threshold angle.'
          )

        }

        break

      case 'CUSTOM':

        throw new Error(
          'Use registerCustom() for custom geometries.'
        )

      default:

        throw new Error('Unsupported geometry kind.')

    }

  }


  public register(
    definition: GeometryDefinition
  ): void {

    this.ensureInitialized()

    this.validateDefinition(definition)

    if (this.definitions.has(definition.id)) {

      throw new Error(
        `Geometry ${definition.id} is already registered.`
      )

    }

    this.definitions.set(

      definition.id,

      Object.freeze({

        ...definition,

        parameters: Object.freeze({

          ...definition.parameters

        })

      })

    )

  }


  public registerCustom(
    id: string,
    name: string,
    geometry: BufferGeometry
  ): void {

    this.ensureInitialized()

    if (!id.trim() || !name.trim()) {

      throw new Error(
        'Custom geometry ID and name are required.'
      )

    }

    if (this.definitions.has(id)) {

      throw new Error(
        `Geometry ${id} is already registered.`
      )

    }

    if (!(geometry instanceof BufferGeometry)) {

      throw new Error(
        'Invalid custom geometry.'
      )

    }

    if (!geometry.getAttribute('position')?.count) {

      throw new Error(
        'Custom geometry requires position vertices.'
      )

    }

    const definition: GeometryDefinition = {

      id,

      name,

      category: 'CUSTOM',

      kind: 'CUSTOM',

      parameters: {}

    }

    // Clone to keep ownership independent from the caller.

    const ownedGeometry = geometry.clone()

    try {

      this.prepareGeometry(
        ownedGeometry,
        definition
      )

    } catch (error) {

      ownedGeometry.dispose()

      throw error

    }

    this.definitions.set(

      id,

      Object.freeze({

        ...definition,

        parameters: Object.freeze({})

      })

    )

    this.geometries.set(id, ownedGeometry)

  }


  public has(id: string): boolean {

    return this.definitions.has(id)

  }


  public isCached(id: string): boolean {

    return this.geometries.has(id)

  }


  public getDefinition(
    id: string
  ): Readonly<GeometryDefinition> {

    this.ensureInitialized()

    const definition = this.definitions.get(id)

    if (!definition) {

      throw new Error(
        `Geometry ${id} is not registered.`
      )

    }

    return definition

  }


  private createGeometry(
    definition: Readonly<GeometryDefinition>
  ): BufferGeometry {

    const p = definition.parameters

    switch (definition.kind) {

      case 'BOX':

        return new BoxGeometry(

          p.width,

          p.height,

          p.depth,

          p.widthSegments ?? 1,

          p.heightSegments ?? 1,

          p.depthSegments ?? 1

        )

      case 'PLANE':

        return new PlaneGeometry(

          p.width,

          p.height,

          p.widthSegments ?? 1,

          p.heightSegments ?? 1

        )

      case 'CYLINDER':

        return new CylinderGeometry(

          p.radiusTop,

          p.radiusBottom,

          p.height,

          p.radialSegments ?? 16,

          p.heightSegments ?? 1

        )

      case 'SPHERE':

        return new SphereGeometry(

          p.radius,

          p.widthSegments ?? 16,

          p.heightSegments ?? 12

        )

      case 'CONE':

        return new ConeGeometry(

          p.radius,

          p.height,

          p.radialSegments ?? 16,

          p.heightSegments ?? 1

        )

      case 'RING':

        return new RingGeometry(

          p.innerRadius,

          p.outerRadius,

          p.thetaSegments ?? 32

        )

      case 'TORUS':

        return new TorusGeometry(

          p.radius,

          p.tube,

          p.radialSegments ?? 8,

          p.tubularSegments ?? 24

        )

      case 'EDGES':

        return new EdgesGeometry(

          this.get(p.sourceGeometryId!),

          p.thresholdAngle ?? 1

        )

      default:

        throw new Error(
          'Unsupported geometry factory operation.'
        )

    }

  }


  private prepareGeometry(
    geometry: BufferGeometry,
    definition: Readonly<GeometryDefinition>
  ): void {

    geometry.name = definition.name

    geometry.userData = {

      ...geometry.userData,

      geometryId: definition.id,

      category: definition.category,

      shared: true

    }

    if (this.configuration.computeBoundingBox) {

      geometry.computeBoundingBox()

    }

    if (this.configuration.computeBoundingSphere) {

      geometry.computeBoundingSphere()

    }

  }


  public get(id: string): BufferGeometry {

    this.ensureInitialized()

    const cached = this.geometries.get(id)

    if (cached) {

      this.cacheHits++

      return cached

    }

    const definition = this.getDefinition(id)

    const geometry = this.createGeometry(definition)

    try {

      this.prepareGeometry(
        geometry,
        definition
      )

    } catch (error) {

      geometry.dispose()

      throw error

    }

    this.geometries.set(id, geometry)

    this.cacheMisses++

    return geometry

  }


  public clone(id: string): BufferGeometry {

    const geometry = this.get(id).clone()

    geometry.userData = {

      ...geometry.userData,

      shared: false,

      sourceGeometryId: id

    }

    return geometry

  }


  public getBounds(id: string): GeometryBounds {

    const geometry = this.get(id)

    if (!geometry.boundingBox) {

      geometry.computeBoundingBox()

    }

    const bounds = geometry.boundingBox!

    const size = bounds.getSize(new Vector3())

    return {

      min: {

        x: bounds.min.x,
        y: bounds.min.y,
        z: bounds.min.z

      },

      max: {

        x: bounds.max.x,
        y: bounds.max.y,
        z: bounds.max.z

      },

      size: {

        x: size.x,
        y: size.y,
        z: size.z

      }

    }

  }


  public getIds(): string[] {

    return Array.from(this.definitions.keys())

  }


  public getDefinitions():
    Readonly<GeometryDefinition>[] {

    return Array.from(this.definitions.values())

  }


  public getByCategory(
    category: GeometryCategory
  ): Readonly<GeometryDefinition>[] {

    return this.getDefinitions().filter(

      definition =>
        definition.category === category

    )

  }


  public preload(ids: readonly string[]): void {

    this.ensureInitialized()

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


  public getStatistics(): GeometryLibraryStatistics {

    const categories = Object.fromEntries(

      GEOMETRY_CATEGORIES.map(

        category => [category, 0]

      )

    ) as Record<GeometryCategory, number>

    let totalVertices = 0

    let totalTriangles = 0

    let estimatedMemoryBytes = 0

    const buffers = new Set<ArrayBufferLike>()

    for (const definition of this.definitions.values()) {

      categories[definition.category]++

    }

    for (const [id, geometry] of this.geometries) {

      const position = geometry.getAttribute('position')

      const vertexCount = position?.count ?? 0

      totalVertices += vertexCount

      const definition = this.definitions.get(id)

      if (
        definition?.kind !== 'EDGES' &&
        definition?.kind !== 'CUSTOM'
      ) {

        totalTriangles += Math.floor(

          (geometry.index?.count ?? vertexCount) / 3

        )

      }

      for (const attribute of Object.values(
        geometry.attributes
      )) {

        buffers.add(attribute.array.buffer)

      }

      if (geometry.index) {

        buffers.add(geometry.index.array.buffer)

      }

    }

    for (const buffer of buffers) {

      estimatedMemoryBytes += buffer.byteLength

    }

    return {

      registeredGeometries: this.definitions.size,

      cachedGeometries: this.geometries.size,

      totalVertices,

      totalTriangles,

      estimatedMemoryBytes,

      cacheHits: this.cacheHits,

      cacheMisses: this.cacheMisses,

      categories

    }

  }


  public getConfiguration():
    Readonly<GeometryLibraryConfiguration> {

    return Object.freeze({

      ...this.configuration

    })

  }


  public getState(): GeometryLibraryState {

    return {

      initialized: this.initialized,

      statistics: this.getStatistics()

    }

  }


  public isInitialized(): boolean {

    return this.initialized

  }


  public dispose(): void {

    for (const geometry of this.geometries.values()) {

      geometry.dispose()

    }

    this.geometries.clear()

    this.definitions.clear()

    this.cacheHits = 0

    this.cacheMisses = 0

    this.initialized = false

  }

}
