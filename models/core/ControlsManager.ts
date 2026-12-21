import {
  OrbitControls
} from 'three/addons/controls/OrbitControls.js'

import type {
  PerspectiveCamera,
  OrthographicCamera
} from 'three'

import type {
  ControlsConfiguration,
  ControlsState
} from '../types/ControlsTypes'

import type {
  Vector3Coordinates
} from '../types/CameraTypes'

import {
  DEFAULT_CONTROLS_CONFIGURATION
} from '../../config/rendering/default-controls'


type SupportedCamera =
  | PerspectiveCamera
  | OrthographicCamera


export class ControlsManager {

  private controls: OrbitControls | null = null

  private configuration: ControlsConfiguration

  private domElement: HTMLElement | null = null


  constructor(
    configuration: Partial<ControlsConfiguration> = {}
  ) {

    this.configuration = {
      ...DEFAULT_CONTROLS_CONFIGURATION,
      ...configuration
    }

    this.validateConfiguration()

  }


  private validateConfiguration(): void {

    const config = this.configuration

    const numericValues = [

      config.dampingFactor,
      config.zoomSpeed,
      config.rotateSpeed,
      config.panSpeed,
      config.minDistance,
      config.maxDistance,
      config.minZoom,
      config.maxZoom,
      config.minPolarAngle,
      config.maxPolarAngle,
      config.autoRotateSpeed

    ]

    if (numericValues.some(value => !Number.isFinite(value))) {

      throw new Error(
        'Invalid numeric controls configuration.'
      )

    }

    if (
      config.dampingFactor < 0 ||
      config.dampingFactor > 1
    ) {

      throw new Error(
        'Invalid damping factor.'
      )

    }

    if (
      config.zoomSpeed < 0 ||
      config.rotateSpeed < 0 ||
      config.panSpeed < 0
    ) {

      throw new Error(
        'Invalid controls speed.'
      )

    }

    if (
      config.minDistance < 0 ||
      config.maxDistance <= config.minDistance
    ) {

      throw new Error(
        'Invalid controls distance limits.'
      )

    }

    if (
      config.minZoom <= 0 ||
      config.maxZoom <= config.minZoom
    ) {

      throw new Error(
        'Invalid controls zoom limits.'
      )

    }

    if (
      config.minPolarAngle < 0 ||
      config.maxPolarAngle > Math.PI ||
      config.maxPolarAngle <= config.minPolarAngle
    ) {

      throw new Error(
        'Invalid polar angle limits.'
      )

    }

  }


  public initialize(

    camera: SupportedCamera,

    domElement: HTMLElement,

    target: Vector3Coordinates = {
      x: 0,
      y: 0,
      z: 0
    }

  ): void {

    if (this.isInitialized()) {

      throw new Error(
        'ControlsManager is already initialized.'
      )

    }

    this.validateTarget(target)

    try {

      this.domElement = domElement

      this.controls = new OrbitControls(
        camera,
        domElement
      )

      this.applyConfiguration()

      this.setTarget(target)

      this.controls.saveState()

    } catch (error) {

      this.dispose()

      throw error

    }

  }


  private applyConfiguration(): void {

    const controls = this.getControls()

    const config = this.configuration

    controls.enabled = config.enabled

    controls.enableDamping = config.enableDamping
    controls.dampingFactor = config.dampingFactor

    controls.enableZoom = config.enableZoom
    controls.zoomSpeed = config.zoomSpeed

    controls.enableRotate = config.enableRotate
    controls.rotateSpeed = config.rotateSpeed

    controls.enablePan = config.enablePan
    controls.panSpeed = config.panSpeed

    controls.minDistance = config.minDistance
    controls.maxDistance = config.maxDistance

    controls.minZoom = config.minZoom
    controls.maxZoom = config.maxZoom

    controls.minPolarAngle = config.minPolarAngle
    controls.maxPolarAngle = config.maxPolarAngle

    controls.autoRotate = config.autoRotate
    controls.autoRotateSpeed = config.autoRotateSpeed

    controls.screenSpacePanning =
      config.screenSpacePanning

  }


  private validateTarget(
    target: Vector3Coordinates
  ): void {

    if (
      !Number.isFinite(target.x) ||
      !Number.isFinite(target.y) ||
      !Number.isFinite(target.z)
    ) {

      throw new Error(
        'Invalid controls target.'
      )

    }

  }


  public update(deltaTime?: number): boolean {

    const controls = this.getControls()

    if (!controls.enabled) {
      return false
    }

    if (
      deltaTime !== undefined &&
      (
        !Number.isFinite(deltaTime) ||
        deltaTime < 0
      )
    ) {

      throw new Error(
        'Invalid controls delta time.'
      )

    }

    return controls.update(deltaTime)

  }


