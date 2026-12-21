import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi
} from 'vitest'

import {
  Group,
  Mesh,
  BoxGeometry,
  MeshBasicMaterial,
  PerspectiveCamera,
  OrthographicCamera,
  Box3Helper
} from 'three'

import {
  InteractionManager
} from '../../../../models/interaction/InteractionManager'

import {
  ObjectRegistry
} from '../../../../models/registry/ObjectRegistry'


describe('InteractionManager', () => {

  let manager: InteractionManager

  let registry: ObjectRegistry

  let camera: PerspectiveCamera

  let helpers: Group

  let scene: Group

  let geometry: BoxGeometry

  let material: MeshBasicMaterial


  function registerObject(
    id: string,
    x = 0,
    selectable = true
  ): Mesh {

    const mesh = new Mesh(geometry, material)

    mesh.position.set(x, 0, 0)

    scene.add(mesh)

    registry.register({

      id,

      name: id,

      category: 'CONTAINER',

      type: 'CONTAINER_40FT',

      entityId: `entity-${id}`,

      selectable,

      object: mesh

    })

    return mesh

  }


  beforeEach(() => {

    registry = new ObjectRegistry()

    registry.initialize()

    camera = new PerspectiveCamera(
      60, 1, 0.1, 1000
    )

    camera.position.set(0, 0, 10)

    camera.lookAt(0, 0, 0)

    camera.updateProjectionMatrix()

    camera.updateMatrixWorld(true)

    scene = new Group()

    helpers = new Group()

    geometry = new BoxGeometry(2, 2, 2)

    material = new MeshBasicMaterial()

    manager = new InteractionManager()

  })


  afterEach(() => {

    manager.dispose()

    registry.dispose()

    scene.clear()

    geometry.dispose()

    material.dispose()

  })


  it('should create the interaction manager', () => {

    expect(manager).toBeDefined()

  })


  it('should not be initialized by default', () => {

    expect(manager.isInitialized()).toBe(false)

  })


  it('should initialize without a DOM element', () => {

    manager.initialize(registry, camera, helpers)

    expect(manager.isInitialized()).toBe(true)

  })


  it('should create the interaction helper group', () => {

    manager.initialize(registry, camera, helpers)

    expect(helpers.children).toHaveLength(1)

  })


  it('should reject duplicate initialization', () => {

    manager.initialize(registry, camera, helpers)

    expect(() => {

      manager.initialize(registry, camera, helpers)

    }).toThrow('already initialized')

  })


  it('should require an initialized registry', () => {

    registry.dispose()

    expect(() => {

      manager.initialize(registry, camera, helpers)

    }).toThrow('must be initialized')

  })


  it('should reject invalid interaction colors', () => {

    expect(() => new InteractionManager({

      selectionColor: -1

    })).toThrow('Invalid interaction color')

  })


  it('should reject invalid movement thresholds', () => {

    expect(() => new InteractionManager({

      clickMovementThreshold: -1

    })).toThrow('Invalid click movement threshold')

  })


  it('should reject invalid raycaster distances', () => {

    expect(() => new InteractionManager({

      raycasterNear: 100,

      raycasterFar: 50

    })).toThrow('Invalid raycaster far distance')

  })


  it('should normalize the viewport center', () => {

    expect(

      InteractionManager.normalizePointer(
        400, 300,
        {
          left: 0,
          top: 0,
          width: 800,
          height: 600
        }
      )

    ).toEqual({ x: 0, y: 0 })

  })


  it('should normalize the top-left corner', () => {

    expect(

      InteractionManager.normalizePointer(
        0, 0,
        {
          left: 0,
          top: 0,
          width: 800,
          height: 600
        }
      )

    ).toEqual({ x: -1, y: 1 })

  })


  it('should normalize the bottom-right corner', () => {

    expect(

      InteractionManager.normalizePointer(
        800, 600,
        {
          left: 0,
          top: 0,
          width: 800,
          height: 600
        }
      )

    ).toEqual({ x: 1, y: -1 })

  })


  it('should consider viewport offsets', () => {

    expect(

      InteractionManager.normalizePointer(
        500, 350,
        {
          left: 100,
          top: 50,
          width: 800,
          height: 600
        }
      )

    ).toEqual({ x: 0, y: 0 })

  })


  it('should reject invalid viewport dimensions', () => {

    expect(() => {

      InteractionManager.normalizePointer(
        0, 0,
        {
          left: 0,
          top: 0,
          width: 0,
          height: 600
        }
      )

    }).toThrow('Invalid pointer viewport')

  })


  it('should pick an object at the viewport center', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    expect(manager.pick(0, 0)?.objectId)
      .toBe('CNT-001')

  })


  it('should return operational entity IDs', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    expect(manager.pick(0, 0)?.entityId)
      .toBe('entity-CNT-001')

  })


  it('should return intersection distance', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    expect(manager.pick(0, 0)?.distance)
      .toBeCloseTo(9)

  })


  it('should return intersection coordinates', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    expect(manager.pick(0, 0)?.point.z)
      .toBeCloseTo(1)

  })


  it('should return null for missed picks', () => {

    registerObject('CNT-001', 100)

    manager.initialize(registry, camera, helpers)

    expect(manager.pick(0, 0)).toBeNull()

  })


  it('should ignore non-selectable objects', () => {

    registerObject('CNT-001', 0, false)

    manager.initialize(registry, camera, helpers)

    expect(manager.pick(0, 0)).toBeNull()

  })


  it('should ignore hidden objects', () => {

    registerObject('CNT-001')

    registry.setVisible('CNT-001', false)

    manager.initialize(registry, camera, helpers)

    expect(manager.pick(0, 0)).toBeNull()

  })


  it('should ignore objects with hidden parents', () => {

    registerObject('CNT-001')

    scene.visible = false

    manager.initialize(registry, camera, helpers)

    expect(manager.pick(0, 0)).toBeNull()

  })


  it('should resolve child meshes to registered groups', () => {

    const root = new Group()

    const mesh = new Mesh(geometry, material)

    root.add(mesh)

    scene.add(root)

    registry.register({

      id: 'RTG-001',

      name: 'RTG 001',

      category: 'EQUIPMENT',

      type: 'RTG',

      object: root

    })

    manager.initialize(registry, camera, helpers)

    expect(manager.pick(0, 0)?.objectId)
      .toBe('RTG-001')

  })


  it('should select the nearest intersected object', () => {

    registerObject('CNT-001')

    const near = registerObject('CNT-002')

    near.position.z = 4

    manager.initialize(registry, camera, helpers)

    expect(manager.pick(0, 0)?.objectId)
      .toBe('CNT-002')

  })


  it('should support orthographic cameras', () => {

    registerObject('CNT-001')

    const orthographic = new OrthographicCamera(
      -5, 5, 5, -5, 0.1, 1000
    )

    orthographic.position.set(0, 0, 10)

    orthographic.lookAt(0, 0, 0)

    orthographic.updateProjectionMatrix()

    manager.initialize(registry, camera, helpers)

    manager.setCamera(orthographic)

    expect(manager.pick(0, 0)?.objectId)
      .toBe('CNT-001')

  })


  it('should select an object programmatically', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    expect(manager.select('CNT-001')).toBe(true)

    expect(manager.isSelected('CNT-001')).toBe(true)

  })


  it('should replace the current selection', () => {

    registerObject('CNT-001')

    registerObject('CNT-002', 5)

    manager.initialize(registry, camera, helpers)

    manager.select('CNT-001')

    manager.select('CNT-002')

    expect(manager.getSelectedIds())
      .toEqual(['CNT-002'])

  })


  it('should add objects to the selection', () => {

    registerObject('CNT-001')

    registerObject('CNT-002', 5)

    manager.initialize(registry, camera, helpers)

    manager.select('CNT-001')

    manager.select('CNT-002', 'ADD')

    expect(manager.getSelectedIds())
      .toEqual(['CNT-001', 'CNT-002'])

  })


  it('should toggle selected objects', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.select('CNT-001', 'TOGGLE')

    manager.select('CNT-001', 'TOGGLE')

    expect(manager.getSelectedIds()).toEqual([])

  })


  it('should select multiple objects', () => {

    registerObject('CNT-001')

    registerObject('CNT-002', 5)

    manager.initialize(registry, camera, helpers)

    manager.selectMany([
      'CNT-001',
      'CNT-002'
    ])

    expect(manager.getSelectedIds()).toHaveLength(2)

  })


  it('should reject unknown selection IDs', () => {

    manager.initialize(registry, camera, helpers)

    expect(manager.select('UNKNOWN')).toBe(false)

  })


  it('should reject non-selectable objects', () => {

    registerObject('CNT-001', 0, false)

    manager.initialize(registry, camera, helpers)

    expect(manager.select('CNT-001')).toBe(false)

  })


  it('should deselect individual objects', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.select('CNT-001')

    manager.deselect('CNT-001')

    expect(manager.isSelected('CNT-001')).toBe(false)

  })


  it('should clear the current selection', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.select('CNT-001')

    manager.clearSelection()

    expect(manager.getSelectedIds()).toEqual([])

  })


  it('should support single-selection mode', () => {

    registerObject('CNT-001')

    registerObject('CNT-002', 5)

    manager.initialize(registry, camera, helpers)

    manager.setMultiSelectionEnabled(false)

    manager.select('CNT-001')

    manager.select('CNT-002', 'ADD')

    expect(manager.getSelectedIds())
      .toEqual(['CNT-002'])

  })


  it('should disable object selection', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.setSelectionEnabled(false)

    expect(manager.select('CNT-001')).toBe(false)

  })


  it('should set the hovered object', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.setHovered('CNT-001')

    expect(manager.getHoveredId()).toBe('CNT-001')

  })


  it('should clear the hovered object', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.setHovered('CNT-001')

    manager.setHovered(null)

    expect(manager.getHoveredId()).toBeNull()

  })


  it('should disable hover detection', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.setHoverEnabled(false)

    manager.setHovered('CNT-001')

    expect(manager.getHoveredId()).toBeNull()

  })


  it('should create selection bounding boxes', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.select('CNT-001')

    expect(helpers.children[0].children[0])
      .toBeInstanceOf(Box3Helper)

  })


  it('should preserve original object materials', () => {

    const mesh = registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.select('CNT-001')

    expect(mesh.material).toBe(material)

  })


  it('should disable selection highlights', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.select('CNT-001')

    manager.setHighlightEnabled(false)

    expect(manager.getStatistics().selectionHelpers)
      .toBe(0)

    expect(manager.isSelected('CNT-001')).toBe(true)

  })


  it('should update bounding boxes after movement', () => {

    const mesh = registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.select('CNT-001')

    mesh.position.x = 20

    manager.update()

    const helper =
      helpers.children[0].children[0] as Box3Helper

    expect(helper.box.min.x).toBeCloseTo(19)

    expect(helper.box.max.x).toBeCloseTo(21)

  })


  it('should remove unregistered objects from selection', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.select('CNT-001')

    registry.unregister('CNT-001')

    manager.update()

    expect(manager.getSelectedIds()).toEqual([])

  })


  it('should emit selection change events', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    const listener = vi.fn()

    manager.subscribe(listener)

    manager.select('CNT-001')

    expect(listener).toHaveBeenCalledWith({

      type: 'SELECTION_CHANGED',

      selectedIds: ['CNT-001'],

      hoveredId: null

    })

  })


  it('should emit hover change events', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    const listener = vi.fn()

    manager.subscribe(listener)

    manager.setHovered('CNT-001')

    expect(listener).toHaveBeenCalledWith({

      type: 'HOVER_CHANGED',

      selectedIds: [],

      hoveredId: 'CNT-001'

    })

  })


  it('should support event unsubscription', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    const listener = vi.fn()

    const unsubscribe = manager.subscribe(listener)

    unsubscribe()

    manager.select('CNT-001')

    expect(listener).not.toHaveBeenCalled()

  })


  it('should calculate raycasting statistics', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.pick(0, 0)

    manager.pick(0.99, 0.99)

    const statistics = manager.getStatistics()

    expect(statistics.raycastCount).toBe(2)

    expect(statistics.successfulPicks).toBe(1)

    expect(statistics.missedPicks).toBe(1)

  })


  it('should disable interaction', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.setEnabled(false)

    expect(manager.pick(0, 0)).toBeNull()

    expect(manager.select('CNT-001')).toBe(false)

  })


  it('should dispose selection helper resources', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.select('CNT-001')

    const helper =
      helpers.children[0].children[0] as Box3Helper

    const spy = vi.spyOn(helper, 'dispose')

    manager.dispose()

    expect(spy).toHaveBeenCalledTimes(1)

  })


  it('should preserve registered object resources', () => {

    registerObject('CNT-001')

    manager.initialize(registry, camera, helpers)

    manager.select('CNT-001')

    const geometrySpy = vi.spyOn(geometry, 'dispose')

    const materialSpy = vi.spyOn(material, 'dispose')

    manager.dispose()

    expect(geometrySpy).not.toHaveBeenCalled()

    expect(materialSpy).not.toHaveBeenCalled()

  })


  it('should remove interaction helpers on disposal', () => {

    manager.initialize(registry, camera, helpers)

    manager.dispose()

    expect(helpers.children).toHaveLength(0)

  })


  it('should support repeated disposal', () => {

    manager.dispose()

    expect(() => manager.dispose()).not.toThrow()

  })


  it('should support reinitialization', () => {

    manager.initialize(registry, camera, helpers)

    manager.dispose()

    manager.initialize(registry, camera, helpers)

    expect(manager.isInitialized()).toBe(true)

  })

})
