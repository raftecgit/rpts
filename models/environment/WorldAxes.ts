import {
  Group,
  ArrowHelper,
  Vector3,
  Mesh,
  SphereGeometry,
  MeshBasicMaterial
} from 'three'

import type {
  ColorRepresentation
} from 'three'

import type {
  CoordinateAxis
} from '../../engine/core/spatial/SpatialTypes'

import type {
  WorldAxesConfiguration,
  WorldAxesStatistics,
  WorldAxesState
} from '../types/EnvironmentTypes'

import {
  AXIS_DIRECTIONS,
  WORLD_ORIGIN
} from '../constants/CoordinateSystem'

import {
  WORLD_AXES_CONSTANTS
} from '../constants/RenderingConstants'

import {
  DEFAULT_AXES_CONFIGURATION
} from '../../config/rendering/default-environment'


export class WorldAxes {

  private root: Group | null = null

  private positiveGroup: Group | null = null

  private negativeGroup: Group | null = null

  private originMarker:
    Mesh<SphereGeometry, MeshBasicMaterial> | null = null

  private positiveAxes =
    new Map<CoordinateAxis, ArrowHelper>()

  private negativeAxes =
    new Map<CoordinateAxis, ArrowHelper>()

  private configuration: WorldAxesConfiguration


  constructor(
    configuration: Partial<WorldAxesConfiguration> = {}
  ) {

    this.configuration = {
      ...DEFAULT_AXES_CONFIGURATION,
      ...configuration
    }

    this.validateConfiguration()

  }


  private validateConfiguration(): void {

    const config = this.configuration

    const values = [

      config.xLength,

      config.yLength,

      config.zLength,

      config.originRadius,

      config.arrowHeadLength,

      config.arrowHeadWidth

    ]

    if (
      values.some(
        value => !Number.isFinite(value) || value <= 0
      )
    ) {

      throw new Error(
        'Invalid world axes dimensions.'
      )

    }

    const shortestAxis = Math.min(

      config.xLength,

      config.yLength,

      config.zLength

    )

    if (config.arrowHeadLength > shortestAxis) {

      throw new Error(
        'Arrow head length exceeds axis length.'
      )

    }

  }


  public initialize(parent: Group): void {

    if (this.root !== null) {

      throw new Error(
        'WorldAxes is already initialized.'
      )

    }

    try {

      this.root = new Group()

      this.root.name = 'RPTS World Axes'

      this.root.visible =
        this.configuration.visible

      this.root.userData = {

        category: 'helper',

        objectType: 'WORLD_AXES',

        selectable: false

      }

      this.createAxisGroups()

      this.createAxes()

      this.createOriginMarker()

      parent.add(this.root)

    } catch (error) {

      this.dispose()

      throw error

    }

  }


  private createAxisGroups(): void {

    this.positiveGroup = new Group()

    this.positiveGroup.name = 'Positive World Axes'

    this.positiveGroup.visible =
      this.configuration.positiveAxesVisible


    this.negativeGroup = new Group()

    this.negativeGroup.name = 'Negative World Axes'

    this.negativeGroup.visible =
      this.configuration.negativeAxesVisible


    this.getRoot().add(

      this.positiveGroup,

      this.negativeGroup

    )

  }


  private createAxes(): void {

    const config = this.configuration

    const definitions = [

      {
        axis: 'X' as const,
        direction: AXIS_DIRECTIONS.X,
        length: config.xLength,
        color: config.xColor
      },

      {
        axis: 'Y' as const,
        direction: AXIS_DIRECTIONS.Y,
        length: config.yLength,
        color: config.yColor
      },

      {
        axis: 'Z' as const,
        direction: AXIS_DIRECTIONS.Z,
        length: config.zLength,
        color: config.zColor
      }

    ]

    for (const definition of definitions) {

      const direction = new Vector3(

        definition.direction.x,

        definition.direction.y,

        definition.direction.z

      )

      const positive = this.createArrow(

        `Positive ${definition.axis} Axis`,

        direction,

        definition.length,

        definition.color

      )

      this.positiveAxes.set(

        definition.axis,

        positive

      )

      this.getPositiveGroup().add(positive)


      const negative = this.createArrow(

        `Negative ${definition.axis} Axis`,

        direction.clone().negate(),

        definition.length,

        definition.color

      )

      this.negativeAxes.set(

        definition.axis,

        negative

      )

      this.getNegativeGroup().add(negative)

    }

  }


  private createArrow(

    name: string,

    direction: Vector3,

    length: number,

    color: ColorRepresentation

  ): ArrowHelper {

    const origin = new Vector3(

      WORLD_ORIGIN.x,

      WORLD_ORIGIN.y,

      WORLD_ORIGIN.z

    )

    const arrow = new ArrowHelper(

      direction.normalize(),

      origin,

      length,

      color,

      this.configuration.arrowHeadLength,

      this.configuration.arrowHeadWidth

    )

    arrow.name = name

    arrow.traverse(object => {

      object.userData = {

        category: 'helper',

        objectType: 'AXIS_ARROW',

        selectable: false

      }

    })

    return arrow

  }


