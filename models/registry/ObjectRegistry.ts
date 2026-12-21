import { Object3D } from 'three'

import type {
  ObjectCategory,
  ObjectRegistration,
  ObjectRecord,
  ObjectMetadata,
  ObjectTransformation,
  ObjectTransformationUpdate,
  ObjectSearchFilter,
  ObjectRegistryStatistics,
  ObjectRegistryState
} from '../types/ObjectTypes'


const OBJECT_CATEGORIES: readonly ObjectCategory[] = [

  'ENVIRONMENT',
  'INFRASTRUCTURE',
  'YARD',
  'CONTAINER',
  'EQUIPMENT',
  'VEHICLE',
  'VESSEL',
  'GATE',
  'MARKING',
  'HELPER',
  'DEBUG',
  'CUSTOM'

]


interface RegistryEntry {

  id: string
  name: string
  category: ObjectCategory
  type: string

  entityId?: string
  geometryId?: string
  materialId?: string

  selectable: boolean

  metadata: ObjectMetadata

  object: Object3D

}


export class ObjectRegistry {

  private initialized = false

  private objects = new Map<string, RegistryEntry>()

  private uuidIndex = new Map<string, string>()

  private entityIndex = new Map<string, Set<string>>()


  public initialize(): void {

    if (this.initialized) {
      throw new Error('ObjectRegistry is already initialized.')
    }

    this.initialized = true

  }


  private ensureInitialized(): void {

    if (!this.initialized) {
      throw new Error('ObjectRegistry is not initialized.')
    }

  }


  private validateRegistration(
    registration: ObjectRegistration
  ): void {

    if (!registration.id.trim()) {
      throw new Error('Object ID is required.')
    }

    if (!registration.name.trim()) {
      throw new Error('Object name is required.')
    }

    if (!registration.type.trim()) {
      throw new Error('Object type is required.')
    }

    if (!OBJECT_CATEGORIES.includes(registration.category)) {
      throw new Error('Invalid object category.')
    }

    if (!(registration.object instanceof Object3D)) {
      throw new Error('Invalid Three.js object.')
    }

    if (
      registration.entityId !== undefined &&
      !registration.entityId.trim()
    ) {
      throw new Error('Invalid entity ID.')
    }

  }


  private getEntry(id: string): RegistryEntry {

    this.ensureInitialized()

    const entry = this.objects.get(id)

    if (!entry) {
      throw new Error(`Object ${id} is not registered.`)
    }

    return entry

  }


  private createRecord(entry: RegistryEntry): ObjectRecord {

    return Object.freeze({

      id: entry.id,

      uuid: entry.object.uuid,

      name: entry.name,

      category: entry.category,

      type: entry.type,

      entityId: entry.entityId,

      geometryId: entry.geometryId,

      materialId: entry.materialId,

      selectable: entry.selectable,

      visible: entry.object.visible,

      metadata: Object.freeze({
        ...entry.metadata
      }),

      object: entry.object

    })

  }


  private synchronizeUserData(entry: RegistryEntry): void {

    entry.object.userData.rpts = {

      objectId: entry.id,

      category: entry.category,

      objectType: entry.type,

      entityId: entry.entityId,

      selectable: entry.selectable

    }

  }


  public register(
    registration: ObjectRegistration
  ): ObjectRecord {

    this.ensureInitialized()

    this.validateRegistration(registration)

    if (this.objects.has(registration.id)) {

      throw new Error(
        `Object ${registration.id} is already registered.`
      )

    }

    if (this.uuidIndex.has(registration.object.uuid)) {

      throw new Error(
        'Three.js object is already registered.'
      )

    }

    const entry: RegistryEntry = {

      id: registration.id,

      name: registration.name,

      category: registration.category,

      type: registration.type,

      entityId: registration.entityId,

      geometryId: registration.geometryId,

      materialId: registration.materialId,

      selectable: registration.selectable ?? true,

      metadata: {
        ...registration.metadata
      },

      object: registration.object

    }

    entry.object.name = entry.name

    entry.object.visible =
      registration.visible ?? entry.object.visible

    this.synchronizeUserData(entry)

    this.objects.set(entry.id, entry)

    this.uuidIndex.set(entry.object.uuid, entry.id)

    if (entry.entityId !== undefined) {

      let ids = this.entityIndex.get(entry.entityId)

      if (!ids) {

        ids = new Set<string>()

        this.entityIndex.set(entry.entityId, ids)

      }

      ids.add(entry.id)

    }

    return this.createRecord(entry)

  }


