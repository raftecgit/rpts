import {
  Group,
  Mesh,
  PlaneGeometry,
  MeshStandardMaterial,
  BufferGeometry,
  LineBasicMaterial,
  Line,
  Vector3
} from 'three'

import type {
  ColorRepresentation
} from 'three'

import type {
  GroundPlaneConfiguration,
  GroundPlaneDimensions,
  GroundPlaneState
} from '../types/EnvironmentTypes'

import type {
  Bounds3D
} from '../../engine/core/spatial/SpatialTypes'

import {
  DEFAULT_GROUND_CONFIGURATION
} from '../../config/rendering/default-environment'

import {
  ENVIRONMENT_CONSTANTS
} from '../constants/RenderingConstants'


export class GroundPlane {

  private root: Group | null = null

  private landSurface:
    Mesh<PlaneGeometry, MeshStandardMaterial> | null = null

  private waterSurface:
    Mesh<PlaneGeometry, MeshStandardMaterial> | null = null

  private quayReference:
    Line<BufferGeometry, LineBasicMaterial> | null = null

  private configuration: GroundPlaneConfiguration


  constructor(
    configuration: Partial<GroundPlaneConfiguration> = {}
  ) {

    this.configuration = {
      ...DEFAULT_GROUND_CONFIGURATION,
      ...configuration
    }

    this.validateConfiguration()

  }


  private validateConfiguration(): void {

    const config = this.configuration

    const dimensions = [

      config.terminalLength,

      config.terminalWidth,

      config.quayLength,

      config.waterWidth

    ]

    if (

      dimensions.some(
        value => !Number.isFinite(value) || value <= 0
      )

    ) {

      throw new Error(
        'Invalid ground dimensions.'
      )

    }

    if (config.quayLength > config.terminalLength) {

      throw new Error(
        'Quay length exceeds terminal length.'
      )

    }

    if (

      !Number.isFinite(config.groundLevel) ||

      !Number.isFinite(config.waterLevel) ||

      config.waterLevel > config.groundLevel

    ) {

      throw new Error(
        'Invalid environment levels.'
      )

    }

    const materialValues = [

      config.groundRoughness,

      config.waterRoughness,

      config.waterMetalness

    ]

    if (

      materialValues.some(
        value =>
          !Number.isFinite(value) ||
          value < 0 ||
          value > 1
      )

    ) {

      throw new Error(
        'Invalid environment material configuration.'
      )

    }

  }


  public initialize(parent: Group): void {

    if (this.root !== null) {

      throw new Error(
        'GroundPlane is already initialized.'
      )

    }

    try {

      this.root = new Group()

      this.root.name = 'RPTS Ground Environment'

      this.root.userData.category = 'environment'

      this.createLandSurface()

      this.createWaterSurface()

      this.createQuayReference()

      parent.add(this.root)

    } catch (error) {

      this.dispose()

      throw error

    }

  }


  private createLandSurface(): void {

    const config = this.configuration

    const geometry = new PlaneGeometry(

      config.terminalLength,

      config.terminalWidth

    )

    const material = new MeshStandardMaterial({

      color: config.groundColor,

      roughness: config.groundRoughness,

      metalness: 0

    })

    this.landSurface = new Mesh(
      geometry,
      material
    )

    this.landSurface.name = 'Land Surface'

    this.landSurface.rotation.x = -Math.PI / 2

    this.landSurface.position.set(

      config.terminalLength / 2,

      config.groundLevel,

      config.terminalWidth / 2

    )

    this.landSurface.receiveShadow =
      config.receiveShadow

    this.landSurface.castShadow = false

    this.landSurface.visible =
      config.landVisible

    this.landSurface.userData = {

      category: 'environment',

      objectType: 'LAND_SURFACE',

      selectable: false

    }

    this.getRoot().add(this.landSurface)

  }


  private createWaterSurface(): void {

    const config = this.configuration

    const geometry = new PlaneGeometry(

      config.terminalLength,

      config.waterWidth

    )

    const material = new MeshStandardMaterial({

      color: config.waterColor,

      roughness: config.waterRoughness,

      metalness: config.waterMetalness

    })

    this.waterSurface = new Mesh(
      geometry,
      material
    )

    this.waterSurface.name = 'Water Surface'

    this.waterSurface.rotation.x = -Math.PI / 2

    this.waterSurface.position.set(

      config.terminalLength / 2,

      config.waterLevel,

      -config.waterWidth / 2

    )

    this.waterSurface.castShadow = false

    this.waterSurface.receiveShadow = false

    this.waterSurface.visible =
      config.waterVisible

    this.waterSurface.userData = {

      category: 'environment',

      objectType: 'WATER_SURFACE',

      selectable: false

    }

    this.getRoot().add(this.waterSurface)

  }


