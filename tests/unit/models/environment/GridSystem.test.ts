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

  LineSegments

} from 'three'


import {

  GridSystem

} from '../../../../models/environment/GridSystem'


import {

  SceneManager

} from '../../../../models/core/SceneManager'


import {

  GroundPlane

} from '../../../../models/environment/GroundPlane'


describe('GridSystem', () => {

  let grid: GridSystem

  let parent: Group


  beforeEach(() => {

    grid = new GridSystem()

    parent = new Group()

  })


  afterEach(() => {

    grid.dispose()

  })


  it('should create a grid system', () => {

    expect(grid).toBeDefined()

  })


  it('should not be initialized by default', () => {

    expect(grid.isInitialized()).toBe(false)

  })


  it('should initialize the grid', () => {

    grid.initialize(parent)

    expect(grid.isInitialized()).toBe(true)

  })


  it('should attach the grid to its parent', () => {

    grid.initialize(parent)

    expect(parent.children)
      .toContain(grid.getRoot())

  })


  it('should create two grid objects', () => {

    grid.initialize(parent)

    expect(grid.getRoot().children)
      .toHaveLength(2)

  })


  it('should create minor grid lines', () => {

    grid.initialize(parent)

    expect(grid.getMinorGrid())
      .toBeInstanceOf(LineSegments)

  })


  it('should create major grid lines', () => {

    grid.initialize(parent)

    expect(grid.getMajorGrid())
      .toBeInstanceOf(LineSegments)

  })


  it('should use default grid dimensions', () => {

    const config = grid.getConfiguration()

    expect(config.length).toBe(1200)

    expect(config.width).toBe(800)

  })


  it('should use default grid spacing', () => {

    const config = grid.getConfiguration()

    expect(config.minorSpacing).toBe(10)

    expect(config.majorSpacing).toBe(100)

  })


  it('should calculate grid area', () => {

    grid.initialize(parent)

    expect(grid.getStatistics().area)
      .toBe(960000)

  })


  it('should calculate minor grid lines', () => {

    grid.initialize(parent)

    expect(grid.getStatistics().minorLines)
      .toBe(180)

  })


  it('should calculate major grid lines', () => {

    grid.initialize(parent)

    expect(grid.getStatistics().majorLines)
      .toBe(22)

  })


  it('should calculate total grid lines', () => {

    grid.initialize(parent)

    expect(grid.getStatistics().totalLines)
      .toBe(202)

  })


  it('should calculate total vertices', () => {

    grid.initialize(parent)

    expect(grid.getStatistics().totalVertices)
      .toBe(404)

  })


  it('should position vertices above ground', () => {

    grid.initialize(parent)

    const positions = grid.getMajorGrid()
      .geometry
      .getAttribute('position')

    expect(positions.getY(0))
      .toBeCloseTo(0.05)

  })


  it('should keep grid vertices inside terminal bounds', () => {

    grid.initialize(parent)

    for (const lines of [
      grid.getMinorGrid(),
      grid.getMajorGrid()
    ]) {

      const positions =
        lines.geometry.getAttribute('position')

      for (let i = 0; i < positions.count; i++) {

        expect(positions.getX(i))
          .toBeGreaterThanOrEqual(0)

        expect(positions.getX(i))
          .toBeLessThanOrEqual(1200)

        expect(positions.getZ(i))
          .toBeGreaterThanOrEqual(0)

        expect(positions.getZ(i))
          .toBeLessThanOrEqual(800)

      }

    }

  })


  it('should control grid visibility', () => {

    grid.initialize(parent)

    grid.setVisible(false)

    expect(grid.isVisible()).toBe(false)

    grid.setVisible(true)

    expect(grid.isVisible()).toBe(true)

  })


  it('should toggle grid visibility', () => {

    grid.initialize(parent)

    expect(grid.toggleVisibility()).toBe(false)

    expect(grid.toggleVisibility()).toBe(true)

  })


  it('should control minor grid visibility', () => {

    grid.initialize(parent)

    grid.setMinorVisible(false)

    expect(grid.getMinorGrid().visible)
      .toBe(false)

  })


  it('should control major grid visibility', () => {

    grid.initialize(parent)

    grid.setMajorVisible(false)

    expect(grid.getMajorGrid().visible)
      .toBe(false)

  })


  it('should update minor grid opacity', () => {

    grid.initialize(parent)

    grid.setMinorOpacity(0.25)

    expect(grid.getMinorGrid().material.opacity)
      .toBe(0.25)

  })


  it('should update major grid opacity', () => {

    grid.initialize(parent)

    grid.setMajorOpacity(0.75)

    expect(grid.getMajorGrid().material.opacity)
      .toBe(0.75)

  })


  it('should update minor grid color', () => {

    grid.initialize(parent)

    grid.setMinorColor(0xff0000)

    expect(
      grid.getMinorGrid().material.color.getHex()
    ).toBe(0xff0000)

  })


  it('should update major grid color', () => {

    grid.initialize(parent)

    grid.setMajorColor(0xffffff)

    expect(
      grid.getMajorGrid().material.color.getHex()
    ).toBe(0xffffff)

  })


  it('should reject invalid dimensions', () => {

    expect(() => new GridSystem({

      length: -100

    })).toThrow(
      'Invalid grid dimensions or spacing.'
    )

  })


  it('should reject zero grid spacing', () => {

    expect(() => new GridSystem({

      minorSpacing: 0

    })).toThrow(
      'Invalid grid dimensions or spacing.'
    )

  })


  it('should reject invalid major spacing', () => {

    expect(() => new GridSystem({

      majorSpacing: 5

    })).toThrow(
      'Major spacing must exceed minor spacing.'
    )

  })


  it('should reject incompatible grid spacing', () => {

    expect(() => new GridSystem({

      minorSpacing: 10,

      majorSpacing: 95

    })).toThrow(
      'Major spacing must be a multiple of minor spacing.'
    )

  })


  it('should reject invalid opacity', () => {

    expect(() => new GridSystem({

      minorOpacity: 2

    })).toThrow(
      'Invalid grid opacity.'
    )

  })


  it('should reject excessive grid lines', () => {

    expect(() => new GridSystem({

      minorSpacing: 0.001

    })).toThrow(
      'Grid line limit exceeded.'
    )

  })


  it('should support custom grid dimensions', () => {

    const customGrid = new GridSystem({

      length: 100,

      width: 100,

      minorSpacing: 10,

      majorSpacing: 50

    })

    try {

      customGrid.initialize(parent)

      const statistics =
        customGrid.getStatistics()

      expect(statistics.totalLines).toBe(22)

      expect(statistics.majorLines).toBe(6)

      expect(statistics.minorLines).toBe(16)

    } finally {

      customGrid.dispose()

    }

  })


  it('should provide grid state', () => {

    grid.initialize(parent)

    const state = grid.getState()

    expect(state.initialized).toBe(true)

    expect(state.visible).toBe(true)

    expect(state.minorVisible).toBe(true)

    expect(state.majorVisible).toBe(true)

    expect(state.statistics.totalLines).toBe(202)

  })


  it('should reject duplicate initialization', () => {

    grid.initialize(parent)

    expect(() => grid.initialize(parent))
      .toThrow(
        'GridSystem is already initialized.'
      )

  })


  it('should reject access before initialization', () => {

    expect(() => grid.getRoot())
      .toThrow(
        'GridSystem is not initialized.'
      )

  })


  it('should dispose geometries and materials', () => {

    grid.initialize(parent)

    const geometryDispose = vi.spyOn(

      grid.getMinorGrid().geometry,

      'dispose'

    )

    const materialDispose = vi.spyOn(

      grid.getMajorGrid().material,

      'dispose'

    )

    grid.dispose()

    expect(geometryDispose)
      .toHaveBeenCalledTimes(1)

    expect(materialDispose)
      .toHaveBeenCalledTimes(1)

  })


  it('should remove the grid from its parent', () => {

    grid.initialize(parent)

    grid.dispose()

    expect(parent.children).toHaveLength(0)

    expect(grid.isInitialized()).toBe(false)

  })


  it('should support repeated disposal', () => {

    grid.dispose()

    expect(() => grid.dispose())
      .not.toThrow()

  })


  it('should support reinitialization', () => {

    grid.initialize(parent)

    grid.dispose()

    grid.initialize(parent)

    expect(grid.isInitialized()).toBe(true)

    expect(parent.children).toHaveLength(1)

  })


  it('should integrate with SceneManager', () => {

    const sceneManager = new SceneManager()

    sceneManager.initialize()

    try {

      const helpers =
        sceneManager.getGroup('helpers')

      grid.initialize(helpers)

      expect(helpers.children)
        .toContain(grid.getRoot())

    } finally {

      grid.dispose()

      sceneManager.dispose()

    }

  })


  it('should align with GroundPlane dimensions', () => {

    const ground = new GroundPlane()

    try {

      ground.initialize(parent)

      grid.initialize(parent)

      const dimensions = ground.getDimensions()

      const statistics = grid.getStatistics()

      expect(statistics.length)
        .toBe(dimensions.terminalLength)

      expect(statistics.width)
        .toBe(dimensions.terminalWidth)

      expect(statistics.area)
        .toBe(dimensions.landArea)

    } finally {

      ground.dispose()

    }

  })

})
