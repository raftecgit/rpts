import {
  Box3,
  Box3Helper,
  Group,
  Raycaster,
  Vector2
} from 'three'

import type {
  Camera,
  Object3D
} from 'three'

import type {
  ObjectRegistry
} from '../registry/ObjectRegistry'

import type {
  InteractionConfiguration,
  InteractionEvent,
  InteractionEventListener,
  InteractionEventType,
  InteractionState,
  InteractionStatistics,
  ObjectPickResult,
  PointerCoordinates,
  PointerViewport,
  SelectionMode
} from '../types/InteractionTypes'

import {
  DEFAULT_INTERACTION_CONFIGURATION
} from '../../config/rendering/default-interaction'


export class InteractionManager {

  private initialized = false

  private registry: ObjectRegistry | null = null

  private camera: Camera | null = null

  private domElement: HTMLElement | null = null

  private helperRoot: Group | null = null

  private raycaster = new Raycaster()

  private pointer = new Vector2()

  private selectedIds = new Set<string>()

  private hoveredId: string | null = null

  private selectionHelpers = new Map<string, Box3Helper>()

  private hoverHelper: Box3Helper | null = null

  private listeners = new Set<InteractionEventListener>()

  private pointerDown: {
    x: number
    y: number
    pointerId: number
  } | null = null

  private raycastCount = 0

  private successfulPicks = 0

  private missedPicks = 0

  private selectionChanges = 0

  private hoverChanges = 0

  private configuration: InteractionConfiguration


  constructor(
    configuration: Partial<InteractionConfiguration> = {}
  ) {

    this.configuration = {
      ...DEFAULT_INTERACTION_CONFIGURATION,
      ...configuration
    }

    this.validateConfiguration()

    this.raycaster.near = this.configuration.raycasterNear

    this.raycaster.far = this.configuration.raycasterFar

  }


  private validateConfiguration(): void {

    const config = this.configuration

    for (const color of [
      config.selectionColor,
      config.hoverColor
    ]) {

      if (
        !Number.isInteger(color) ||
        color < 0 ||
        color > 0xffffff
      ) {
        throw new Error('Invalid interaction color.')
      }

    }

    if (
      !Number.isFinite(config.clickMovementThreshold) ||
      config.clickMovementThreshold < 0
    ) {
      throw new Error('Invalid click movement threshold.')
    }

    if (
      !Number.isFinite(config.raycasterNear) ||
      config.raycasterNear < 0
    ) {
      throw new Error('Invalid raycaster near distance.')
    }

    if (
      !Number.isFinite(config.raycasterFar) ||
      config.raycasterFar <= config.raycasterNear
    ) {
      throw new Error('Invalid raycaster far distance.')
    }

  }


  public initialize(
    registry: ObjectRegistry,
    camera: Camera,
    helperParent: Group,
    domElement?: HTMLElement
  ): void {

    if (this.initialized) {
      throw new Error('InteractionManager is already initialized.')
    }

    if (!registry.isInitialized()) {
      throw new Error('ObjectRegistry must be initialized.')
    }

    this.registry = registry

    this.camera = camera

    this.helperRoot = new Group()

    this.helperRoot.name = 'RPTS Interaction Helpers'

    this.helperRoot.userData = {
      category: 'helper',
      selectable: false
    }

    helperParent.add(this.helperRoot)

    this.initialized = true

    try {

      if (domElement) {
        this.attach(domElement)
      }

    } catch (error) {

      this.dispose()

      throw error

    }

  }


  private ensureInitialized(): void {

    if (!this.initialized) {
      throw new Error('InteractionManager is not initialized.')
    }

  }


  public static normalizePointer(
    clientX: number,
    clientY: number,
    viewport: PointerViewport
  ): PointerCoordinates {

    if (
      ![
        clientX,
        clientY,
        viewport.left,
        viewport.top,
        viewport.width,
        viewport.height
      ].every(Number.isFinite) ||
      viewport.width <= 0 ||
      viewport.height <= 0
    ) {
      throw new Error('Invalid pointer viewport.')
    }

    return {

      x: (
        (clientX - viewport.left) / viewport.width
      ) * 2 - 1,

      y: -(
        (clientY - viewport.top) / viewport.height
      ) * 2 + 1

    }

  }


  public setCamera(camera: Camera): void {

    this.ensureInitialized()

    this.camera = camera

  }


  public attach(element: HTMLElement): void {

    this.ensureInitialized()

    this.detach()

    this.domElement = element

    element.addEventListener(
      'pointerdown',
      this.handlePointerDown
    )

    element.addEventListener(
      'pointerup',
      this.handlePointerUp
    )

    element.addEventListener(
      'pointermove',
      this.handlePointerMove
    )

    element.addEventListener(
      'pointerleave',
      this.handlePointerLeave
    )

    element.addEventListener(
      'pointercancel',
      this.handlePointerCancel
    )

    element.addEventListener(
      'keydown',
      this.handleKeyDown
    )

  }


