import {

  Group,

  BufferGeometry,

  Float32BufferAttribute,

  LineBasicMaterial,

  LineSegments

} from 'three'


import type {

  ColorRepresentation

} from 'three'


import type {

  GridConfiguration,

  GridStatistics,

  GridState

} from '../types/EnvironmentTypes'


import {

  GRID_CONSTANTS

} from '../constants/RenderingConstants'


import {

  DEFAULT_GRID_CONFIGURATION

} from '../../config/rendering/default-environment'


type GridLines = LineSegments<
  BufferGeometry,
  LineBasicMaterial
>


export class GridSystem {

  private root: Group | null = null

  private minorGrid: GridLines | null = null

  private majorGrid: GridLines | null = null

  private configuration: GridConfiguration


  constructor(
    configuration: Partial<GridConfiguration> = {}
  ) {

    this.configuration = {

      ...DEFAULT_GRID_CONFIGURATION,

      ...configuration

    }

    this.validateConfiguration()

  }


  private validateConfiguration(): void {

    const config = this.configuration

    const values = [

      config.length,

      config.width,

      config.minorSpacing,

      config.majorSpacing

    ]

    if (
      values.some(
        value => !Number.isFinite(value) || value <= 0
      )
    ) {

      throw new Error(
        'Invalid grid dimensions or spacing.'
      )

    }

    if (!Number.isFinite(config.elevation)) {

      throw new Error(
        'Invalid grid elevation.'
      )

    }

    if (config.majorSpacing <= config.minorSpacing) {

      throw new Error(
        'Major spacing must exceed minor spacing.'
      )

    }

    const ratio =
      config.majorSpacing / config.minorSpacing

    if (
      Math.abs(ratio - Math.round(ratio)) >
      GRID_CONSTANTS.EPSILON
    ) {

      throw new Error(
        'Major spacing must be a multiple of minor spacing.'
      )

    }

    this.validateOpacity(config.minorOpacity)

    this.validateOpacity(config.majorOpacity)

    const estimatedLines =

      Math.floor(config.length / config.minorSpacing) +

      Math.floor(config.width / config.minorSpacing) +

      2

    if (
      estimatedLines > GRID_CONSTANTS.MAX_GRID_LINES
    ) {

      throw new Error(
        'Grid line limit exceeded.'
      )

    }

  }


  private validateOpacity(opacity: number): void {

    if (

      !Number.isFinite(opacity) ||

      opacity < 0 ||

      opacity > 1

    ) {

      throw new Error(
        'Invalid grid opacity.'
      )

    }

  }


  public initialize(parent: Group): void {

    if (this.root !== null) {

      throw new Error(
        'GridSystem is already initialized.'
      )

    }

    try {

      this.root = new Group()

      this.root.name = 'RPTS Metric Grid'

      this.root.visible =
        this.configuration.visible

      this.root.userData = {

        category: 'helper',

        objectType: 'METRIC_GRID',

        selectable: false

      }

      this.createGrid()

      parent.add(this.root)

    } catch (error) {

      this.dispose()

      throw error

    }

  }


  private createGrid(): void {

    const config = this.configuration

    const minorVertices: number[] = []

    const majorVertices: number[] = []

    const majorEvery = Math.round(

      config.majorSpacing /
      config.minorSpacing

    )

    const xSteps = Math.floor(

      config.length / config.minorSpacing

    )

    const zSteps = Math.floor(

      config.width / config.minorSpacing

    )


    // Lines parallel to the Z axis

    for (let i = 0; i <= xSteps; i++) {

      const x = i * config.minorSpacing

      const vertices =

        i % majorEvery === 0

          ? majorVertices

          : minorVertices

      vertices.push(

        x, config.elevation, 0,

        x, config.elevation, config.width

      )

    }


    // Lines parallel to the X axis

    for (let i = 0; i <= zSteps; i++) {

      const z = i * config.minorSpacing

      const vertices =

        i % majorEvery === 0

          ? majorVertices

          : minorVertices

      vertices.push(

        0, config.elevation, z,

        config.length, config.elevation, z

      )

    }


    this.minorGrid = this.createLineSegments(

      'Minor Grid',

      minorVertices,

      config.minorColor,

      config.minorOpacity,

      config.minorVisible

    )

    this.majorGrid = this.createLineSegments(

      'Major Grid',

      majorVertices,

      config.majorColor,

      config.majorOpacity,

      config.majorVisible

    )

    this.getRoot().add(

      this.minorGrid,

      this.majorGrid

    )

  }


