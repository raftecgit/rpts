import {

  AmbientLight,

  HemisphereLight,

  DirectionalLight,

  Group

} from 'three'


import type {

  LightingProfile,

  LightingConfiguration,

  LightingConfigurationOverrides,

  LightingState

} from '../types/LightingTypes'


import {

  DEFAULT_LIGHTING_CONFIGURATION,

  LIGHTING_PROFILES

} from '../../config/rendering/default-lighting'


export class LightingManager {

  private root: Group | null = null

  private ambientLight: AmbientLight | null = null

  private hemisphereLight: HemisphereLight | null = null

  private directionalLight: DirectionalLight | null = null

  private configuration: LightingConfiguration


  constructor(
    configuration: LightingConfigurationOverrides = {}
  ) {

    this.configuration = {

      ...DEFAULT_LIGHTING_CONFIGURATION,

      ...configuration,

      shadows: {

        ...DEFAULT_LIGHTING_CONFIGURATION.shadows,

        ...configuration.shadows

      }

    }

  }


  public initialize(parent: Group): void {

    if (this.isInitialized()) {

      throw new Error(
        'LightingManager is already initialized.'
      )

    }

    this.validateConfiguration()

    try {

      this.root = new Group()

      this.root.name = 'RPTS Lighting'

      this.createLights()

      this.applyProfile(
        this.configuration.profile
      )

      this.configureShadows()

      this.root.visible =
        this.configuration.enabled

      parent.add(this.root)

    } catch (error) {

      this.dispose()

      throw error

    }

  }


  private validateConfiguration(): void {

    const shadows =
      this.configuration.shadows

    if (

      !Number.isInteger(shadows.mapSize) ||

      shadows.mapSize <= 0 ||

      !Number.isInteger(
        Math.log2(shadows.mapSize)
      )

    ) {

      throw new Error(
        'Invalid shadow map size.'
      )

    }

    if (

      !Number.isFinite(shadows.cameraSize) ||

      shadows.cameraSize <= 0

    ) {

      throw new Error(
        'Invalid shadow camera size.'
      )

    }

    if (

      !Number.isFinite(shadows.near) ||

      !Number.isFinite(shadows.far) ||

      shadows.near <= 0 ||

      shadows.far <= shadows.near

    ) {

      throw new Error(
        'Invalid shadow clipping planes.'
      )

    }

    if (

      !Number.isFinite(shadows.bias) ||

      !Number.isFinite(shadows.normalBias)

    ) {

      throw new Error(
        'Invalid shadow bias configuration.'
      )

    }

  }


  private createLights(): void {

    const root = this.getRoot()

    this.ambientLight =
      new AmbientLight()

    this.ambientLight.name =
      'RPTS Ambient Light'


    this.hemisphereLight =
      new HemisphereLight()

    this.hemisphereLight.name =
      'RPTS Hemisphere Light'


    this.directionalLight =
      new DirectionalLight()

    this.directionalLight.name =
      'RPTS Directional Light'

    this.directionalLight.target.name =
      'RPTS Directional Light Target'


    root.add(

      this.ambientLight,

      this.hemisphereLight,

      this.directionalLight,

      this.directionalLight.target

    )

  }


  private configureShadows(): void {

    const light =
      this.getDirectionalLight()

    const configuration =
      this.configuration.shadows

    light.castShadow =
      configuration.enabled

    light.shadow.mapSize.set(

      configuration.mapSize,

      configuration.mapSize

    )

    const camera = light.shadow.camera

    camera.left =
      -configuration.cameraSize

    camera.right =
      configuration.cameraSize

    camera.top =
      configuration.cameraSize

    camera.bottom =
      -configuration.cameraSize

    camera.near =
      configuration.near

    camera.far =
      configuration.far

    camera.updateProjectionMatrix()

    light.shadow.bias =
      configuration.bias

    light.shadow.normalBias =
      configuration.normalBias

    light.shadow.needsUpdate = true

  }


