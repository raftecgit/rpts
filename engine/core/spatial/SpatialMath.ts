import type {
  Position3D,
  Dimensions3D,
  Bounds3D,
  Transform3D,
  TerminalSide
} from './SpatialTypes'

export class SpatialMath {

  public static isValidPosition(
    position: Position3D
  ): boolean {

    return (
      Number.isFinite(position.x) &&
      Number.isFinite(position.y) &&
      Number.isFinite(position.z)
    )

  }

  public static isValidDimensions(
    dimensions: Dimensions3D
  ): boolean {

    return (
      Number.isFinite(dimensions.length) &&
      Number.isFinite(dimensions.width) &&
      Number.isFinite(dimensions.height) &&
      dimensions.length > 0 &&
      dimensions.width > 0 &&
      dimensions.height > 0
    )

  }

  public static distance(
    a: Position3D,
    b: Position3D
  ): number {

    return Math.hypot(
      b.x - a.x,
      b.y - a.y,
      b.z - a.z
    )

  }

  public static horizontalDistance(
    a: Position3D,
    b: Position3D
  ): number {

    return Math.hypot(
      b.x - a.x,
      b.z - a.z
    )

  }

  public static verticalDistance(
    a: Position3D,
    b: Position3D
  ): number {

    return Math.abs(b.y - a.y)

  }

  public static midpoint(
    a: Position3D,
    b: Position3D
  ): Position3D {

    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      z: (a.z + b.z) / 2
    }

  }

  public static add(
    a: Position3D,
    b: Position3D
  ): Position3D {

    return {
      x: a.x + b.x,
      y: a.y + b.y,
      z: a.z + b.z
    }

  }

  public static subtract(
    a: Position3D,
    b: Position3D
  ): Position3D {

    return {
      x: a.x - b.x,
      y: a.y - b.y,
      z: a.z - b.z
    }

  }

  public static translate(
    position: Position3D,
    offset: Position3D
  ): Position3D {

    return this.add(position, offset)

  }

  public static scale(
    position: Position3D,
    factor: number
  ): Position3D {

    return {
      x: position.x * factor,
      y: position.y * factor,
      z: position.z * factor
    }

  }

  public static clone(
    position: Position3D
  ): Position3D {

    return {
      x: position.x,
      y: position.y,
      z: position.z
    }

  }

  public static equals(
    a: Position3D,
    b: Position3D,
    tolerance = 0.000001
  ): boolean {

    if (
      !Number.isFinite(tolerance) ||
      tolerance < 0
    ) {
      throw new Error('Invalid coordinate tolerance.')
    }

    return (
      Math.abs(a.x - b.x) <= tolerance &&
      Math.abs(a.y - b.y) <= tolerance &&
      Math.abs(a.z - b.z) <= tolerance
    )

  }

  public static isValidBounds(
    bounds: Bounds3D
  ): boolean {

    return (
      this.isValidPosition(bounds.min) &&
      this.isValidPosition(bounds.max) &&
      bounds.min.x <= bounds.max.x &&
      bounds.min.y <= bounds.max.y &&
      bounds.min.z <= bounds.max.z
    )

  }

  public static isInsideBounds(
    position: Position3D,
    bounds: Bounds3D
  ): boolean {

    if (!this.isValidBounds(bounds)) {
      return false
    }

    return (
      position.x >= bounds.min.x &&
      position.x <= bounds.max.x &&
      position.y >= bounds.min.y &&
      position.y <= bounds.max.y &&
      position.z >= bounds.min.z &&
      position.z <= bounds.max.z
    )

  }

  public static getBoundsCenter(
    bounds: Bounds3D
  ): Position3D {

    if (!this.isValidBounds(bounds)) {
      throw new Error('Invalid spatial bounds.')
    }

    return this.midpoint(
      bounds.min,
      bounds.max
    )

  }

  public static getBoundsDimensions(
    bounds: Bounds3D
  ): Dimensions3D {

    if (!this.isValidBounds(bounds)) {
      throw new Error('Invalid spatial bounds.')
    }

    return {
      length: bounds.max.x - bounds.min.x,
      height: bounds.max.y - bounds.min.y,
      width: bounds.max.z - bounds.min.z
    }

  }

  public static getTerminalSide(
    position: Position3D,
    quayZ = 0,
    tolerance = 0.000001
  ): TerminalSide {

    if (
      !this.isValidPosition(position) ||
      !Number.isFinite(quayZ) ||
      !Number.isFinite(tolerance) ||
      tolerance < 0
    ) {
      throw new Error('Invalid terminal coordinates.')
    }

    const offset = position.z - quayZ

    if (Math.abs(offset) <= tolerance) {
      return 'QUAY_LINE'
    }

    return offset > 0
      ? 'LANDSIDE'
      : 'WATERSIDE'

  }

  public static createIdentityTransform():
    Transform3D {

    return {

      position: {
        x: 0,
        y: 0,
        z: 0
      },

      rotation: {
        x: 0,
        y: 0,
        z: 0
      },

      scale: {
        x: 1,
        y: 1,
        z: 1
      }

    }

  }

}
