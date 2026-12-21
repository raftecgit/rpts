import {
  PerspectiveCamera,
  OrthographicCamera,
  Vector3
} from 'three'

import type {
  CameraMode,
  CameraPreset,
  CameraConfiguration,
  CameraConfigurationOverrides,
  CameraState,
  Vector3Coordinates
} from '../types/CameraTypes'

import {
  CAMERA_CONSTANTS
} from '../constants/RenderingConstants'

import {
  DEFAULT_CAMERA_CONFIGURATION
} from '../../config/rendering/default-camera'


export class CameraManager {

  private perspectiveCamera:
    PerspectiveCamera | null = null

  private orthographicCamera:
    OrthographicCamera | null = null

  private configuration: CameraConfiguration

  private mode: CameraMode

  private preset: CameraPreset | null = null

  private target = new Vector3()

  private aspect: number =
    CAMERA_CONSTANTS.DEFAULT_ASPECT


  constructor(
    configuration: CameraConfigurationOverrides = {}
  ) {

    this.configuration = {

      ...DEFAULT_CAMERA_CONFIGURATION,

      ...configuration,

      perspective: {

        ...DEFAULT_CAMERA_CONFIGURATION.perspective,

        ...configuration.perspective

      },

      orthographic: {

        ...DEFAULT_CAMERA_CONFIGURATION.orthographic,

        ...configuration.orthographic

      },

      position: {

        ...DEFAULT_CAMERA_CONFIGURATION.position,

        ...configuration.position

      },

      target: {

        ...DEFAULT_CAMERA_CONFIGURATION.target,

        ...configuration.target

      }

    }

    this.mode = this.configuration.mode

  }


  public initialize(
    width: number = 1280,
    height: number = 720
  ): void {

    if (this.isInitialized()) {

      throw new Error(
        'CameraManager is already initialized.'
      )

    }

    this.validateConfiguration()

    this.validateDimensions(width, height)

    this.aspect = width / height

    this.mode = this.configuration.mode

    this.preset = null

    this.target.set(

      this.configuration.target.x,

      this.configuration.target.y,

      this.configuration.target.z

    )

    try {

      this.createPerspectiveCamera()

      this.createOrthographicCamera()

      this.setPosition(
        this.configuration.position
      )

      this.updateCameraOrientation()

    } catch (error) {

      this.dispose()

      throw error

    }

  }


  private validateConfiguration(): void {

    const perspective =
      this.configuration.perspective

    const orthographic =
      this.configuration.orthographic

    if (

      !Number.isFinite(perspective.fov) ||

      perspective.fov <= 0 ||

      perspective.fov >= 180

    ) {

      throw new Error(
        'Invalid perspective camera FOV.'
      )

    }

    for (const camera of [
      perspective,
      orthographic
    ]) {

      if (

        !Number.isFinite(camera.near) ||

        !Number.isFinite(camera.far) ||

        camera.near <= 0 ||

        camera.far <= camera.near

      ) {

        throw new Error(
          'Invalid camera clipping planes.'
        )

      }

    }

    if (

      !Number.isFinite(orthographic.size) ||

      orthographic.size <= 0

    ) {

      throw new Error(
        'Invalid orthographic camera size.'
      )

    }

    if (

      !Number.isFinite(
        this.configuration.presetDistance
      ) ||

      this.configuration.presetDistance <= 0

    ) {

      throw new Error(
        'Invalid camera preset distance.'
      )

    }

    this.validateCoordinates(
      this.configuration.position
    )

    this.validateCoordinates(
      this.configuration.target
    )

  }


  private validateCoordinates(
    coordinates: Vector3Coordinates
  ): void {

    if (

      !Number.isFinite(coordinates.x) ||

      !Number.isFinite(coordinates.y) ||

      !Number.isFinite(coordinates.z)

    ) {

      throw new Error(
        'Invalid camera coordinates.'
      )

    }

  }


  private validateDimensions(

    width: number,

    height: number

  ): void {

    if (

      !Number.isFinite(width) ||

      !Number.isFinite(height) ||

      width <= 0 ||

      height <= 0

    ) {

      throw new Error(
        'Invalid camera viewport dimensions.'
      )

    }

  }


  private createPerspectiveCamera(): void {

    const configuration =
      this.configuration.perspective

    this.perspectiveCamera =
      new PerspectiveCamera(

        configuration.fov,

        this.aspect,

        configuration.near,

        configuration.far

      )

    this.perspectiveCamera.name =
      'RPTS Perspective Camera'

  }


  private createOrthographicCamera(): void {

    const configuration =
      this.configuration.orthographic

    const halfHeight =
      configuration.size / 2

    const halfWidth =
      halfHeight * this.aspect

    this.orthographicCamera =
      new OrthographicCamera(

        -halfWidth,

        halfWidth,

        halfHeight,

        -halfHeight,

        configuration.near,

        configuration.far

      )

    this.orthographicCamera.name =
      'RPTS Orthographic Camera'

  }


  public getPerspectiveCamera():
    PerspectiveCamera {

    if (!this.perspectiveCamera) {

      throw new Error(
        'Perspective camera is not initialized.'
      )

    }

    return this.perspectiveCamera

  }


  public getOrthographicCamera():
    OrthographicCamera {

    if (!this.orthographicCamera) {

      throw new Error(
        'Orthographic camera is not initialized.'
      )

    }

    return this.orthographicCamera

  }


