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
  Line
} from 'three'

import {
  GroundPlane
} from '../../../../models/environment/GroundPlane'

import {
  SceneManager
} from '../../../../models/core/SceneManager'


describe('GroundPlane', () => {

  let ground: GroundPlane

  let parent: Group


  beforeEach(() => {

    ground = new GroundPlane()

    parent = new Group()

  })


  afterEach(() => {

    ground.dispose()

  })


  it('should create a ground plane', () => {

    expect(ground).toBeDefined()

  })


  it('should not be initialized by default', () => {

    expect(ground.isInitialized()).toBe(false)

  })


  it('should initialize the environment', () => {

    ground.initialize(parent)

    expect(ground.isInitialized()).toBe(true)

  })


  it('should attach the environment to its parent', () => {

    ground.initialize(parent)

    expect(parent.children)
      .toContain(ground.getRoot())

  })


  it('should create three environment objects', () => {

    ground.initialize(parent)

    expect(ground.getRoot().children)
      .toHaveLength(3)

  })


  it('should create the land surface', () => {

    ground.initialize(parent)

    expect(ground.getLandSurface())
      .toBeInstanceOf(Mesh)

  })


  it('should create the water surface', () => {

    ground.initialize(parent)

    expect(ground.getWaterSurface())
      .toBeInstanceOf(Mesh)

  })


  it('should create the quay reference', () => {

    ground.initialize(parent)

    expect(ground.getQuayReference())
      .toBeInstanceOf(Line)

  })


  it('should use default terminal dimensions', () => {

    const dimensions = ground.getDimensions()

    expect(dimensions.terminalLength).toBe(1200)

    expect(dimensions.terminalWidth).toBe(800)

    expect(dimensions.quayLength).toBe(1000)

    expect(dimensions.waterWidth).toBe(400)

  })


  it('should calculate land area', () => {

    expect(ground.getDimensions().landArea)
      .toBe(960000)

  })


  it('should calculate water area', () => {

    expect(ground.getDimensions().waterArea)
      .toBe(480000)

  })


  it('should calculate total area', () => {

    expect(ground.getDimensions().totalArea)
      .toBe(1440000)

  })


  it('should position the land surface correctly', () => {

    ground.initialize(parent)

    expect(
      ground.getLandSurface().position.toArray()
    ).toEqual([600, 0, 400])

  })


  it('should position the water surface correctly', () => {

    ground.initialize(parent)

    expect(
      ground.getWaterSurface().position.toArray()
    ).toEqual([600, -2, -200])

  })


  it('should orient the land surface horizontally', () => {

    ground.initialize(parent)

    expect(ground.getLandSurface().rotation.x)
      .toBeCloseTo(-Math.PI / 2)

  })


  it('should orient the water surface horizontally', () => {

    ground.initialize(parent)

    expect(ground.getWaterSurface().rotation.x)
      .toBeCloseTo(-Math.PI / 2)

  })


  it('should enable ground shadow reception', () => {

    ground.initialize(parent)

    expect(ground.getLandSurface().receiveShadow)
      .toBe(true)

  })


  it('should calculate environment bounds', () => {

    expect(ground.getBounds()).toEqual({

      min: {
        x: 0,
        y: -2,
        z: -400
      },

      max: {
        x: 1200,
        y: 0.02,
        z: 800
      }

    })

  })


  it('should control environment visibility', () => {

    ground.initialize(parent)

    ground.setVisible(false)

    expect(ground.isVisible()).toBe(false)

    ground.setVisible(true)

    expect(ground.isVisible()).toBe(true)

  })


  it('should control land visibility', () => {

    ground.initialize(parent)

    ground.setLandVisible(false)

    expect(ground.getLandSurface().visible)
      .toBe(false)

  })


  it('should control water visibility', () => {

    ground.initialize(parent)

    ground.setWaterVisible(false)

    expect(ground.getWaterSurface().visible)
      .toBe(false)

  })


  it('should control quay visibility', () => {

    ground.initialize(parent)

    ground.setQuayVisible(false)

    expect(ground.getQuayReference().visible)
      .toBe(false)

  })


  it('should update ground color', () => {

    ground.initialize(parent)

    ground.setGroundColor(0xff0000)

    expect(
      ground.getLandSurface().material.color.getHex()
    ).toBe(0xff0000)

  })


  it('should update water color', () => {

    ground.initialize(parent)

    ground.setWaterColor(0x0000ff)

    expect(
      ground.getWaterSurface().material.color.getHex()
    ).toBe(0x0000ff)

  })


  it('should update quay color', () => {

    ground.initialize(parent)

    ground.setQuayColor(0xffffff)

    expect(
      ground.getQuayReference().material.color.getHex()
    ).toBe(0xffffff)

  })


  it('should control shadow reception', () => {

    ground.initialize(parent)

    ground.setReceiveShadow(false)

    expect(ground.getLandSurface().receiveShadow)
      .toBe(false)

  })


  it('should support custom dimensions', () => {

    const customGround = new GroundPlane({

      terminalLength: 2000,

      terminalWidth: 1000,

      quayLength: 1800,

      waterWidth: 500

    })

    expect(customGround.getDimensions().landArea)
      .toBe(2000000)

    expect(customGround.getDimensions().waterArea)
      .toBe(1000000)

    customGround.dispose()

  })


  it('should reject invalid dimensions', () => {

    expect(() => new GroundPlane({

      terminalLength: -100

    })).toThrow(
      'Invalid ground dimensions.'
    )

  })


  it('should reject an oversized quay', () => {

    expect(() => new GroundPlane({

      quayLength: 2000

    })).toThrow(
      'Quay length exceeds terminal length.'
    )

  })


  it('should reject invalid environment levels', () => {

    expect(() => new GroundPlane({

      waterLevel: 10

    })).toThrow(
      'Invalid environment levels.'
    )

  })


  it('should reject invalid material configuration', () => {

    expect(() => new GroundPlane({

      groundRoughness: 2

    })).toThrow(
      'Invalid environment material configuration.'
    )

  })


  it('should reject duplicate initialization', () => {

    ground.initialize(parent)

    expect(() => ground.initialize(parent))
      .toThrow(
        'GroundPlane is already initialized.'
      )

  })


  it('should reject access before initialization', () => {

    expect(() => ground.getRoot())
      .toThrow(
        'GroundPlane is not initialized.'
      )

  })


  it('should provide environment state', () => {

    ground.initialize(parent)

    const state = ground.getState()

    expect(state.initialized).toBe(true)

    expect(state.visible).toBe(true)

    expect(state.landVisible).toBe(true)

    expect(state.waterVisible).toBe(true)

    expect(state.quayVisible).toBe(true)

  })


  it('should dispose geometries and materials', () => {

    ground.initialize(parent)

    const geometryDispose = vi.spyOn(

      ground.getLandSurface().geometry,

      'dispose'

    )

    const materialDispose = vi.spyOn(

      ground.getLandSurface().material,

      'dispose'

    )

    ground.dispose()

    expect(geometryDispose)
      .toHaveBeenCalledTimes(1)

    expect(materialDispose)
      .toHaveBeenCalledTimes(1)

  })


  it('should remove the environment from its parent', () => {

    ground.initialize(parent)

    ground.dispose()

    expect(parent.children).toHaveLength(0)

    expect(ground.isInitialized()).toBe(false)

  })


  it('should support repeated disposal', () => {

    ground.dispose()

    expect(() => ground.dispose())
      .not.toThrow()

  })


  it('should support reinitialization', () => {

    ground.initialize(parent)

    ground.dispose()

    ground.initialize(parent)

    expect(ground.isInitialized()).toBe(true)

    expect(parent.children).toHaveLength(1)

  })


  it('should integrate with SceneManager', () => {

    const sceneManager = new SceneManager()

    sceneManager.initialize()

    const environment =
      sceneManager.getGroup('environment')

    try {

      ground.initialize(environment)

      expect(environment.children)
        .toContain(ground.getRoot())

      expect(sceneManager.getStatistics().meshes)
        .toBe(2)

    } finally {

      ground.dispose()

      sceneManager.dispose()

    }

  })

})
