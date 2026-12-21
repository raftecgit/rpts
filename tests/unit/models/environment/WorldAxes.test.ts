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
  ArrowHelper,
  Mesh,
  Vector3
} from 'three'

import {
  WorldAxes
} from '../../../../models/environment/WorldAxes'

import {
  SceneManager
} from '../../../../models/core/SceneManager'


describe('WorldAxes', () => {

  let axes: WorldAxes

  let parent: Group


  beforeEach(() => {

    axes = new WorldAxes()

    parent = new Group()

  })


  afterEach(() => {

    axes.dispose()

  })


  it('should create world axes', () => {

    expect(axes).toBeDefined()

  })


  it('should not be initialized by default', () => {

    expect(axes.isInitialized()).toBe(false)

  })


  it('should initialize world axes', () => {

    axes.initialize(parent)

    expect(axes.isInitialized()).toBe(true)

  })


  it('should attach world axes to its parent', () => {

    axes.initialize(parent)

    expect(parent.children)
      .toContain(axes.getRoot())

  })


  it('should create three positive axes', () => {

    axes.initialize(parent)

    expect(axes.getStatistics().positiveAxes)
      .toBe(3)

  })


  it('should create three negative axes', () => {

    axes.initialize(parent)

    expect(axes.getStatistics().negativeAxes)
      .toBe(3)

  })


  it('should create six axes in total', () => {

    axes.initialize(parent)

    expect(axes.getStatistics().totalAxes)
      .toBe(6)

  })


  it('should create an X axis', () => {

    axes.initialize(parent)

    expect(axes.getPositiveAxis('X'))
      .toBeInstanceOf(ArrowHelper)

  })


  it('should create a Y axis', () => {

    axes.initialize(parent)

    expect(axes.getPositiveAxis('Y'))
      .toBeInstanceOf(ArrowHelper)

  })


  it('should create a Z axis', () => {

    axes.initialize(parent)

    expect(axes.getPositiveAxis('Z'))
      .toBeInstanceOf(ArrowHelper)

  })


  it('should create an origin marker', () => {

    axes.initialize(parent)

    expect(axes.getOriginMarker())
      .toBeInstanceOf(Mesh)

  })


  it('should position the marker at world origin', () => {

    axes.initialize(parent)

    expect(
      axes.getOriginMarker().position.toArray()
    ).toEqual([0, 0, 0])

  })


  it('should use default axis lengths', () => {

    const config = axes.getConfiguration()

    expect(config.xLength).toBe(100)

    expect(config.yLength).toBe(100)

    expect(config.zLength).toBe(100)

  })


  it('should use standard axis colors', () => {

    const config = axes.getConfiguration()

    expect(config.xColor).toBe(0xff0000)

    expect(config.yColor).toBe(0x00ff00)

    expect(config.zColor).toBe(0x0000ff)

  })


  it('should orient positive X correctly', () => {

    axes.initialize(parent)

    const direction = new Vector3(0, 1, 0)
      .applyQuaternion(
        axes.getPositiveAxis('X').quaternion
      )

    expect(direction.x).toBeCloseTo(1)

    expect(direction.y).toBeCloseTo(0)

    expect(direction.z).toBeCloseTo(0)

  })


  it('should orient positive Y correctly', () => {

    axes.initialize(parent)

    const direction = new Vector3(0, 1, 0)
      .applyQuaternion(
        axes.getPositiveAxis('Y').quaternion
      )

    expect(direction.y).toBeCloseTo(1)

  })


  it('should orient positive Z correctly', () => {

    axes.initialize(parent)

    const direction = new Vector3(0, 1, 0)
      .applyQuaternion(
        axes.getPositiveAxis('Z').quaternion
      )

    expect(direction.z).toBeCloseTo(1)

  })


  it('should orient negative Z correctly', () => {

    axes.initialize(parent)

    const direction = new Vector3(0, 1, 0)
      .applyQuaternion(
        axes.getNegativeAxis('Z').quaternion
      )

    expect(direction.z).toBeCloseTo(-1)

  })


  it('should show positive axes by default', () => {

    axes.initialize(parent)

    expect(axes.getPositiveGroup().visible)
      .toBe(true)

  })


  it('should hide negative axes by default', () => {

    axes.initialize(parent)

    expect(axes.getNegativeGroup().visible)
      .toBe(false)

  })


  it('should show the origin marker by default', () => {

    axes.initialize(parent)

    expect(axes.getOriginMarker().visible)
      .toBe(true)

  })


  it('should control world axes visibility', () => {

    axes.initialize(parent)

    axes.setVisible(false)

    expect(axes.isVisible()).toBe(false)

    axes.setVisible(true)

    expect(axes.isVisible()).toBe(true)

  })


  it('should toggle visibility', () => {

    axes.initialize(parent)

    expect(axes.toggleVisibility()).toBe(false)

    expect(axes.toggleVisibility()).toBe(true)

  })


  it('should control positive axes visibility', () => {

    axes.initialize(parent)

    axes.setPositiveAxesVisible(false)

    expect(axes.getPositiveGroup().visible)
      .toBe(false)

  })


  it('should control negative axes visibility', () => {

    axes.initialize(parent)

    axes.setNegativeAxesVisible(true)

    expect(axes.getNegativeGroup().visible)
      .toBe(true)

  })


  it('should control origin visibility', () => {

    axes.initialize(parent)

    axes.setOriginVisible(false)

    expect(axes.getOriginMarker().visible)
      .toBe(false)

  })


  it('should update axis colors', () => {

    axes.initialize(parent)

    axes.setAxisColor('X', 0xffff00)

    expect(
      axes.getPositiveAxis('X')
        .line.material.color.getHex()
    ).toBe(0xffff00)

    expect(
      axes.getNegativeAxis('X')
        .line.material.color.getHex()
    ).toBe(0xffff00)

  })


  it('should update origin color', () => {

    axes.initialize(parent)

    axes.setOriginColor(0xff00ff)

    expect(
      axes.getOriginMarker()
        .material.color.getHex()
    ).toBe(0xff00ff)

  })


  it('should support custom axis dimensions', () => {

    const customAxes = new WorldAxes({

      xLength: 200,

      yLength: 150,

      zLength: 300

    })

    const config = customAxes.getConfiguration()

    expect(config.xLength).toBe(200)

    expect(config.yLength).toBe(150)

    expect(config.zLength).toBe(300)

  })


  it('should reject invalid axis dimensions', () => {

    expect(() => new WorldAxes({

      xLength: -100

    })).toThrow(
      'Invalid world axes dimensions.'
    )

  })


  it('should reject invalid origin radius', () => {

    expect(() => new WorldAxes({

      originRadius: 0

    })).toThrow(
      'Invalid world axes dimensions.'
    )

  })


  it('should reject an oversized arrow head', () => {

    expect(() => new WorldAxes({

      arrowHeadLength: 200

    })).toThrow(
      'Arrow head length exceeds axis length.'
    )

  })


  it('should provide world axes state', () => {

    axes.initialize(parent)

    const state = axes.getState()

    expect(state.initialized).toBe(true)

    expect(state.visible).toBe(true)

    expect(state.positiveAxesVisible).toBe(true)

    expect(state.negativeAxesVisible).toBe(false)

    expect(state.originVisible).toBe(true)

    expect(state.statistics.totalAxes).toBe(6)

  })


  it('should reject duplicate initialization', () => {

    axes.initialize(parent)

    expect(() => axes.initialize(parent))
      .toThrow(
        'WorldAxes is already initialized.'
      )

  })


  it('should reject access before initialization', () => {

    expect(() => axes.getRoot())
      .toThrow(
        'WorldAxes is not initialized.'
      )

  })


  it('should dispose arrow resources', () => {

    axes.initialize(parent)

    const disposeArrow = vi.spyOn(

      axes.getPositiveAxis('X'),

      'dispose'

    )

    axes.dispose()

    expect(disposeArrow)
      .toHaveBeenCalledTimes(1)

  })


  it('should dispose origin resources', () => {

    axes.initialize(parent)

    const disposeGeometry = vi.spyOn(

      axes.getOriginMarker().geometry,

      'dispose'

    )

    const disposeMaterial = vi.spyOn(

      axes.getOriginMarker().material,

      'dispose'

    )

    axes.dispose()

    expect(disposeGeometry)
      .toHaveBeenCalledTimes(1)

    expect(disposeMaterial)
      .toHaveBeenCalledTimes(1)

  })


  it('should remove axes from their parent', () => {

    axes.initialize(parent)

    axes.dispose()

    expect(parent.children).toHaveLength(0)

    expect(axes.isInitialized()).toBe(false)

  })


  it('should support repeated disposal', () => {

    axes.dispose()

    expect(() => axes.dispose())
      .not.toThrow()

  })


  it('should support reinitialization', () => {

    axes.initialize(parent)

    axes.dispose()

    axes.initialize(parent)

    expect(axes.isInitialized()).toBe(true)

    expect(parent.children).toHaveLength(1)

  })


  it('should integrate with SceneManager', () => {

    const sceneManager = new SceneManager()

    sceneManager.initialize()

    try {

      const helpers =
        sceneManager.getGroup('helpers')

      axes.initialize(helpers)

      expect(helpers.children)
        .toContain(axes.getRoot())

    } finally {

      axes.dispose()

      sceneManager.dispose()

    }

  })

})
