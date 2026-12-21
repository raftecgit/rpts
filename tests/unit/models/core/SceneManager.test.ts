import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach
} from 'vitest'

import {
  Scene,
  Group,
  Object3D,
  Color,
  Fog,
  Mesh,
  AmbientLight
} from 'three'

import {
  SceneManager
} from '../../../../models/core/SceneManager'


describe('SceneManager', () => {

  let manager: SceneManager


  beforeEach(() => {

    manager = new SceneManager()

  })


  afterEach(() => {

    manager.dispose()

  })


  it('should create a scene manager', () => {

    expect(manager).toBeDefined()

    expect(manager.isInitialized())
      .toBe(false)

  })


  it('should initialize a Three.js scene', () => {

    manager.initialize()

    expect(manager.isInitialized())
      .toBe(true)

    expect(manager.getScene())
      .toBeInstanceOf(Scene)

  })


  it('should create ten default groups', () => {

    manager.initialize()

    expect(manager.getGroupNames())
      .toHaveLength(10)

    expect(manager.getScene().children)
      .toHaveLength(10)

  })


  it('should provide the equipment group', () => {

    manager.initialize()

    expect(manager.getGroup('equipment'))
      .toBeInstanceOf(Group)

  })


  it('should add objects to a group', () => {

    manager.initialize()

    const object = new Object3D()

    manager.addObject(
      'equipment',
      object
    )

    expect(
      manager.getGroup('equipment').children
    ).toContain(object)

  })


  it('should remove objects from a group', () => {

    manager.initialize()

    const object = new Object3D()

    manager.addObject('containers', object)

    manager.removeObject('containers', object)

    expect(
      manager.getGroup('containers').children
    ).toHaveLength(0)

  })


  it('should clear a group', () => {

    manager.initialize()

    manager.addObject(
      'vehicles',
      new Object3D()
    )

    manager.addObject(
      'vehicles',
      new Object3D()
    )

    manager.clearGroup('vehicles')

    expect(
      manager.getGroup('vehicles').children
    ).toHaveLength(0)

  })


  it('should control group visibility', () => {

    manager.initialize()

    manager.setGroupVisibility(
      'containers',
      false
    )

    expect(
      manager.isGroupVisible('containers')
    ).toBe(false)

    manager.setGroupVisibility(
      'containers',
      true
    )

    expect(
      manager.isGroupVisible('containers')
    ).toBe(true)

  })


  it('should update the background color', () => {

    manager.initialize()

    manager.setBackgroundColor(0xff0000)

    const background =
      manager.getScene().background as Color

    expect(background.getHex())
      .toBe(0xff0000)

  })


  it('should enable and disable fog', () => {

    manager.initialize()

    expect(manager.getScene().fog)
      .toBeNull()

    manager.setFogEnabled(true)

    expect(manager.getScene().fog)
      .toBeInstanceOf(Fog)

    manager.setFogEnabled(false)

    expect(manager.getScene().fog)
      .toBeNull()

  })


  it('should provide scene statistics', () => {

    manager.initialize()

    manager.addObject(
      'equipment',
      new Object3D()
    )

    const statistics =
      manager.getStatistics()

    expect(statistics.groups)
      .toBe(10)

    expect(statistics.totalObjects)
      .toBe(11)

  })


  it('should count meshes and lights', () => {

    manager.initialize()

    const mesh = new Mesh()

    try {

      manager.addObject('equipment', mesh)

      manager.addObject(
        'lighting',
        new AmbientLight()
      )

      const statistics =
        manager.getStatistics()

      expect(statistics.meshes).toBe(1)

      expect(statistics.lights).toBe(1)

      expect(statistics.visibleMeshes).toBe(1)

      manager.setGroupVisibility(
        'equipment',
        false
      )

      expect(
        manager.getStatistics().visibleMeshes
      ).toBe(0)

    } finally {

      mesh.geometry.dispose()

      if (Array.isArray(mesh.material)) {

        mesh.material.forEach(
          material => material.dispose()
        )

      } else {

        mesh.material.dispose()

      }

    }

  })


  it('should provide group statistics', () => {

    manager.initialize()

    const parent = new Object3D()

    parent.add(new Object3D())

    manager.addObject('containers', parent)

    const statistics =
      manager.getGroupStatistics('containers')

    expect(statistics.directChildren)
      .toBe(1)

    expect(statistics.totalObjects)
      .toBe(2)

  })


  it('should reject duplicate initialization', () => {

    manager.initialize()

    expect(() => manager.initialize())
      .toThrow(
        'SceneManager is already initialized.'
      )

  })


  it('should reject access before initialization', () => {

    expect(() => manager.getScene())
      .toThrow(
        'SceneManager is not initialized.'
      )

  })


  it('should reject circular hierarchies', () => {

    manager.initialize()

    expect(() => manager.addObject(

      'equipment',

      manager.getGroup('equipment')

    )).toThrow()

  })


  it('should reject moving managed groups', () => {

    manager.initialize()

    expect(() => manager.addObject(

      'equipment',

      manager.getGroup('containers')

    )).toThrow()

  })


  it('should dispose the scene', () => {

    manager.initialize()

    manager.dispose()

    expect(manager.isInitialized())
      .toBe(false)

    expect(manager.getGroupNames())
      .toHaveLength(0)

  })


  it('should support repeated disposal', () => {

    manager.initialize()

    manager.dispose()

    expect(() => manager.dispose())
      .not.toThrow()

  })


  it('should support reinitialization', () => {

    manager.initialize()

    manager.dispose()

    manager.initialize()

    expect(manager.isInitialized())
      .toBe(true)

    expect(manager.getGroupNames())
      .toHaveLength(10)

  })

})