  private createQuayReference(): void {

    const config = this.configuration

    const elevation =

      config.groundLevel +

      ENVIRONMENT_CONSTANTS.QUAY_LINE_OFFSET

    const points = [

      new Vector3(
        0,
        elevation,
        0
      ),

      new Vector3(
        config.quayLength,
        elevation,
        0
      )

    ]

    const geometry =
      new BufferGeometry().setFromPoints(points)

    const material = new LineBasicMaterial({

      color: config.quayColor

    })

    this.quayReference = new Line(
      geometry,
      material
    )

    this.quayReference.name = 'Quay Reference'

    this.quayReference.visible =
      config.quayVisible

    this.quayReference.userData = {

      category: 'environment',

      objectType: 'QUAY_REFERENCE',

      selectable: false

    }

    this.getRoot().add(this.quayReference)

  }


  public getRoot(): Group {

    if (!this.root) {

      throw new Error(
        'GroundPlane is not initialized.'
      )

    }

    return this.root

  }


  public getLandSurface():
    Mesh<PlaneGeometry, MeshStandardMaterial> {

    if (!this.landSurface) {

      throw new Error(
        'Land surface is not initialized.'
      )

    }

    return this.landSurface

  }


  public getWaterSurface():
    Mesh<PlaneGeometry, MeshStandardMaterial> {

    if (!this.waterSurface) {

      throw new Error(
        'Water surface is not initialized.'
      )

    }

    return this.waterSurface

  }


  public getQuayReference():
    Line<BufferGeometry, LineBasicMaterial> {

    if (!this.quayReference) {

      throw new Error(
        'Quay reference is not initialized.'
      )

    }

    return this.quayReference

  }


  public setVisible(visible: boolean): void {

    this.getRoot().visible = visible

  }


  public isVisible(): boolean {

    return this.getRoot().visible

  }


  public setLandVisible(visible: boolean): void {

    this.getLandSurface().visible = visible

    this.configuration.landVisible = visible

  }


  public setWaterVisible(visible: boolean): void {

    this.getWaterSurface().visible = visible

    this.configuration.waterVisible = visible

  }


  public setQuayVisible(visible: boolean): void {

    this.getQuayReference().visible = visible

    this.configuration.quayVisible = visible

  }


  public setGroundColor(
    color: ColorRepresentation
  ): void {

    this.getLandSurface().material.color.set(color)

    this.configuration.groundColor = color

  }


  public setWaterColor(
    color: ColorRepresentation
  ): void {

    this.getWaterSurface().material.color.set(color)

    this.configuration.waterColor = color

  }


  public setQuayColor(
    color: ColorRepresentation
  ): void {

    this.getQuayReference().material.color.set(color)

    this.configuration.quayColor = color

  }


  public setReceiveShadow(enabled: boolean): void {

    this.getLandSurface().receiveShadow = enabled

    this.configuration.receiveShadow = enabled

  }


  public getDimensions(): GroundPlaneDimensions {

    const config = this.configuration

    const landArea =

      config.terminalLength *
      config.terminalWidth

    const waterArea =

      config.terminalLength *
      config.waterWidth

    return {

      terminalLength: config.terminalLength,

      terminalWidth: config.terminalWidth,

      quayLength: config.quayLength,

      waterWidth: config.waterWidth,

      landArea,

      waterArea,

      totalArea: landArea + waterArea

    }

  }


  public getBounds(): Bounds3D {

    const config = this.configuration

    return {

      min: {

        x: 0,

        y: config.waterLevel,

        z: -config.waterWidth

      },

      max: {

        x: config.terminalLength,

        y:
          config.groundLevel +
          ENVIRONMENT_CONSTANTS.QUAY_LINE_OFFSET,

        z: config.terminalWidth

      }

    }

  }


  public getConfiguration():
    Readonly<GroundPlaneConfiguration> {

    return Object.freeze({

      ...this.configuration

    })

  }


  public getState(): GroundPlaneState {

    return {

      initialized: this.isInitialized(),

      visible: this.isVisible(),

      landVisible:
        this.getLandSurface().visible,

      waterVisible:
        this.getWaterSurface().visible,

      quayVisible:
        this.getQuayReference().visible,

      receiveShadow:
        this.getLandSurface().receiveShadow,

      dimensions: this.getDimensions(),

      bounds: this.getBounds()

    }

  }


  public isInitialized(): boolean {

    return (

      this.root !== null &&

      this.landSurface !== null &&

      this.waterSurface !== null &&

      this.quayReference !== null

    )

  }


  public dispose(): void {

    if (this.landSurface) {

      this.landSurface.geometry.dispose()

      this.landSurface.material.dispose()

      this.landSurface.removeFromParent()

    }

    if (this.waterSurface) {

      this.waterSurface.geometry.dispose()

      this.waterSurface.material.dispose()

      this.waterSurface.removeFromParent()

    }

    if (this.quayReference) {

      this.quayReference.geometry.dispose()

      this.quayReference.material.dispose()

      this.quayReference.removeFromParent()

    }

    if (this.root) {

      this.root.removeFromParent()

      this.root.clear()

    }

    this.landSurface = null

    this.waterSurface = null

    this.quayReference = null

    this.root = null

  }

}