  private applyProfile(
    profile: LightingProfile
  ): void {

    if (
      !Object.hasOwn(LIGHTING_PROFILES, profile)
    ) {

      throw new Error(
        `Invalid lighting profile: ${profile}`
      )

    }

    const configuration =
      LIGHTING_PROFILES[profile]

    const ambient =
      this.getAmbientLight()

    const hemisphere =
      this.getHemisphereLight()

    const directional =
      this.getDirectionalLight()


    ambient.color.set(
      configuration.ambient.color
    )

    ambient.intensity =
      configuration.ambient.intensity


    hemisphere.color.set(
      configuration.hemisphere.skyColor
    )

    hemisphere.groundColor.set(
      configuration.hemisphere.groundColor
    )

    hemisphere.intensity =
      configuration.hemisphere.intensity


    directional.color.set(
      configuration.directional.color
    )

    directional.intensity =
      configuration.directional.intensity

    const position =
      configuration.directional.position

    directional.position.set(

      position.x,

      position.y,

      position.z

    )

    const target =
      configuration.directional.target

    directional.target.position.set(

      target.x,

      target.y,

      target.z

    )

    this.getRoot().updateMatrixWorld(true)

    directional.shadow.needsUpdate = true

  }


  public setProfile(
    profile: LightingProfile
  ): void {

    this.getRoot()

    this.applyProfile(profile)

    this.configuration.profile = profile

  }


  public getProfile(): LightingProfile {

    return this.configuration.profile

  }


  public setEnabled(enabled: boolean): void {

    this.getRoot().visible = enabled

    this.configuration.enabled = enabled

  }


  public isEnabled(): boolean {

    return this.getRoot().visible

  }


  public setShadowsEnabled(
    enabled: boolean
  ): void {

    const light =
      this.getDirectionalLight()

    light.castShadow = enabled

    light.shadow.needsUpdate = true

    this.configuration.shadows.enabled =
      enabled

  }


  public areShadowsEnabled(): boolean {

    return this.getDirectionalLight()
      .castShadow

  }


  private validateIntensity(
    intensity: number
  ): void {

    if (

      !Number.isFinite(intensity) ||

      intensity < 0

    ) {

      throw new Error(
        'Invalid light intensity.'
      )

    }

  }


  public setAmbientIntensity(
    intensity: number
  ): void {

    this.validateIntensity(intensity)

    this.getAmbientLight().intensity =
      intensity

  }


  public setHemisphereIntensity(
    intensity: number
  ): void {

    this.validateIntensity(intensity)

    this.getHemisphereLight().intensity =
      intensity

  }


  public setDirectionalIntensity(
    intensity: number
  ): void {

    this.validateIntensity(intensity)

    this.getDirectionalLight().intensity =
      intensity

  }


  public getAmbientLight(): AmbientLight {

    if (!this.ambientLight) {

      throw new Error(
        'Ambient light is not initialized.'
      )

    }

    return this.ambientLight

  }


  public getHemisphereLight():
    HemisphereLight {

    if (!this.hemisphereLight) {

      throw new Error(
        'Hemisphere light is not initialized.'
      )

    }

    return this.hemisphereLight

  }


  public getDirectionalLight():
    DirectionalLight {

    if (!this.directionalLight) {

      throw new Error(
        'Directional light is not initialized.'
      )

    }

    return this.directionalLight

  }


  public getRoot(): Group {

    if (!this.root) {

      throw new Error(
        'LightingManager is not initialized.'
      )

    }

    return this.root

  }


  public getState(): LightingState {

    const ambient =
      this.getAmbientLight()

    const hemisphere =
      this.getHemisphereLight()

    const directional =
      this.getDirectionalLight()

    return {

      profile: this.configuration.profile,

      enabled: this.isEnabled(),

      shadowsEnabled:
        this.areShadowsEnabled(),

      ambientIntensity:
        ambient.intensity,

      hemisphereIntensity:
        hemisphere.intensity,

      directionalIntensity:
        directional.intensity,

      directionalPosition: {

        x: directional.position.x,

        y: directional.position.y,

        z: directional.position.z

      },

      totalLights: 3

    }

  }


  public isInitialized(): boolean {

    return (

      this.root !== null &&

      this.ambientLight !== null &&

      this.hemisphereLight !== null &&

      this.directionalLight !== null

    )

  }


  public dispose(): void {

    this.directionalLight?.dispose()

    this.ambientLight?.dispose()

    this.hemisphereLight?.dispose()

    if (this.root) {

      this.root.removeFromParent()

      this.root.clear()

    }

    this.ambientLight = null

    this.hemisphereLight = null

    this.directionalLight = null

    this.root = null

  }

}