  public unregister(id: string): boolean {

    this.ensureInitialized()

    const entry = this.objects.get(id)

    if (!entry) return false

    this.uuidIndex.delete(entry.object.uuid)

    if (entry.entityId !== undefined) {

      const ids = this.entityIndex.get(entry.entityId)

      ids?.delete(id)

      if (ids?.size === 0) {

        this.entityIndex.delete(entry.entityId)

      }

    }

    if (entry.object.userData.rpts?.objectId === id) {

      delete entry.object.userData.rpts

    }

    this.objects.delete(id)

    return true

  }


  public has(id: string): boolean {

    return this.objects.has(id)

  }


  public get(id: string): ObjectRecord {

    return this.createRecord(this.getEntry(id))

  }


  public getObject(id: string): Object3D {

    return this.getEntry(id).object

  }


  public getByUUID(uuid: string): ObjectRecord | undefined {

    this.ensureInitialized()

    const id = this.uuidIndex.get(uuid)

    return id === undefined
      ? undefined
      : this.get(id)

  }


  public getByEntityId(entityId: string): ObjectRecord[] {

    this.ensureInitialized()

    const ids = this.entityIndex.get(entityId)

    if (!ids) return []

    return Array.from(ids, id => this.get(id))

  }


  public getByCategory(
    category: ObjectCategory
  ): ObjectRecord[] {

    return this.search({ category })

  }


  public getByType(type: string): ObjectRecord[] {

    return this.search({ type })

  }


  public getIds(): string[] {

    return Array.from(this.objects.keys())

  }


  public getAll(): ObjectRecord[] {

    return Array.from(

      this.objects.values(),

      entry => this.createRecord(entry)

    )

  }


  public resolveObject(
    object: Object3D
  ): ObjectRecord | undefined {

    this.ensureInitialized()

    let current: Object3D | null = object

    while (current) {

      const id = this.uuidIndex.get(current.uuid)

      if (id !== undefined) {

        return this.get(id)

      }

      current = current.parent

    }

    return undefined

  }


  public search(
    filter: ObjectSearchFilter = {}
  ): ObjectRecord[] {

    this.ensureInitialized()

    const query = filter.query?.trim().toLowerCase()

    const results: ObjectRecord[] = []

    for (const entry of this.objects.values()) {

      if (
        filter.category !== undefined &&
        entry.category !== filter.category
      ) continue

      if (
        filter.type !== undefined &&
        entry.type !== filter.type
      ) continue

      if (
        filter.entityId !== undefined &&
        entry.entityId !== filter.entityId
      ) continue

      if (
        filter.selectable !== undefined &&
        entry.selectable !== filter.selectable
      ) continue

      if (
        filter.visible !== undefined &&
        entry.object.visible !== filter.visible
      ) continue

      if (query) {

        const searchableText = [

          entry.id,

          entry.name,

          entry.category,

          entry.type,

          entry.entityId ?? ''

        ].join(' ').toLowerCase()

        if (!searchableText.includes(query)) continue

      }

      results.push(this.createRecord(entry))

    }

    return results

  }


  public setName(id: string, name: string): void {

    if (!name.trim()) {

      throw new Error('Object name is required.')

    }

    const entry = this.getEntry(id)

    entry.name = name

    entry.object.name = name

  }


  public setVisible(id: string, visible: boolean): void {

    this.getEntry(id).object.visible = visible

  }


  public isVisible(id: string): boolean {

    return this.getEntry(id).object.visible

  }


  public isEffectivelyVisible(id: string): boolean {

    let current: Object3D | null =
      this.getEntry(id).object

    while (current) {

      if (!current.visible) return false

      current = current.parent

    }

    return true

  }


