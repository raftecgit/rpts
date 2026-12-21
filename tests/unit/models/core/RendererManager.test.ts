import {
  describe,
  it,
  expect
} from 'vitest'

import {
  RendererManager
} from '../../../../models/core/RendererManager'

import {
  DEFAULT_RENDERER_CONFIGURATION
} from '../../../../config/rendering/default-rendering'


describe('RendererManager', () => {

  it('should create a renderer manager', () => {

    const manager = new RendererManager()

    expect(manager).toBeDefined()

  })


  it('should not be initialized by default', () => {

    const manager = new RendererManager()

    expect(
      manager.isInitialized()
    ).toBe(false)

  })


  it('should use the default configuration', () => {

    const manager = new RendererManager()

    expect(
      manager.getConfiguration()
    ).toEqual(
      DEFAULT_RENDERER_CONFIGURATION
    )

  })


  it('should support custom configuration', () => {

    const manager = new RendererManager({
      antialias: false,
      maxPixelRatio: 1,
      shadowsEnabled: false
    })

    const configuration =
      manager.getConfiguration()

    expect(configuration.antialias)
      .toBe(false)

    expect(configuration.maxPixelRatio)
      .toBe(1)

    expect(configuration.shadowsEnabled)
      .toBe(false)

  })


  it('should reject access before initialization', () => {

    const manager = new RendererManager()

    expect(() => manager.getRenderer())
      .toThrow(
        'RendererManager is not initialized.'
      )

  })


  it('should protect the internal configuration', () => {

    const manager = new RendererManager()

    expect(
      Object.isFrozen(manager.getConfiguration())
    ).toBe(true)

  })


  it('should allow disposal before initialization', () => {

    const manager = new RendererManager()

    expect(() => manager.dispose())
      .not.toThrow()

  })


  it('should support repeated disposal', () => {

    const manager = new RendererManager()

    manager.dispose()

    expect(() => manager.dispose())
      .not.toThrow()

    expect(manager.isInitialized())
      .toBe(false)

  })

})