  public getActiveCamera():
    PerspectiveCamera | OrthographicCamera {

    return this.mode === 'PERSPECTIVE'

      ? this.getPerspectiveCamera()

      : this.getOrthographicCamera()

  }


  public getMode(): CameraMode {

    return this.mode

  }


  public setMode(mode: CameraMode): void {

    const previousCamera =
      this.getActiveCamera()

    if (mode === this.mode) {

      return

    }

    const nextCamera =
      mode === 'PERSPECTIVE'

        ? this.getPerspectiveCamera()

        : this.getOrthographicCamera()

    nextCamera.position.copy(
      previousCamera.position
    )

    nextCamera.up.copy(
      previousCamera.up
    )

    nextCamera.quaternion.copy(
      previousCamera.quaternion
    )

    this.mode = mode

    nextCamera.updateProjectionMatrix()

    nextCamera.updateMatrixWorld(true)

  }


  public setPosition(
    position: Vector3Coordinates
  ): void {

    this.validateCoordinates(position)

    const vector = new Vector3(

      position.x,

      position.y,

      position.z

    )

    if (vector.equals(this.target)) {

      throw new Error(
        'Camera position cannot equal its target.'
      )

    }

    this.getPerspectiveCamera()
      .position.copy(vector)

    this.getOrthographicCamera()
      .position.copy(vector)

    this.preset = null

    this.updateCameraOrientation()

  }


  public getPosition(): Vector3Coordinates {

    const position =
      this.getActiveCamera().position

    return {

      x: position.x,

      y: position.y,

      z: position.z

    }

  }


  public setTarget(
    target: Vector3Coordinates
  ): void {

    this.validateCoordinates(target)

    const vector = new Vector3(

      target.x,

      target.y,

      target.z

    )

    if (

      vector.equals(
        this.getActiveCamera().position
      )

    ) {

      throw new Error(
        'Camera target cannot equal its position.'
      )

    }

    this.target.copy(vector)

    this.preset = null

    this.updateCameraOrientation()

  }


  public getTarget(): Vector3Coordinates {

    return {

      x: this.target.x,

      y: this.target.y,

      z: this.target.z

    }

  }


  private updateCameraOrientation(): void {

    const cameras = [

      this.getPerspectiveCamera(),

      this.getOrthographicCamera()

    ]

    for (const camera of cameras) {

      const direction = new Vector3()
        .subVectors(
          camera.position,
          this.target
        )
        .normalize()

      if (Math.abs(direction.y) > 0.9999) {

        camera.up.set(0, 0, -1)

      } else {

        camera.up.set(0, 1, 0)

      }

      camera.lookAt(this.target)

      camera.updateMatrixWorld(true)

    }

  }


  public setPreset(
    preset: CameraPreset
  ): void {

    const distance =
      this.configuration.presetDistance

    const direction = new Vector3()

    switch (preset) {

      case 'ISOMETRIC':

        direction.set(1, 1, 1)

        break

      case 'TOP':

        direction.set(0, 1, 0)

        break

      case 'BOTTOM':

        direction.set(0, -1, 0)

        break

      case 'FRONT':

        direction.set(0, 0, 1)

        break

      case 'REAR':

        direction.set(0, 0, -1)

        break

      case 'LEFT':

        direction.set(-1, 0, 0)

        break

      case 'RIGHT':

        direction.set(1, 0, 0)

        break

      default:

        throw new Error(
          'Invalid camera preset.'
        )

    }

    direction.normalize()
      .multiplyScalar(distance)
      .add(this.target)

    this.setPosition({

      x: direction.x,

      y: direction.y,

      z: direction.z

    })

    this.preset = preset

  }


  public getPreset(): CameraPreset | null {

    return this.preset

  }


  public resize(

    width: number,

    height: number

  ): void {

    this.validateDimensions(width, height)

    const perspective =
      this.getPerspectiveCamera()

    const orthographic =
      this.getOrthographicCamera()

    this.aspect = width / height

    perspective.aspect = this.aspect

    perspective.updateProjectionMatrix()

    const halfHeight =
      this.configuration.orthographic.size / 2

    const halfWidth =
      halfHeight * this.aspect

    orthographic.left = -halfWidth

    orthographic.right = halfWidth

    orthographic.top = halfHeight

    orthographic.bottom = -halfHeight

    orthographic.updateProjectionMatrix()

  }


  public setZoom(zoom: number): void {

    if (

      !Number.isFinite(zoom) ||

      zoom <= 0

    ) {

      throw new Error(
        'Invalid camera zoom.'
      )

    }

    const safeZoom = Math.max(

      CAMERA_CONSTANTS.MIN_ZOOM,

      Math.min(

        CAMERA_CONSTANTS.MAX_ZOOM,

        zoom

      )

    )

    const camera = this.getActiveCamera()

    camera.zoom = safeZoom

    camera.updateProjectionMatrix()

  }


  public getZoom(): number {

    return this.getActiveCamera().zoom

  }


  public getState(): CameraState {

    return {

      mode: this.mode,

      preset: this.preset,

      position: this.getPosition(),

      target: this.getTarget(),

      zoom: this.getZoom(),

      aspect: this.aspect

    }

  }


  public isInitialized(): boolean {

    return (

      this.perspectiveCamera !== null &&

      this.orthographicCamera !== null

    )

  }


  public dispose(): void {

    this.perspectiveCamera = null

    this.orthographicCamera = null

    this.preset = null

  }

}