  public setSelectable(
    id: string,
    selectable: boolean
  ): void {

    const entry = this.getEntry(id)

    entry.selectable = selectable

    this.synchronizeUserData(entry)

  }


  public isSelectable(id: string): boolean {

    return this.getEntry(id).selectable

  }


  public getSelectableObjects(): Object3D[] {

    return this.search({

      selectable: true

    })
      .filter(record => this.isEffectivelyVisible(record.id))
      .map(record => record.object)

  }


  public setCategoryVisibility(
    category: ObjectCategory,
    visible: boolean
  ): void {

    for (const record of this.getByCategory(category)) {

      this.setVisible(record.id, visible)

    }

  }


  public setMetadata(
    id: string,
    metadata: ObjectMetadata
  ): void {

    const entry = this.getEntry(id)

    entry.metadata = {
      ...metadata
    }

  }


  public updateMetadata(
    id: string,
    metadata: ObjectMetadata
  ): void {

    const entry = this.getEntry(id)

    entry.metadata = {

      ...entry.metadata,

      ...metadata

    }

  }


  public getMetadata(id: string): Readonly<ObjectMetadata> {

    return Object.freeze({

      ...this.getEntry(id).metadata

    })

  }


  public getTransformation(
    id: string
  ): ObjectTransformation {

    const object = this.getEntry(id).object

    return {

      position: {

        x: object.position.x,
        y: object.position.y,
        z: object.position.z

      },

      rotation: {

        x: object.rotation.x,
        y: object.rotation.y,
        z: object.rotation.z

      },

      scale: {

        x: object.scale.x,
        y: object.scale.y,
        z: object.scale.z

      }

    }

  }


  public setTransformation(
    id: string,
    update: ObjectTransformationUpdate
  ): void {

    const object = this.getEntry(id).object

    const current = this.getTransformation(id)

    const position = {

      ...current.position,

      ...update.position

    }

    const rotation = {

      ...current.rotation,

      ...update.rotation

    }

    const scale = {

      ...current.scale,

      ...update.scale

    }

    const values = [

      position.x,
      position.y,
      position.z,

      rotation.x,
      rotation.y,
      rotation.z,

      scale.x,
      scale.y,
      scale.z

    ]

    if (values.some(value => !Number.isFinite(value))) {

      throw new Error('Invalid object transformation.')

    }

    if (scale.x <= 0 || scale.y <= 0 || scale.z <= 0) {

      throw new Error('Object scale must be positive.')

    }

    object.position.set(

      position.x,

      position.y,

      position.z

    )

    object.rotation.set(

      rotation.x,

      rotation.y,

      rotation.z

    )

    object.scale.set(

      scale.x,

      scale.y,

      scale.z

    )

    object.updateMatrix()

    object.updateWorldMatrix(true, true)

  }


  public getStatistics(): ObjectRegistryStatistics {

    const categories = Object.fromEntries(

      OBJECT_CATEGORIES.map(category => [category, 0])

    ) as Record<ObjectCategory, number>

    let visibleObjects = 0

    let selectableObjects = 0

    for (const entry of this.objects.values()) {

      categories[entry.category]++

      if (entry.object.visible) {

        visibleObjects++

      }

      if (entry.selectable) {

        selectableObjects++

      }

    }

    return {

      totalObjects: this.objects.size,

      visibleObjects,

      hiddenObjects:
        this.objects.size - visibleObjects,

      selectableObjects,

      nonSelectableObjects:
        this.objects.size - selectableObjects,

      mappedEntities: this.entityIndex.size,

      categories

    }

  }


  public getState(): ObjectRegistryState {

    return {

      initialized: this.initialized,

      statistics: this.getStatistics()

    }

  }


  public isInitialized(): boolean {

    return this.initialized

  }


  public clear(): void {

    this.ensureInitialized()

    for (const id of this.getIds()) {

      this.unregister(id)

    }

  }


  public dispose(): void {

    if (!this.initialized) return

    this.clear()

    this.initialized = false

  }

}
