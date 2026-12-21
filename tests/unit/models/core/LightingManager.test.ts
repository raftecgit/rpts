import {

  describe,

  it,

  expect,

  beforeEach,

  afterEach

} from 'vitest'


import {

  AmbientLight,

  HemisphereLight,

  DirectionalLight,

  Group

} from 'three'


import {

  LightingManager

} from '../../../../models/core/LightingManager'


import {

  SceneManager

} from '../../../../models/core/SceneManager'


describe('LightingManager', () => {

  let manager: LightingManager

  let parent: Group


  beforeEach(() => {

    manager = new LightingManager()

    parent = new Group()

  })


  afterEach(() => {

    manager.dispose()

  })


  it('should create a lighting manager', () => {

    expect(manager).toBeDefined()

    expect(manager.isInitialized()).toBe(false)

  })


  it('should initialize the lighting system', () => {

    manager.initialize(parent)

    expect(manager.isInitialized()).toBe(true)

  })


  it('should attach lighting to the parent group', () => {

    manager.initialize(parent)

    expect(parent.children)
      .toContain(manager.getRoot())

  })


  it('should create an ambient light', () => {

    manager.initialize(parent)

    expect(manager.getAmbientLight())
      .toBeInstanceOf(AmbientLight)

  })


  it('should create a hemisphere light', () => {

    manager.initialize(parent)

    expect(manager.getHemisphereLight())
      .toBeInstanceOf(HemisphereLight)

  })


  it('should create a directional light', () => {

    manager.initialize(parent)

    expect(manager.getDirectionalLight())
      .toBeInstanceOf(DirectionalLight)

  })


  it('should attach the directional light target', () => {

    manager.initialize(parent)

    expect(manager.getRoot().children)
      .toContain(
        manager.getDirectionalLight().target
      )

  })


  it('should use the DAY profile by default', () => {

    manager.initialize(parent)

    expect(manager.getProfile()).toBe('DAY')

  })


  it('should support a custom initial profile', () => {

    const customManager = new LightingManager({

      profile: 'NIGHT'

    })

    try {

      customManager.initialize(parent)

      expect(customManager.getProfile())
        .toBe('NIGHT')

    } finally {

      customManager.dispose()

    }

  })


  it('should apply the DAWN profile', () => {

    manager.initialize(parent)

    manager.setProfile('DAWN')

    expect(manager.getProfile()).toBe('DAWN')

    expect(
      manager.getDirectionalLight().intensity
    ).toBe(1.8)

  })


  it('should apply the DUSK profile', () => {

    manager.initialize(parent)

    manager.setProfile('DUSK')

    expect(manager.getProfile()).toBe('DUSK')

    expect(
      manager.getDirectionalLight().intensity
    ).toBe(1.5)

  })


  it('should apply the NIGHT profile', () => {

    manager.initialize(parent)

    manager.setProfile('NIGHT')

    expect(manager.getProfile()).toBe('NIGHT')

    expect(
      manager.getDirectionalLight().intensity
    ).toBe(0.3)

  })


  it('should restore the DAY profile', () => {

    manager.initialize(parent)

    manager.setProfile('NIGHT')

    manager.setProfile('DAY')

    expect(
      manager.getDirectionalLight().intensity
    ).toBe(2.5)

  })


  it('should enable and disable lighting', () => {

    manager.initialize(parent)

    manager.setEnabled(false)

    expect(manager.isEnabled()).toBe(false)

    manager.setEnabled(true)

    expect(manager.isEnabled()).toBe(true)

  })


  it('should enable and disable shadows', () => {

    manager.initialize(parent)

    manager.setShadowsEnabled(false)

    expect(manager.areShadowsEnabled())
      .toBe(false)

    manager.setShadowsEnabled(true)

    expect(manager.areShadowsEnabled())
      .toBe(true)

  })


  it('should configure the shadow map', () => {

    manager.initialize(parent)

    const shadow =
      manager.getDirectionalLight().shadow

    expect(shadow.mapSize.x).toBe(2048)

    expect(shadow.mapSize.y).toBe(2048)

  })


  it('should configure the shadow camera', () => {

    manager.initialize(parent)

    const camera =
      manager.getDirectionalLight().shadow.camera

    expect(camera.left).toBe(-600)

    expect(camera.right).toBe(600)

    expect(camera.top).toBe(600)

    expect(camera.bottom).toBe(-600)

  })


  it('should update ambient light intensity', () => {

    manager.initialize(parent)

    manager.setAmbientIntensity(0.8)

    expect(manager.getAmbientLight().intensity)
      .toBe(0.8)

  })


  it('should update hemisphere light intensity', () => {

    manager.initialize(parent)

    manager.setHemisphereIntensity(1.5)

    expect(manager.getHemisphereLight().intensity)
      .toBe(1.5)

  })


  it('should update directional light intensity', () => {

    manager.initialize(parent)

    manager.setDirectionalIntensity(3)

    expect(manager.getDirectionalLight().intensity)
      .toBe(3)

  })


  it('should reject negative light intensity', () => {

    manager.initialize(parent)

    expect(() => manager.setAmbientIntensity(-1))
      .toThrow('Invalid light intensity.')

  })


  it('should reject non-finite light intensity', () => {

    manager.initialize(parent)

    expect(() => manager.setDirectionalIntensity(
      Number.NaN
    )).toThrow('Invalid light intensity.')

  })


  it('should provide lighting state', () => {

    manager.initialize(parent)

    const state = manager.getState()

    expect(state.profile).toBe('DAY')

    expect(state.enabled).toBe(true)

    expect(state.shadowsEnabled).toBe(true)

    expect(state.totalLights).toBe(3)

  })


  it('should reject duplicate initialization', () => {

    manager.initialize(parent)

    expect(() => manager.initialize(parent))
      .toThrow(
        'LightingManager is already initialized.'
      )

  })


  it('should reject access before initialization', () => {

    expect(() => manager.getRoot())
      .toThrow(
        'LightingManager is not initialized.'
      )

  })


  it('should reject invalid shadow map sizes', () => {

    const invalidManager = new LightingManager({

      shadows: {

        mapSize: 1500

      }

    })

    expect(() => invalidManager.initialize(parent))
      .toThrow('Invalid shadow map size.')

  })


  it('should dispose the lighting system', () => {

    manager.initialize(parent)

    manager.dispose()

    expect(manager.isInitialized()).toBe(false)

    expect(parent.children).toHaveLength(0)

  })


  it('should support repeated disposal', () => {

    manager.initialize(parent)

    manager.dispose()

    expect(() => manager.dispose())
      .not.toThrow()

  })


  it('should support reinitialization', () => {

    manager.initialize(parent)

    manager.dispose()

    manager.initialize(parent)

    expect(manager.isInitialized()).toBe(true)

    expect(parent.children).toHaveLength(1)

  })


  it('should integrate with SceneManager', () => {

    const sceneManager = new SceneManager()

    sceneManager.initialize()

    try {

      manager.initialize(
        sceneManager.getGroup('lighting')
      )

      expect(
        sceneManager.getStatistics().lights
      ).toBe(3)

      manager.dispose()

      expect(
        sceneManager.getStatistics().lights
      ).toBe(0)

    } finally {

      manager.dispose()

      sceneManager.dispose()

    }

  })

})