  private createOriginMarker(): void {

    const config = this.configuration

    const geometry = new SphereGeometry(

      config.originRadius,

      WORLD_AXES_CONSTANTS.ORIGIN_WIDTH_SEGMENTS,

      WORLD_AXES_CONSTANTS.ORIGIN_HEIGHT_SEGMENTS

    )

    const material = new MeshBasicMaterial({

      color: config.originColor

    })

    this.originMarker = new Mesh(

      geometry,

      material

    )

    this.originMarker.name = 'World Origin'

    this.originMarker.position.set(

      WORLD_ORIGIN.x,

      WORLD_ORIGIN.y,

      WORLD_ORIGIN.z

    )

    this.originMarker.visible =
      config.originVisible

    this.originMarker.userData = {

      category: 'helper',

      objectType: 'WORLD_ORIGIN',

      selectable: false

    }

    this.getRoot().add(this.originMarker)

  }


  public getRoot(): Group {

    if (!this.root) {

      throw new Error(
        'WorldAxes is not initialized.'
      )

    }

    return this.root

  }


  public getPositiveGroup(): Group {

    if (!this.positiveGroup) {

      throw new Error(
        'Positive axes group is not initialized.'
      )

    }

    return this.positiveGroup

  }


  public getNegativeGroup(): Group {

    if (!this.negativeGroup) {

      throw new Error(
        'Negative axes group is not initialized.'
      )

    }

    return this.negativeGroup

  }


  public getPositiveAxis(
    axis: CoordinateAxis
  ): ArrowHelper {

    const arrow = this.positiveAxes.get(axis)

    if (!arrow) {

      throw new Error(
        `Positive axis ${axis} is not initialized.`
      )

    }

    return arrow

  }


  public getNegativeAxis(
    axis: CoordinateAxis
  ): ArrowHelper {

    const arrow = this.negativeAxes.get(axis)

    if (!arrow) {

      throw new Error(
        `Negative axis ${axis} is not initialized.`
      )

    }

    return arrow

  }


  public getOriginMarker():
    Mesh<SphereGeometry, MeshBasicMaterial> {

    if (!this.originMarker) {

      throw new Error(
        'Origin marker is not initialized.'
      )

    }

    return this.originMarker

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


  public setPositiveAxesVisible(
    visible: boolean
  ): void {

    this.getPositiveGroup().visible = visible

    this.configuration.positiveAxesVisible =
      visible

  }


  public setNegativeAxesVisible(
    visible: boolean
  ): void {

    this.getNegativeGroup().visible = visible

    this.configuration.negativeAxesVisible =
      visible

  }


  public setOriginVisible(
    visible: boolean
  ): void {

    this.getOriginMarker().visible = visible

    this.configuration.originVisible = visible

  }


  public setAxisColor(

    axis: CoordinateAxis,

    color: ColorRepresentation

  ): void {

    this.getPositiveAxis(axis).setColor(color)

    this.getNegativeAxis(axis).setColor(color)

    switch (axis) {

      case 'X':

        this.configuration.xColor = color

        break

      case 'Y':

        this.configuration.yColor = color

        break

      case 'Z':

        this.configuration.zColor = color

        break

    }

  }


  public setOriginColor(
    color: ColorRepresentation
  ): void {

    this.getOriginMarker().material.color.set(color)

    this.configuration.originColor = color

  }


  public getStatistics(): WorldAxesStatistics {

    return {

      positiveAxes: this.positiveAxes.size,

      negativeAxes: this.negativeAxes.size,

      totalAxes:
        this.positiveAxes.size +
        this.negativeAxes.size,

      originMarkers: this.originMarker ? 1 : 0

    }

  }


  public getConfiguration():
    Readonly<WorldAxesConfiguration> {

    return Object.freeze({

      ...this.configuration

    })

  }


  public getState(): WorldAxesState {

    return {

      initialized: this.isInitialized(),

      visible: this.isVisible(),

      positiveAxesVisible:
        this.getPositiveGroup().visible,

      negativeAxesVisible:
        this.getNegativeGroup().visible,

      originVisible:
        this.getOriginMarker().visible,

      xLength: this.configuration.xLength,

      yLength: this.configuration.yLength,

      zLength: this.configuration.zLength,

      statistics: this.getStatistics()

    }

  }


  public isInitialized(): boolean {

    return (

      this.root !== null &&

      this.positiveGroup !== null &&

      this.negativeGroup !== null &&

      this.originMarker !== null &&

      this.positiveAxes.size === 3 &&

      this.negativeAxes.size === 3

    )

  }


  public dispose(): void {

    for (const arrow of this.positiveAxes.values()) {

      arrow.dispose()

      arrow.removeFromParent()

    }

    for (const arrow of this.negativeAxes.values()) {

      arrow.dispose()

      arrow.removeFromParent()

    }

    this.positiveAxes.clear()

    this.negativeAxes.clear()

    if (this.originMarker) {

      this.originMarker.geometry.dispose()

      this.originMarker.material.dispose()

      this.originMarker.removeFromParent()

    }

    if (this.positiveGroup) {

      this.positiveGroup.clear()

      this.positiveGroup.removeFromParent()

    }

    if (this.negativeGroup) {

      this.negativeGroup.clear()

      this.negativeGroup.removeFromParent()

    }

    if (this.root) {

      this.root.clear()

      this.root.removeFromParent()

    }

    this.originMarker = null

    this.positiveGroup = null

    this.negativeGroup = null

    this.root = null

  }

}
