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
  Object3D,
  BoxGeometry,
  MeshBasicMaterial
} from 'three'

import {
  ObjectRegistry
} from '../../../../models/registry/ObjectRegistry'

import {
  GeometryLibrary
} from '../../../../models/geometries/GeometryLibrary'

import {
  MaterialLibrary
} from '../../../../models/materials/MaterialLibrary'

import type {
  ObjectRegistration
} from '../../../../models/types/ObjectTypes'


describe('ObjectRegistry', () => {

  let registry: ObjectRegistry

  function createRegistration(
    overrides: Partial<ObjectRegistration> = {}
  ): ObjectRegistration {

    return {

      id: 'RTG-001',

      name: 'RTG Crane 001',

      category: 'EQUIPMENT',

      type: 'RTG',

      entityId: 'rtg-001',

      object: new Group(),

      ...overrides

    }

  }


  beforeEach(() => {

    registry = new ObjectRegistry()

  })


  afterEach(() => {

    registry.dispose()

  })


  it('should create the registry', () => {

    expect(registry).toBeDefined()

  })


  it('should not be initialized by default', () => {

    expect(registry.isInitialized()).toBe(false)

  })


  it('should initialize the registry', () => {

    registry.initialize()

    expect(registry.isInitialized()).toBe(true)

  })


  it('should reject duplicate initialization', () => {

    registry.initialize()

    expect(() => registry.initialize())
      .toThrow('already initialized')

  })


  it('should reject registration before initialization', () => {

    expect(() => registry.register(createRegistration()))
      .toThrow('not initialized')

  })


  it('should register an object', () => {

    registry.initialize()

    const record = registry.register(createRegistration())

    expect(record.id).toBe('RTG-001')

    expect(registry.has('RTG-001')).toBe(true)

  })


  it('should retrieve a registered object', () => {

    registry.initialize()

    const registration = createRegistration()

    registry.register(registration)

    expect(registry.getObject('RTG-001'))
      .toBe(registration.object)

  })


  it('should preserve object properties', () => {

    registry.initialize()

    registry.register(createRegistration())

    const record = registry.get('RTG-001')

    expect(record.name).toBe('RTG Crane 001')

    expect(record.category).toBe('EQUIPMENT')

    expect(record.type).toBe('RTG')

    expect(record.entityId).toBe('rtg-001')

  })


  it('should reject duplicate object IDs', () => {

    registry.initialize()

    registry.register(createRegistration())

    expect(() => registry.register(createRegistration()))
      .toThrow('already registered')

  })


  it('should reject duplicate Three.js objects', () => {

    registry.initialize()

    const registration = createRegistration()

    registry.register(registration)

    expect(() => registry.register({

      ...registration,

      id: 'RTG-002'

    })).toThrow('already registered')

  })


  it('should reject empty object IDs', () => {

    registry.initialize()

    expect(() => registry.register(createRegistration({

      id: ''

    }))).toThrow('Object ID is required')

  })


  it('should reject empty object names', () => {

    registry.initialize()

    expect(() => registry.register(createRegistration({

      name: ''

    }))).toThrow('Object name is required')

  })


  it('should reject empty object types', () => {

    registry.initialize()

    expect(() => registry.register(createRegistration({

      type: ''

    }))).toThrow('Object type is required')

  })


  it('should reject unknown objects', () => {

    registry.initialize()

    expect(() => registry.get('UNKNOWN'))
      .toThrow('not registered')

  })


  it('should map Three.js UUIDs', () => {

    registry.initialize()

    const registration = createRegistration()

    registry.register(registration)

    expect(
      registry.getByUUID(registration.object.uuid)?.id
    ).toBe('RTG-001')

  })


  it('should return undefined for unknown UUIDs', () => {

    registry.initialize()

    expect(registry.getByUUID('unknown'))
      .toBeUndefined()

  })


  it('should map operational entity IDs', () => {

    registry.initialize()

    registry.register(createRegistration())

    expect(registry.getByEntityId('rtg-001'))
      .toHaveLength(1)

  })


  it('should support multiple objects per entity', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.register(createRegistration({

      id: 'RTG-001-DETAIL'

    }))

    expect(registry.getByEntityId('rtg-001'))
      .toHaveLength(2)

  })


  it('should return empty results for unknown entities', () => {

    registry.initialize()

    expect(registry.getByEntityId('unknown'))
      .toEqual([])

  })


  it('should synchronize object userData', () => {

    registry.initialize()

    const registration = createRegistration()

    registry.register(registration)

    expect(registration.object.userData.rpts.objectId)
      .toBe('RTG-001')

  })


  it('should preserve unrelated userData', () => {

    registry.initialize()

    const object = new Group()

    object.userData.customValue = 123

    registry.register(createRegistration({ object }))

    expect(object.userData.customValue).toBe(123)

  })


  it('should resolve registered root objects', () => {

    registry.initialize()

    const registration = createRegistration()

    registry.register(registration)

    expect(
      registry.resolveObject(registration.object)?.id
    ).toBe('RTG-001')

  })


  it('should resolve child objects to registered parents', () => {

    registry.initialize()

    const root = new Group()

    const child = new Group()

    const grandchild = new Object3D()

    root.add(child)

    child.add(grandchild)

    registry.register(createRegistration({

      object: root

    }))

    expect(registry.resolveObject(grandchild)?.id)
      .toBe('RTG-001')

  })


  it('should resolve the nearest registered ancestor', () => {

    registry.initialize()

    const root = new Group()

    const child = new Group()

    const leaf = new Object3D()

    root.add(child)

    child.add(leaf)

    registry.register(createRegistration({

      object: root

    }))

    registry.register(createRegistration({

      id: 'RTG-TROLLEY-001',

      object: child

    }))

    expect(registry.resolveObject(leaf)?.id)
      .toBe('RTG-TROLLEY-001')

  })


  it('should ignore unregistered objects', () => {

    registry.initialize()

    expect(registry.resolveObject(new Group()))
      .toBeUndefined()

  })


  it('should list objects by category', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.register(createRegistration({

      id: 'TT-001',

      category: 'VEHICLE',

      type: 'TERMINAL_TRUCK'

    }))

    expect(registry.getByCategory('EQUIPMENT'))
      .toHaveLength(1)

  })


  it('should list objects by type', () => {

    registry.initialize()

    registry.register(createRegistration())

    expect(registry.getByType('RTG'))
      .toHaveLength(1)

  })


  it('should list registered IDs', () => {

    registry.initialize()

    registry.register(createRegistration())

    expect(registry.getIds()).toEqual(['RTG-001'])

  })


  it('should support text search', () => {

    registry.initialize()

    registry.register(createRegistration())

    expect(registry.search({

      query: 'crane'

    })).toHaveLength(1)

  })


  it('should support case-insensitive search', () => {

    registry.initialize()

    registry.register(createRegistration())

    expect(registry.search({

      query: 'rtg-001'

    })).toHaveLength(1)

  })


  it('should support combined filters', () => {

    registry.initialize()

    registry.register(createRegistration())

    expect(registry.search({

      category: 'EQUIPMENT',

      type: 'RTG',

      selectable: true,

      visible: true

    })).toHaveLength(1)

  })


  it('should update object names', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.setName('RTG-001', 'Updated RTG')

    expect(registry.get('RTG-001').name)
      .toBe('Updated RTG')

    expect(registry.getObject('RTG-001').name)
      .toBe('Updated RTG')

  })


  it('should update object visibility', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.setVisible('RTG-001', false)

    expect(registry.isVisible('RTG-001')).toBe(false)

  })


  it('should consider parent visibility', () => {

    registry.initialize()

    const parent = new Group()

    const child = new Group()

    parent.add(child)

    parent.visible = false

    registry.register(createRegistration({

      object: child

    }))

    expect(registry.isVisible('RTG-001')).toBe(true)

    expect(registry.isEffectivelyVisible('RTG-001'))
      .toBe(false)

  })


  it('should preserve initial visibility', () => {

    registry.initialize()

    registry.register(createRegistration({

      visible: false

    }))

    expect(registry.get('RTG-001').visible).toBe(false)

  })


  it('should update object selectability', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.setSelectable('RTG-001', false)

    expect(registry.isSelectable('RTG-001'))
      .toBe(false)

  })


  it('should list selectable objects', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.register(createRegistration({

      id: 'HELPER-001',

      category: 'HELPER',

      selectable: false

    }))

    expect(registry.getSelectableObjects())
      .toHaveLength(1)

  })


  it('should exclude hidden objects from selectable objects', () => {

    registry.initialize()

    registry.register(createRegistration({

      visible: false

    }))

    expect(registry.getSelectableObjects())
      .toHaveLength(0)

  })


  it('should update category visibility', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.register(createRegistration({

      id: 'RTG-002'

    }))

    registry.setCategoryVisibility('EQUIPMENT', false)

    expect(registry.getStatistics().hiddenObjects)
      .toBe(2)

  })


  it('should preserve registration metadata', () => {

    registry.initialize()

    registry.register(createRegistration({

      metadata: {

        manufacturer: 'Demo Manufacturer',

        capacity: 40,

        operational: true

      }

    }))

    expect(registry.getMetadata('RTG-001').capacity)
      .toBe(40)

  })


  it('should update metadata', () => {

    registry.initialize()

    registry.register(createRegistration({

      metadata: {

        capacity: 40

      }

    }))

    registry.updateMetadata('RTG-001', {

      status: 'READY'

    })

    expect(registry.getMetadata('RTG-001')).toEqual({

      capacity: 40,

      status: 'READY'

    })

  })


  it('should replace metadata', () => {

    registry.initialize()

    registry.register(createRegistration({

      metadata: {

        capacity: 40

      }

    }))

    registry.setMetadata('RTG-001', {

      status: 'READY'

    })

    expect(registry.getMetadata('RTG-001')).toEqual({

      status: 'READY'

    })

  })


  it('should provide immutable metadata snapshots', () => {

    registry.initialize()

    registry.register(createRegistration())

    expect(
      Object.isFrozen(registry.getMetadata('RTG-001'))
    ).toBe(true)

  })


  it('should retrieve object transformations', () => {

    registry.initialize()

    registry.register(createRegistration())

    expect(registry.getTransformation('RTG-001')).toEqual({

      position: { x: 0, y: 0, z: 0 },

      rotation: { x: 0, y: 0, z: 0 },

      scale: { x: 1, y: 1, z: 1 }

    })

  })


  it('should update object positions', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.setTransformation('RTG-001', {

      position: {

        x: 100,

        y: 5,

        z: 200

      }

    })

    expect(
      registry.getTransformation('RTG-001').position
    ).toEqual({

      x: 100,

      y: 5,

      z: 200

    })

  })


  it('should support partial transformations', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.setTransformation('RTG-001', {

      position: { x: 100, z: 200 }

    })

    registry.setTransformation('RTG-001', {

      position: { y: 10 }

    })

    expect(
      registry.getTransformation('RTG-001').position
    ).toEqual({

      x: 100,

      y: 10,

      z: 200

    })

  })


  it('should update object rotations', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.setTransformation('RTG-001', {

      rotation: {

        y: Math.PI / 2

      }

    })

    expect(
      registry.getTransformation('RTG-001').rotation.y
    ).toBeCloseTo(Math.PI / 2)

  })


  it('should update object scale', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.setTransformation('RTG-001', {

      scale: {

        x: 2,

        y: 2,

        z: 2

      }

    })

    expect(
      registry.getTransformation('RTG-001').scale
    ).toEqual({

      x: 2,

      y: 2,

      z: 2

    })

  })


  it('should reject invalid transformations', () => {

    registry.initialize()

    registry.register(createRegistration())

    expect(() => registry.setTransformation('RTG-001', {

      position: {

        x: Infinity

      }

    })).toThrow('Invalid object transformation')

  })


  it('should reject invalid scale', () => {

    registry.initialize()

    registry.register(createRegistration())

    expect(() => registry.setTransformation('RTG-001', {

      scale: {

        x: 0

      }

    })).toThrow('Object scale must be positive')

  })


  it('should calculate registry statistics', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.register(createRegistration({

      id: 'RTG-002',

      entityId: 'rtg-002',

      visible: false,

      selectable: false

    }))

    const statistics = registry.getStatistics()

    expect(statistics.totalObjects).toBe(2)

    expect(statistics.visibleObjects).toBe(1)

    expect(statistics.hiddenObjects).toBe(1)

    expect(statistics.selectableObjects).toBe(1)

    expect(statistics.nonSelectableObjects).toBe(1)

    expect(statistics.mappedEntities).toBe(2)

    expect(statistics.categories.EQUIPMENT).toBe(2)

  })


  it('should unregister objects', () => {

    registry.initialize()

    registry.register(createRegistration())

    expect(registry.unregister('RTG-001')).toBe(true)

    expect(registry.has('RTG-001')).toBe(false)

  })


  it('should remove UUID mappings on unregister', () => {

    registry.initialize()

    const registration = createRegistration()

    registry.register(registration)

    registry.unregister('RTG-001')

    expect(registry.getByUUID(registration.object.uuid))
      .toBeUndefined()

  })


  it('should remove entity mappings on unregister', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.unregister('RTG-001')

    expect(registry.getByEntityId('rtg-001'))
      .toHaveLength(0)

  })


  it('should preserve remaining entity mappings', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.register(createRegistration({

      id: 'RTG-002'

    }))

    registry.unregister('RTG-001')

    expect(registry.getByEntityId('rtg-001'))
      .toHaveLength(1)

  })


  it('should not remove objects from their scene parent', () => {

    registry.initialize()

    const parent = new Group()

    const child = new Group()

    parent.add(child)

    registry.register(createRegistration({

      object: child

    }))

    registry.unregister('RTG-001')

    expect(child.parent).toBe(parent)

  })


  it('should not dispose geometry or material resources', () => {

    registry.initialize()

    const geometry = new BoxGeometry()

    const material = new MeshBasicMaterial()

    const mesh = new Mesh(geometry, material)

    const geometrySpy = vi.spyOn(geometry, 'dispose')

    const materialSpy = vi.spyOn(material, 'dispose')

    try {

      registry.register(createRegistration({

        object: mesh

      }))

      registry.dispose()

      expect(geometrySpy).not.toHaveBeenCalled()

      expect(materialSpy).not.toHaveBeenCalled()

    } finally {

      geometry.dispose()

      material.dispose()

    }

  })


  it('should clear all registered objects', () => {

    registry.initialize()

    registry.register(createRegistration())

    registry.clear()

    expect(registry.getStatistics().totalObjects)
      .toBe(0)

    expect(registry.isInitialized()).toBe(true)

  })


  it('should support repeated disposal', () => {

    registry.initialize()

    registry.dispose()

    expect(() => registry.dispose()).not.toThrow()

  })


  it('should support reinitialization', () => {

    registry.initialize()

    registry.dispose()

    registry.initialize()

    expect(registry.isInitialized()).toBe(true)

    expect(registry.getIds()).toHaveLength(0)

  })


  it('should integrate with rendering resource libraries', () => {

    const geometries = new GeometryLibrary()

    const materials = new MaterialLibrary()

    registry.initialize()

    geometries.initialize()

    materials.initialize()

    try {

      const mesh = new Mesh(

        geometries.get('container-40ft'),

        materials.getStandard('container-red')

      )

      registry.register({

        id: 'CNT-000001',

        name: 'Container 000001',

        category: 'CONTAINER',

        type: 'CONTAINER_40FT',

        entityId: 'container-000001',

        geometryId: 'container-40ft',

        materialId: 'container-red',

        object: mesh

      })

      expect(registry.getObject('CNT-000001'))
        .toBe(mesh)

      expect(registry.get('CNT-000001').geometryId)
        .toBe('container-40ft')

      expect(registry.get('CNT-000001').materialId)
        .toBe('container-red')

    } finally {

      registry.dispose()

      geometries.dispose()

      materials.dispose()

    }

  })

})
