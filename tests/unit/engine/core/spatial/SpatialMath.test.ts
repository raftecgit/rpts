import {
  describe,
  it,
  expect
} from 'vitest'

import {
  SpatialMath
} from '../../../../../engine/core/spatial/SpatialMath'

const origin = {
  x: 0,
  y: 0,
  z: 0
}

const bounds = {

  min: {
    x: 0,
    y: 0,
    z: 0
  },

  max: {
    x: 100,
    y: 20,
    z: 50
  }

}

describe('SpatialMath', () => {

  it('should validate a position', () => {
    expect(
      SpatialMath.isValidPosition(origin)
    ).toBe(true)
  })

  it('should reject non-finite positions', () => {
    expect(
      SpatialMath.isValidPosition({
        x: Infinity,
        y: 0,
        z: 0
      })
    ).toBe(false)
  })

  it('should validate dimensions', () => {
    expect(
      SpatialMath.isValidDimensions({
        length: 12.192,
        width: 2.438,
        height: 2.591
      })
    ).toBe(true)
  })

  it('should reject invalid dimensions', () => {
    expect(
      SpatialMath.isValidDimensions({
        length: -1,
        width: 2,
        height: 3
      })
    ).toBe(false)
  })

  it('should calculate 3D distance', () => {
    expect(
      SpatialMath.distance(origin, {
        x: 3,
        y: 4,
        z: 12
      })
    ).toBeCloseTo(13)
  })

  it('should calculate horizontal distance', () => {
    expect(
      SpatialMath.horizontalDistance(origin, {
        x: 3,
        y: 100,
        z: 4
      })
    ).toBeCloseTo(5)
  })

  it('should calculate vertical distance', () => {
    expect(
      SpatialMath.verticalDistance(origin, {
        x: 100,
        y: 20,
        z: 100
      })
    ).toBe(20)
  })

  it('should calculate midpoint', () => {
    expect(
      SpatialMath.midpoint(origin, {
        x: 10,
        y: 20,
        z: 30
      })
    ).toEqual({
      x: 5,
      y: 10,
      z: 15
    })
  })

  it('should add coordinates', () => {
    expect(
      SpatialMath.add(
        { x: 1, y: 2, z: 3 },
        { x: 4, y: 5, z: 6 }
      )
    ).toEqual({
      x: 5,
      y: 7,
      z: 9
    })
  })

  it('should subtract coordinates', () => {
    expect(
      SpatialMath.subtract(
        { x: 10, y: 20, z: 30 },
        { x: 1, y: 2, z: 3 }
      )
    ).toEqual({
      x: 9,
      y: 18,
      z: 27
    })
  })

  it('should translate a position', () => {
    expect(
      SpatialMath.translate(origin, {
        x: 100,
        y: 0,
        z: 50
      })
    ).toEqual({
      x: 100,
      y: 0,
      z: 50
    })
  })

  it('should scale coordinates', () => {
    expect(
      SpatialMath.scale(
        { x: 1, y: 2, z: 3 },
        2
      )
    ).toEqual({
      x: 2,
      y: 4,
      z: 6
    })
  })

  it('should clone coordinates', () => {
    const clone = SpatialMath.clone(origin)

    expect(clone).toEqual(origin)
    expect(clone).not.toBe(origin)
  })

  it('should compare equal positions', () => {
    expect(
      SpatialMath.equals(origin, origin)
    ).toBe(true)
  })

  it('should compare positions with tolerance', () => {
    expect(
      SpatialMath.equals(origin, {
        x: 0.0000001,
        y: 0,
        z: 0
      })
    ).toBe(true)
  })

  it('should reject different positions', () => {
    expect(
      SpatialMath.equals(origin, {
        x: 10,
        y: 0,
        z: 0
      })
    ).toBe(false)
  })

  it('should validate bounds', () => {
    expect(
      SpatialMath.isValidBounds(bounds)
    ).toBe(true)
  })

  it('should reject inverted bounds', () => {
    expect(
      SpatialMath.isValidBounds({
        min: bounds.max,
        max: bounds.min
      })
    ).toBe(false)
  })

  it('should detect positions inside bounds', () => {
    expect(
      SpatialMath.isInsideBounds(
        { x: 50, y: 10, z: 25 },
        bounds
      )
    ).toBe(true)
  })

  it('should detect positions outside bounds', () => {
    expect(
      SpatialMath.isInsideBounds(
        { x: 200, y: 10, z: 25 },
        bounds
      )
    ).toBe(false)
  })

  it('should include boundary positions', () => {
    expect(
      SpatialMath.isInsideBounds(
        bounds.max,
        bounds
      )
    ).toBe(true)
  })

  it('should calculate bounds center', () => {
    expect(
      SpatialMath.getBoundsCenter(bounds)
    ).toEqual({
      x: 50,
      y: 10,
      z: 25
    })
  })

  it('should calculate bounds dimensions', () => {
    expect(
      SpatialMath.getBoundsDimensions(bounds)
    ).toEqual({
      length: 100,
      height: 20,
      width: 50
    })
  })

  it('should identify landside', () => {
    expect(
      SpatialMath.getTerminalSide({
        x: 0,
        y: 0,
        z: 100
      })
    ).toBe('LANDSIDE')
  })

  it('should identify waterside', () => {
    expect(
      SpatialMath.getTerminalSide({
        x: 0,
        y: 0,
        z: -100
      })
    ).toBe('WATERSIDE')
  })

  it('should identify quay line', () => {
    expect(
      SpatialMath.getTerminalSide(origin)
    ).toBe('QUAY_LINE')
  })

  it('should support a custom quay reference', () => {
    expect(
      SpatialMath.getTerminalSide(
        { x: 0, y: 0, z: 100 },
        200
      )
    ).toBe('WATERSIDE')
  })

  it('should create an identity transform', () => {
    const transform =
      SpatialMath.createIdentityTransform()

    expect(transform.position).toEqual(origin)
    expect(transform.rotation).toEqual(origin)

    expect(transform.scale).toEqual({
      x: 1,
      y: 1,
      z: 1
    })
  })

})
