import {
  WebGLRenderer,
  Vector2
} from 'three'

import type {
  Scene,
  Camera
} from 'three'

import type {
  RendererConfiguration,
  RendererDimensions,
  RendererStatistics
} from '../types/RenderingTypes'

import {
  RENDERING_CONSTANTS
} from '../constants/RenderingConstants'

import {
  DEFAULT_RENDERER_CONFIGURATION
} from '../../config/rendering/default-rendering'


export class RendererManager {

  private renderer: WebGLRenderer | null = null

  private container: HTMLElement | null = null

  private configuration: RendererConfiguration


  constructor(
    configuration: Partial<RendererConfiguration> = {}
  ) {

    this.configuration = {
      ...DEFAULT_RENDERER_CONFIGURATION,
      ...configuration
    }

  }


  public initialize(container: HTMLElement): void {

    if (this.renderer) {
      throw new Error(
        'RendererManager is already initialized.'
      )
    }

    if (typeof window === 'undefined') {
      throw new Error(
        'RendererManager requires a browser environment.'
      )
    }

    try {

      this.container = container

      this.renderer = new WebGLRenderer({
        antialias: this.configuration.antialias,
        alpha: this.configuration.alpha,
        powerPreference:
          this.configuration.powerPreference
      })

      this.configureRenderer()

      this.resize(
        container.clientWidth,
        container.clientHeight
      )

      this.renderer.domElement.style.display = 'block'
      this.renderer.domElement.style.width = '100%'
      this.renderer.domElement.style.height = '100%'

      container.appendChild(
        this.renderer.domElement
      )

    } catch (error) {

      this.dispose()

      throw error

    }

  }


  private configureRenderer(): void {

    const renderer = this.getRenderer()

    const pixelRatio = Math.min(
      window.devicePixelRatio ||
        RENDERING_CONSTANTS.DEFAULT_PIXEL_RATIO,
      this.configuration.maxPixelRatio
    )

    renderer.setPixelRatio(pixelRatio)

    renderer.shadowMap.enabled =
      this.configuration.shadowsEnabled

    renderer.shadowMap.type =
      this.configuration.shadowMapType

    renderer.toneMapping =
      this.configuration.toneMapping

    renderer.toneMappingExposure =
      this.configuration.toneMappingExposure

    renderer.outputColorSpace =
      this.configuration.outputColorSpace

    renderer.setClearColor(
      this.configuration.clearColor,
      this.configuration.clearAlpha
    )

  }


  public render(
    scene: Scene,
    camera: Camera
  ): void {

    this.getRenderer().render(
      scene,
      camera
    )

  }


  public resize(
    width: number,
    height: number
  ): void {

    const renderer = this.getRenderer()

    const safeWidth = Math.max(
      RENDERING_CONSTANTS.MIN_WIDTH,
      Math.floor(width)
    )

    const safeHeight = Math.max(
      RENDERING_CONSTANTS.MIN_HEIGHT,
      Math.floor(height)
    )

    renderer.setSize(
      safeWidth,
      safeHeight,
      false
    )

  }


  public setShadowsEnabled(
    enabled: boolean
  ): void {

    const renderer = this.getRenderer()

    renderer.shadowMap.enabled = enabled

    this.configuration.shadowsEnabled = enabled

  }


  public setPixelRatio(
    pixelRatio: number
  ): void {

    if (!Number.isFinite(pixelRatio) || pixelRatio <= 0) {
      throw new Error('Invalid pixel ratio.')
    }

    const renderer = this.getRenderer()

    const safePixelRatio = Math.min(
      pixelRatio,
      this.configuration.maxPixelRatio
    )

    renderer.setPixelRatio(safePixelRatio)

  }


  public getDimensions(): RendererDimensions {

    const renderer = this.getRenderer()

    const size = renderer.getSize(
      new Vector2()
    )

    return {
      width: size.x,
      height: size.y,
      pixelRatio: renderer.getPixelRatio()
    }

  }


  public getStatistics(): RendererStatistics {

    const info = this.getRenderer().info

    return {

      frame: info.render.frame,

      drawCalls: info.render.calls,

      triangles: info.render.triangles,

      points: info.render.points,

      lines: info.render.lines,

      geometries: info.memory.geometries,

      textures: info.memory.textures,

      programs: info.programs?.length ?? 0

    }

  }


  public getConfiguration():
    Readonly<RendererConfiguration> {

    return Object.freeze({
      ...this.configuration
    })

  }


  public getRenderer(): WebGLRenderer {

    if (!this.renderer) {

      throw new Error(
        'RendererManager is not initialized.'
      )

    }

    return this.renderer

  }


  public getCanvas(): HTMLCanvasElement {

    return this.getRenderer().domElement

  }


  public isInitialized(): boolean {

    return this.renderer !== null

  }


  public dispose(): void {

    if (this.renderer) {

      this.renderer.setAnimationLoop(null)

      this.renderer.dispose()

      this.renderer.forceContextLoss()

      this.renderer.domElement.remove()

    }

    this.renderer = null

    this.container = null

  }

}