  public setCamera(

    camera: SupportedCamera,

    target?: Vector3Coordinates

  ): void {

    const previousControls = this.getControls()

    const domElement = this.domElement

    if (!domElement) {

      throw new Error(
        'Controls DOM element is not initialized.'
      )

    }

    const nextTarget = target ?? this.getTarget()

    this.validateTarget(nextTarget)

    previousControls.dispose()

    this.controls = null

    try {

      this.controls = new OrbitControls(
        camera,
        domElement
      )

      this.applyConfiguration()

      this.setTarget(nextTarget)

      this.controls.saveState()

    } catch (error) {

      this.dispose()

      throw error

    }

  }


  public setTarget(
    target: Vector3Coordinates
  ): void {

    this.validateTarget(target)

    const controls = this.getControls()

    controls.target.set(
      target.x,
      target.y,
      target.z
    )

    controls.update()

  }


  public getTarget(): Vector3Coordinates {

    const target = this.getControls().target

    return {
      x: target.x,
      y: target.y,
      z: target.z
    }

  }


  public setEnabled(enabled: boolean): void {

    this.getControls().enabled = enabled

    this.configuration.enabled = enabled

  }


  public isEnabled(): boolean {

    return this.getControls().enabled

  }


  public setDampingEnabled(
    enabled: boolean
  ): void {

    this.getControls().enableDamping = enabled

    this.configuration.enableDamping = enabled

  }


  public setZoomEnabled(
    enabled: boolean
  ): void {

    this.getControls().enableZoom = enabled

    this.configuration.enableZoom = enabled

  }


  public setRotationEnabled(
    enabled: boolean
  ): void {

    this.getControls().enableRotate = enabled

    this.configuration.enableRotate = enabled

  }


  public setPanEnabled(
    enabled: boolean
  ): void {

    this.getControls().enablePan = enabled

    this.configuration.enablePan = enabled

  }


  public setAutoRotate(
    enabled: boolean
  ): void {

    this.getControls().autoRotate = enabled

    this.configuration.autoRotate = enabled

  }


  public setDistanceLimits(

    minDistance: number,

    maxDistance: number

  ): void {

    if (
      !Number.isFinite(minDistance) ||
      !Number.isFinite(maxDistance) ||
      minDistance < 0 ||
      maxDistance <= minDistance
    ) {

      throw new Error(
        'Invalid controls distance limits.'
      )

    }

    const controls = this.getControls()

    controls.minDistance = minDistance
    controls.maxDistance = maxDistance

    this.configuration.minDistance = minDistance
    this.configuration.maxDistance = maxDistance

  }


  public setZoomLimits(

    minZoom: number,

    maxZoom: number

  ): void {

    if (
      !Number.isFinite(minZoom) ||
      !Number.isFinite(maxZoom) ||
      minZoom <= 0 ||
      maxZoom <= minZoom
    ) {

      throw new Error(
        'Invalid controls zoom limits.'
      )

    }

    const controls = this.getControls()

    controls.minZoom = minZoom
    controls.maxZoom = maxZoom

    this.configuration.minZoom = minZoom
    this.configuration.maxZoom = maxZoom

  }


  public saveState(): void {

    this.getControls().saveState()

  }


  public reset(): void {

    this.getControls().reset()

  }


  public getDistance(): number {

    return this.getControls().getDistance()

  }


  public getPolarAngle(): number {

    return this.getControls().getPolarAngle()

  }


  public getAzimuthalAngle(): number {

    return this.getControls().getAzimuthalAngle()

  }


  public getState(): ControlsState {

    const controls = this.getControls()

    return {

      initialized: true,

      enabled: controls.enabled,

      dampingEnabled: controls.enableDamping,

      zoomEnabled: controls.enableZoom,

      rotationEnabled: controls.enableRotate,

      panEnabled: controls.enablePan,

      autoRotate: controls.autoRotate,

      target: this.getTarget(),

      distance: this.getDistance(),

      polarAngle: this.getPolarAngle(),

      azimuthalAngle: this.getAzimuthalAngle()

    }

  }


  public getConfiguration():
    Readonly<ControlsConfiguration> {

    return Object.freeze({
      ...this.configuration
    })

  }


  public getControls(): OrbitControls {

    if (!this.controls) {

      throw new Error(
        'ControlsManager is not initialized.'
      )

    }

    return this.controls

  }


  public isInitialized(): boolean {

    return this.controls !== null

  }


  public dispose(): void {

    this.controls?.dispose()

    this.controls = null

    this.domElement = null

  }

}
