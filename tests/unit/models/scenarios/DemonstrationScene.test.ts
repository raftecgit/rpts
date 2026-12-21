import {

  describe,

  it,

  expect,

  beforeEach,

  afterEach

} from 'vitest'

import { SceneManager }
  from '../../../../models/core/SceneManager'

import { MaterialLibrary }
  from '../../../../models/materials/MaterialLibrary'

import { GeometryLibrary }
  from '../../../../models/geometries/GeometryLibrary'

import { ObjectRegistry }
  from '../../../../models/registry/ObjectRegistry'

import {

  DemonstrationScene,

  DEMO_CONTAINER_DEFINITIONS,

  DEMO_YARD_BLOCKS

} from '../../../../models/scenarios/DemonstrationScene'


describe('DemonstrationScene', () => {

  let sceneManager: SceneManager

  let materialLibrary: MaterialLibrary

  let geometryLibrary: GeometryLibrary

  let objectRegistry: ObjectRegistry

  let demonstrationScene: DemonstrationScene


  beforeEach(() => {

    sceneManager = new SceneManager()

    materialLibrary = new MaterialLibrary()

    geometryLibrary = new GeometryLibrary()

    objectRegistry = new ObjectRegistry()

    sceneManager.initialize()

    materialLibrary.initialize()

    geometryLibrary.initialize()

    objectRegistry.initialize()

    demonstrationScene = new DemonstrationScene(

      sceneManager,

      materialLibrary,

      geometryLibrary,

      objectRegistry

    )

  })


  afterEach(() => {

    demonstrationScene.dispose()

    objectRegistry.dispose()

    sceneManager.dispose()

    geometryLibrary.dispose()

    materialLibrary.dispose()

  })


  it('should create the demonstration scene', () => {

    expect(demonstrationScene).toBeDefined()

  })


  it('should start uninitialized', () => {

    expect(demonstrationScene.isInitialized())
      .toBe(false)

  })


  it('should initialize successfully', () => {

    demonstrationScene.initialize()

    expect(demonstrationScene.isInitialized())
      .toBe(true)

  })


  it('should define four yard blocks', () => {

    expect(DEMO_YARD_BLOCKS).toHaveLength(4)

  })


  it('should define three container types', () => {

    expect(Object.keys(DEMO_CONTAINER_DEFINITIONS))
      .toHaveLength(3)

  })


  it('should create four yard blocks', () => {

    demonstrationScene.initialize()

    expect(demonstrationScene.getStatistics().yardBlocks)
      .toBe(4)

  })


  it('should create forty containers', () => {

    demonstrationScene.initialize()

    expect(demonstrationScene.getStatistics().containers)
      .toBe(40)

  })


  it('should create ten 20ft containers', () => {

    demonstrationScene.initialize()

    expect(
      demonstrationScene.getStatistics().containers20ft
    ).toBe(10)

  })


  it('should create twenty 40ft containers', () => {

    demonstrationScene.initialize()

    expect(
      demonstrationScene.getStatistics().containers40ft
    ).toBe(20)

  })


  it('should create ten high cube containers', () => {

    demonstrationScene.initialize()

    expect(
      demonstrationScene.getStatistics().containers40ftHC
    ).toBe(10)

  })


  it('should represent seventy TEU', () => {

    demonstrationScene.initialize()

    expect(demonstrationScene.getStatistics().totalTEU)
      .toBe(70)

  })


  it('should register forty-four objects', () => {

    demonstrationScene.initialize()

    expect(objectRegistry.getStatistics().totalObjects)
      .toBe(44)

  })


  it('should register forty container objects', () => {

    demonstrationScene.initialize()

    expect(objectRegistry.getByCategory('CONTAINER'))
      .toHaveLength(40)

  })


  it('should register four yard objects', () => {

    demonstrationScene.initialize()

    expect(objectRegistry.getByCategory('YARD'))
      .toHaveLength(4)

  })


  it('should generate unique object IDs', () => {

    demonstrationScene.initialize()

    const ids = demonstrationScene.getRegisteredIds()

    expect(new Set(ids).size).toBe(44)

  })


  it('should attach yard objects to the scene', () => {

    demonstrationScene.initialize()

    expect(

      sceneManager
        .getGroup('infrastructure')
        .children

    ).toContain(demonstrationScene.getYardRoot())

  })


  it('should attach containers to the scene', () => {

    demonstrationScene.initialize()

    expect(

      sceneManager
        .getGroup('containers')
        .children

    ).toContain(demonstrationScene.getContainerRoot())

  })


  it('should create four container stacks', () => {

    demonstrationScene.initialize()

    expect(demonstrationScene.getStatistics().stacks)
      .toBe(4)

  })


  it('should make containers selectable', () => {

    demonstrationScene.initialize()

    const containers =
      objectRegistry.getByCategory('CONTAINER')

    expect(

      containers.every(record => record.selectable)

    ).toBe(true)

  })


  it('should reuse cached geometries', () => {

    demonstrationScene.initialize()

    expect(
      geometryLibrary.getStatistics().cachedGeometries
    ).toBe(4)

  })


  it('should reuse cached materials', () => {

    demonstrationScene.initialize()

    expect(
      materialLibrary.getStatistics().cachedMaterials
    ).toBe(6)

  })


  it('should position the first container above ground', () => {

    demonstrationScene.initialize()

    const position = objectRegistry
      .getTransformation('DEMO-CNT-000001')
      .position

    expect(position.y).toBeCloseTo(1.3955)

  })


  it('should position stacked containers correctly', () => {

    demonstrationScene.initialize()

    const position = objectRegistry
      .getTransformation('DEMO-CNT-000010')
      .position

    expect(position.y).toBeCloseTo(6.5775)

  })


  it('should provide container metadata', () => {

    demonstrationScene.initialize()

    const metadata =
      objectRegistry.getMetadata('DEMO-CNT-000001')

    expect(metadata.block).toBe('A01')

    expect(metadata.tier).toBe(1)

    expect(metadata.teu).toBe(1)

  })


  it('should support scene visibility changes', () => {

    demonstrationScene.initialize()

    demonstrationScene.setVisible(false)

    expect(demonstrationScene.getYardRoot()?.visible)
      .toBe(false)

    expect(demonstrationScene.getContainerRoot()?.visible)
      .toBe(false)

  })


  it('should reject duplicate initialization', () => {

    demonstrationScene.initialize()

    expect(() => demonstrationScene.initialize())
      .toThrow('already initialized')

  })


  it('should unregister objects during disposal', () => {

    demonstrationScene.initialize()

    demonstrationScene.dispose()

    expect(objectRegistry.getStatistics().totalObjects)
      .toBe(0)

  })


  it('should detach scene roots during disposal', () => {

    demonstrationScene.initialize()

    demonstrationScene.dispose()

    expect(

      sceneManager.getGroup('containers').children

    ).toHaveLength(0)

    expect(

      sceneManager.getGroup('infrastructure').children

    ).toHaveLength(0)

  })


  it('should preserve shared geometries during disposal', () => {

    demonstrationScene.initialize()

    demonstrationScene.dispose()

    expect(
      geometryLibrary.getStatistics().cachedGeometries
    ).toBe(4)

  })


  it('should preserve shared materials during disposal', () => {

    demonstrationScene.initialize()

    demonstrationScene.dispose()

    expect(
      materialLibrary.getStatistics().cachedMaterials
    ).toBe(6)

  })


  it('should reset statistics during disposal', () => {

    demonstrationScene.initialize()

    demonstrationScene.dispose()

    expect(demonstrationScene.getStatistics().containers)
      .toBe(0)

  })


  it('should support repeated disposal', () => {

    demonstrationScene.initialize()

    demonstrationScene.dispose()

    expect(() => demonstrationScene.dispose())
      .not.toThrow()

  })


  it('should support reinitialization after disposal', () => {

    demonstrationScene.initialize()

    demonstrationScene.dispose()

    demonstrationScene.initialize()

    expect(demonstrationScene.getStatistics().containers)
      .toBe(40)

  })

})
