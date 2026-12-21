import {
  describe,
  it,
  expect
} from 'vitest'

import {
  COORDINATE_SYSTEM,
  WORLD_ORIGIN,
  WORLD_UP,
  DEFAULT_ROTATION,
  DEFAULT_SCALE,
  AXIS_DIRECTIONS,
  AXIS_COLORS
} from '../../../../models/constants/CoordinateSystem'

describe('CoordinateSystem', () => {

  it('should use a right-handed coordinate system', () => {
    expect(
      COORDINATE_SYSTEM.HANDEDNESS
    ).toBe('RIGHT_HANDED')
  })

  it('should use Y as the up axis', () => {
    expect(
      COORDINATE_SYSTEM.UP_AXIS
    ).toBe('Y')
  })

  it('should use one meter per world unit', () => {
    expect(
      COORDINATE_SYSTEM.METERS_PER_UNIT
    ).toBe(1)
  })

  it('should define the world origin', () => {
    expect(WORLD_ORIGIN).toEqual({
      x: 0,
      y: 0,
      z: 0
    })
  })

  it('should define the world up direction', () => {
    expect(WORLD_UP).toEqual({
      x: 0,
      y: 1,
      z: 0
    })
  })

  it('should define the default rotation', () => {
    expect(DEFAULT_ROTATION).toEqual({
      x: 0,
      y: 0,
      z: 0
    })
  })

  it('should define the default scale', () => {
    expect(DEFAULT_SCALE).toEqual({
      x: 1,
      y: 1,
      z: 1
    })
  })

  it('should define landside as positive Z', () => {
    expect(
      AXIS_DIRECTIONS.LANDSIDE.z
    ).toBe(1)
  })

  it('should define waterside as negative Z', () => {
    expect(
      AXIS_DIRECTIONS.WATERSIDE.z
    ).toBe(-1)
  })

  it('should define standard axis colors', () => {
    expect(AXIS_COLORS.X).toBe(0xff0000)
    expect(AXIS_COLORS.Y).toBe(0x00ff00)
    expect(AXIS_COLORS.Z).toBe(0x0000ff)
  })

  it('should define ground level as zero', () => {
    expect(
      COORDINATE_SYSTEM.GROUND_LEVEL
    ).toBe(0)
  })

  it('should protect coordinate constants', () => {
    expect(
      Object.isFrozen(COORDINATE_SYSTEM)
    ).toBe(true)

    expect(
      Object.isFrozen(WORLD_ORIGIN)
    ).toBe(true)

    expect(
      Object.isFrozen(AXIS_DIRECTIONS.X)
    ).toBe(true)
  })

})