  private createLineSegments(

    name: string,

    vertices: number[],

    color: ColorRepresentation,

    opacity: number,

    visible: boolean

  ): GridLines {

    const geometry = new BufferGeometry()

    geometry.setAttribute(

      'position',

      new Float32BufferAttribute(vertices, 3)

    )

    const material = new LineBasicMaterial({

      color,

      opacity,

      transparent: true,

      depthWrite: false

    })

    const lines = new LineSegments(

      geometry,

      material

    )

    lines.name = name

    lines.visible = visible

    lines.userData = {

      category: 'helper',

      objectType: 'GRID_LINES',

      selectable: false

    }

    return lines

  }


  public getRoot(): Group {

    if (!this.root) {

      throw new Error(
        'GridSystem is not initialized.'
      )

    }

    return this.root

  }


  public getMinorGrid(): GridLines {

    if (!this.minorGrid) {

      throw new Error(
        'Minor grid is not initialized.'
      )

    }

    return this.minorGrid

  }


  public getMajorGrid(): GridLines {

    if (!this.majorGrid) {

      throw new Error(
        'Major grid is not initialized.'
      )

    }

    return this.majorGrid

  }


  public setVisible(visible: boolean): void {

    this.getRoot().visible = visible

    this.configuration.visible = visible

  }


  public isVisible(): boolean {

    return this.getRoot().visible

  }


  public toggleVisibility(): boolean {

    const visible = !this.isVisible()

    this.setVisible(visible)

    return visible

  }


  public setMinorVisible(visible: boolean): void {

    this.getMinorGrid().visible = visible

    this.configuration.minorVisible = visible

  }


  public setMajorVisible(visible: boolean): void {

    this.getMajorGrid().visible = visible

    this.configuration.majorVisible = visible

  }


  public setMinorOpacity(opacity: number): void {

    this.validateOpacity(opacity)

    this.getMinorGrid().material.opacity = opacity

    this.configuration.minorOpacity = opacity

  }


  public setMajorOpacity(opacity: number): void {

    this.validateOpacity(opacity)

    this.getMajorGrid().material.opacity = opacity

    this.configuration.majorOpacity = opacity

  }


  public setMinorColor(
    color: ColorRepresentation
  ): void {

    this.getMinorGrid().material.color.set(color)

    this.configuration.minorColor = color

  }


  public setMajorColor(
    color: ColorRepresentation
  ): void {

    this.getMajorGrid().material.color.set(color)

    this.configuration.majorColor = color

  }


  public getStatistics(): GridStatistics {

    const config = this.configuration

    const minorVertices =

      this.getMinorGrid()
        .geometry
        .getAttribute('position')
        .count

    const majorVertices =

      this.getMajorGrid()
        .geometry
        .getAttribute('position')
        .count

    const minorLines = minorVertices / 2

    const majorLines = majorVertices / 2

    return {

      length: config.length,

      width: config.width,

      area: config.length * config.width,

      minorSpacing: config.minorSpacing,

      majorSpacing: config.majorSpacing,

      minorLines,

      majorLines,

      totalLines: minorLines + majorLines,

      totalVertices: minorVertices + majorVertices

    }

  }


  public getConfiguration():
    Readonly<GridConfiguration> {

    return Object.freeze({

      ...this.configuration

    })

  }


  public getState(): GridState {

    return {

      initialized: this.isInitialized(),

      visible: this.isVisible(),

      minorVisible:
        this.getMinorGrid().visible,

      majorVisible:
        this.getMajorGrid().visible,

      minorOpacity:
        this.getMinorGrid().material.opacity,

      majorOpacity:
        this.getMajorGrid().material.opacity,

      statistics: this.getStatistics()

    }

  }


  public isInitialized(): boolean {

    return (

      this.root !== null &&

      this.minorGrid !== null &&

      this.majorGrid !== null

    )

  }


  public dispose(): void {

    if (this.minorGrid) {

      this.minorGrid.geometry.dispose()

      this.minorGrid.material.dispose()

      this.minorGrid.removeFromParent()

    }

    if (this.majorGrid) {

      this.majorGrid.geometry.dispose()

      this.majorGrid.material.dispose()

      this.majorGrid.removeFromParent()

    }

    if (this.root) {

      this.root.removeFromParent()

      this.root.clear()

    }

    this.minorGrid = null

    this.majorGrid = null

    this.root = null

  }

}