  public detach(): void {

    if (!this.domElement) return

    this.domElement.removeEventListener(
      'pointerdown',
      this.handlePointerDown
    )

    this.domElement.removeEventListener(
      'pointerup',
      this.handlePointerUp
    )

    this.domElement.removeEventListener(
      'pointermove',
      this.handlePointerMove
    )

    this.domElement.removeEventListener(
      'pointerleave',
      this.handlePointerLeave
    )

    this.domElement.removeEventListener(
      'pointercancel',
      this.handlePointerCancel
    )

    this.domElement.removeEventListener(
      'keydown',
      this.handleKeyDown
    )

    this.domElement = null

    this.pointerDown = null

  }


  private handlePointerDown = (
    event: PointerEvent
  ): void => {

    if (
      !this.configuration.enabled ||
      event.button !== 0 ||
      !event.isPrimary
    ) return

    this.pointerDown = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId
    }

    this.domElement?.focus({
      preventScroll: true
    })

  }


  private handlePointerUp = (
    event: PointerEvent
  ): void => {

    const start = this.pointerDown

    this.pointerDown = null

    if (
      !start ||
      start.pointerId !== event.pointerId ||
      event.button !== 0 ||
      !this.configuration.enabled ||
      !this.configuration.selectionEnabled
    ) return

    const distance = Math.hypot(
      event.clientX - start.x,
      event.clientY - start.y
    )

    if (
      distance >
      this.configuration.clickMovementThreshold
    ) return

    const mode: SelectionMode =
      event.ctrlKey || event.metaKey
        ? 'TOGGLE'
        : event.shiftKey
          ? 'ADD'
          : 'REPLACE'

    const result = this.pickClientPosition(
      event.clientX,
      event.clientY
    )

    if (result) {

      this.select(result.objectId, mode)

    } else if (
      mode === 'REPLACE' &&
      this.configuration.clearSelectionOnEmptyClick
    ) {

      this.clearSelection()

    }

  }


  private handlePointerMove = (
    event: PointerEvent
  ): void => {

    if (
      !this.configuration.enabled ||
      !this.configuration.hoverEnabled ||
      event.buttons !== 0
    ) return

    const result = this.pickClientPosition(
      event.clientX,
      event.clientY
    )

    this.setHovered(result?.objectId ?? null)

  }


  private handlePointerLeave = (): void => {

    this.pointerDown = null

    this.setHovered(null)

  }


  private handlePointerCancel = (): void => {

    this.pointerDown = null

    this.setHovered(null)

  }


  private handleKeyDown = (
    event: KeyboardEvent
  ): void => {

    if (
      this.configuration.enabled &&
      event.key === 'Escape'
    ) {

      this.clearSelection()

      this.setHovered(null)

    }

  }


  public pickClientPosition(
    clientX: number,
    clientY: number
  ): ObjectPickResult | null {

    this.ensureInitialized()

    if (!this.domElement) {
      throw new Error('Interaction DOM element is not attached.')
    }

    const rect = this.domElement.getBoundingClientRect()

    const pointer = InteractionManager.normalizePointer(
      clientX,
      clientY,
      rect
    )

    return this.pick(pointer.x, pointer.y)

  }


  private isPickableHierarchy(
    object: Object3D
  ): boolean {

    let current: Object3D | null = object

    while (current) {

      if (
        !current.visible ||
        current.userData.selectable === false ||
        current.userData.rpts?.selectable === false
      ) {
        return false
      }

      current = current.parent

    }

    return true

  }


  public pick(
    x: number,
    y: number
  ): ObjectPickResult | null {

    this.ensureInitialized()

    if (!this.configuration.enabled) return null

    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y)
    ) {
      throw new Error('Invalid pointer coordinates.')
    }

    if (
      x < -1 || x > 1 ||
      y < -1 || y > 1
    ) {
      return null
    }

    this.raycastCount++

    const registry = this.registry!

    const camera = this.camera!

    this.pointer.set(x, y)

    camera.updateWorldMatrix(true, false)

    const candidates = registry.getSelectableObjects()

    for (const object of candidates) {
      object.updateWorldMatrix(true, true)
    }

    this.raycaster.setFromCamera(
      this.pointer,
      camera
    )

    const intersections =
      this.raycaster.intersectObjects(
        candidates,
        true
      )

    for (const intersection of intersections) {

      if (
        !this.isPickableHierarchy(intersection.object)
      ) continue

      const record = registry.resolveObject(
        intersection.object
      )

      if (
        !record ||
        !record.selectable ||
        !registry.isEffectivelyVisible(record.id)
      ) continue

      this.successfulPicks++

      return {

        objectId: record.id,

        entityId: record.entityId,

        distance: intersection.distance,

        point: {
          x: intersection.point.x,
          y: intersection.point.y,
          z: intersection.point.z
        },

        intersectedUUID: intersection.object.uuid,

        instanceId: intersection.instanceId

      }

    }

    this.missedPicks++

    return null

  }


  private canSelect(id: string): boolean {

    const registry = this.registry!

    return (
      registry.has(id) &&
      registry.isSelectable(id) &&
      registry.isEffectivelyVisible(id) &&
      this.isPickableHierarchy(registry.getObject(id))
    )

  }


  public select(
    id: string,
    mode: SelectionMode = 'REPLACE'
  ): boolean {

    this.ensureInitialized()

    if (
      !this.configuration.enabled ||
      !this.configuration.selectionEnabled ||
      !this.canSelect(id)
    ) {
      return false
    }

    if (
      !this.configuration.multiSelectionEnabled
    ) {
      mode = 'REPLACE'
    }

    const next = new Set(this.selectedIds)

    switch (mode) {

      case 'REPLACE':

        next.clear()

        next.add(id)

        break

      case 'ADD':

        next.add(id)

        break

      case 'TOGGLE':

        if (next.has(id)) {

          next.delete(id)

        } else {

          next.add(id)

        }

        break

      default:

        throw new Error('Invalid selection mode.')

    }

    return this.applySelection(next)

  }


  public selectMany(
    ids: readonly string[]
  ): boolean {

    this.ensureInitialized()

    if (
      !this.configuration.enabled ||
      !this.configuration.selectionEnabled
    ) return false

    const validIds = ids.filter(
      id => this.canSelect(id)
    )

    const next = new Set(
      this.configuration.multiSelectionEnabled
        ? validIds
        : validIds.slice(0, 1)
    )

    return this.applySelection(next)

  }


  private applySelection(
    next: Set<string>
  ): boolean {

    const unchanged =
      next.size === this.selectedIds.size &&
      [...next].every(id => this.selectedIds.has(id))

    if (unchanged) return false

    this.selectedIds = next

    this.selectionChanges++

    this.refreshHelpers()

    this.emit('SELECTION_CHANGED')

    return true

  }


  public deselect(id: string): boolean {

    this.ensureInitialized()

    const next = new Set(this.selectedIds)

    next.delete(id)

    return this.applySelection(next)

  }


  public clearSelection(): boolean {

    this.ensureInitialized()

    return this.applySelection(new Set())

  }


  public isSelected(id: string): boolean {

    return this.selectedIds.has(id)

  }


  public getSelectedIds(): string[] {

    return Array.from(this.selectedIds)

  }


  public getSelectedObjects(): Object3D[] {

    this.ensureInitialized()

    return this.getSelectedIds()
      .filter(id => this.registry!.has(id))
      .map(id => this.registry!.getObject(id))

  }


  public setHovered(id: string | null): boolean {

    this.ensureInitialized()

    if (
      id !== null &&
      (
        !this.configuration.enabled ||
        !this.configuration.hoverEnabled ||
        !this.canSelect(id)
      )
    ) {
      id = null
    }

    if (this.hoveredId === id) return false

    this.hoveredId = id

    this.hoverChanges++

    this.refreshHelpers()

    this.emit('HOVER_CHANGED')

    return true

  }


  public getHoveredId(): string | null {

    return this.hoveredId

  }


  private createHelper(
    id: string,
    color: number
  ): Box3Helper {

    const object = this.registry!.getObject(id)

    object.updateWorldMatrix(true, true)

    const bounds = new Box3().setFromObject(object)

    const helper = new Box3Helper(bounds, color)

    helper.name = `Interaction Helper: ${id}`

    helper.visible = !bounds.isEmpty()

    helper.userData = {
      category: 'helper',
      selectable: false
    }

    this.helperRoot!.add(helper)

    return helper

  }


  private disposeHelper(helper: Box3Helper): void {

    helper.removeFromParent()

    helper.dispose()

  }


  private refreshHelpers(): void {

    const highlightEnabled =
      this.configuration.enabled &&
      this.configuration.highlightEnabled

    for (const [id, helper] of this.selectionHelpers) {

      if (
        !highlightEnabled ||
        !this.selectedIds.has(id) ||
        !this.canSelect(id)
      ) {

        this.disposeHelper(helper)

        this.selectionHelpers.delete(id)

      }

    }

    if (highlightEnabled) {

      for (const id of this.selectedIds) {

        if (
          !this.selectionHelpers.has(id) &&
          this.canSelect(id)
        ) {

          this.selectionHelpers.set(

            id,

            this.createHelper(
              id,
              this.configuration.selectionColor
            )

          )

        }

      }

    }

    if (this.hoverHelper) {

      this.disposeHelper(this.hoverHelper)

      this.hoverHelper = null

    }

    if (
      highlightEnabled &&
      this.hoveredId !== null &&
      !this.selectedIds.has(this.hoveredId) &&
      this.canSelect(this.hoveredId)
    ) {

      this.hoverHelper = this.createHelper(

        this.hoveredId,

        this.configuration.hoverColor

      )

    }

  }


  public update(): void {

    this.ensureInitialized()

    const validSelection = new Set(
      this.getSelectedIds().filter(
        id => this.canSelect(id)
      )
    )

    this.applySelection(validSelection)

    if (
      this.hoveredId !== null &&
      !this.canSelect(this.hoveredId)
    ) {

      this.setHovered(null)

    }

    for (const [id, helper] of this.selectionHelpers) {

      helper.box.setFromObject(
        this.registry!.getObject(id)
      )

      helper.visible = !helper.box.isEmpty()

    }

    if (this.hoverHelper && this.hoveredId) {

      this.hoverHelper.box.setFromObject(
        this.registry!.getObject(this.hoveredId)
      )

      this.hoverHelper.visible =
        !this.hoverHelper.box.isEmpty()

    }

  }


  public setEnabled(enabled: boolean): void {

    this.ensureInitialized()

    this.configuration.enabled = enabled

    if (!enabled) {

      this.pointerDown = null

      this.setHovered(null)

    }

    this.refreshHelpers()

  }


  public setSelectionEnabled(enabled: boolean): void {

    this.ensureInitialized()

    this.configuration.selectionEnabled = enabled

  }


  public setMultiSelectionEnabled(
    enabled: boolean
  ): void {

    this.ensureInitialized()

    this.configuration.multiSelectionEnabled = enabled

    if (!enabled && this.selectedIds.size > 1) {

      this.applySelection(
        new Set(this.getSelectedIds().slice(0, 1))
      )

    }

  }


  public setHoverEnabled(enabled: boolean): void {

    this.ensureInitialized()

    this.configuration.hoverEnabled = enabled

    if (!enabled) {

      this.setHovered(null)

    }

  }


  public setHighlightEnabled(
    enabled: boolean
  ): void {

    this.ensureInitialized()

    this.configuration.highlightEnabled = enabled

    this.refreshHelpers()

  }


  public subscribe(
    listener: InteractionEventListener
  ): () => void {

    this.listeners.add(listener)

    return () => {

      this.listeners.delete(listener)

    }

  }


  private emit(type: InteractionEventType): void {

    const event: InteractionEvent = {

      type,

      selectedIds: this.getSelectedIds(),

      hoveredId: this.hoveredId

    }

    for (const listener of [...this.listeners]) {

      listener({
        ...event,
        selectedIds: [...event.selectedIds]
      })

    }

  }


  public getStatistics(): InteractionStatistics {

    return {

      selectedObjects: this.selectedIds.size,

      hoveredObjects:
        this.hoveredId === null ? 0 : 1,

      selectionHelpers: this.selectionHelpers.size,

      raycastCount: this.raycastCount,

      successfulPicks: this.successfulPicks,

      missedPicks: this.missedPicks,

      selectionChanges: this.selectionChanges,

      hoverChanges: this.hoverChanges

    }

  }


  public getConfiguration():
    Readonly<InteractionConfiguration> {

    return Object.freeze({
      ...this.configuration
    })

  }


  public getState(): InteractionState {

    return {

      initialized: this.initialized,

      enabled: this.configuration.enabled,

      selectionEnabled:
        this.configuration.selectionEnabled,

      multiSelectionEnabled:
        this.configuration.multiSelectionEnabled,

      hoverEnabled:
        this.configuration.hoverEnabled,

      highlightEnabled:
        this.configuration.highlightEnabled,

      selectedIds: this.getSelectedIds(),

      hoveredId: this.hoveredId,

      statistics: this.getStatistics()

    }

  }


  public isInitialized(): boolean {

    return this.initialized

  }


  public dispose(): void {

    this.detach()

    for (const helper of this.selectionHelpers.values()) {

      this.disposeHelper(helper)

    }

    this.selectionHelpers.clear()

    if (this.hoverHelper) {

      this.disposeHelper(this.hoverHelper)

      this.hoverHelper = null

    }

    this.helperRoot?.clear()

    this.helperRoot?.removeFromParent()

    this.helperRoot = null

    this.selectedIds.clear()

    this.hoveredId = null

    this.listeners.clear()

    this.registry = null

    this.camera = null

    this.pointerDown = null

    this.raycastCount = 0

    this.successfulPicks = 0

    this.missedPicks = 0

    this.selectionChanges = 0

    this.hoverChanges = 0

    this.initialized = false

  }

}
