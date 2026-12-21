import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi
} from 'vitest'

import {
  MeshStandardMaterial,
  MeshBasicMaterial,
  LineBasicMaterial
} from 'three'

import {
  MaterialLibrary
} from '../../../../models/materials/MaterialLibrary'

import type {
  MaterialDefinition
} from '../../../../models/types/MaterialTypes'


describe('MaterialLibrary', () => {

  let library: MaterialLibrary

  const customDefinition: MaterialDefinition = {

    id: 'custom-material',

    name: 'Custom Material',

    category: 'CUSTOM',

    kind: 'STANDARD',

    color: 0xff0000

  }


  beforeEach(() => {

    library = new MaterialLibrary()

  })


  afterEach(() => {

    library.dispose()

  })


  it('should create a material library', () => {

    expect(library).toBeDefined()

  })


  it('should not be initialized by default', () => {

    expect(library.isInitialized()).toBe(false)

  })


  it('should initialize the library', () => {

    library.initialize()

    expect(library.isInitialized()).toBe(true)

  })


  it('should register 32 default materials', () => {

    library.initialize()

    expect(library.getIds()).toHaveLength(32)

  })


  it('should use lazy loading by default', () => {

    library.initialize()

    expect(library.getStatistics().cachedMaterials)
      .toBe(0)

  })


  it('should create standard materials', () => {

    library.initialize()

    expect(library.get('concrete'))
      .toBeInstanceOf(MeshStandardMaterial)

  })


  it('should create basic materials', () => {

    library.initialize()

    expect(library.get('marking-white'))
      .toBeInstanceOf(MeshBasicMaterial)

  })


  it('should create line materials', () => {

    library.initialize()

    expect(library.get('bounding-box'))
      .toBeInstanceOf(LineBasicMaterial)

  })


  it('should reuse cached material instances', () => {

    library.initialize()

    const first = library.get('steel')

    const second = library.get('steel')

    expect(first).toBe(second)

  })


  it('should track cache hits', () => {

    library.initialize()

    library.get('steel')

    library.get('steel')

    expect(library.getStatistics().cacheHits)
      .toBe(1)

  })


  it('should track cache misses', () => {

    library.initialize()

    library.get('steel')

    library.get('concrete')

    expect(library.getStatistics().cacheMisses)
      .toBe(2)

  })


  it('should preserve material color', () => {

    library.initialize()

    const material = library.getStandard('container-red')

    expect(material.color.getHex())
      .toBe(0xb91c1c)

  })


  it('should preserve roughness', () => {

    library.initialize()

    expect(library.getStandard('steel').roughness)
      .toBe(0.35)

  })


  it('should preserve metalness', () => {

    library.initialize()

    expect(library.getStandard('steel').metalness)
      .toBe(0.85)

  })


  it('should support transparent materials', () => {

    library.initialize()

    const material = library.getStandard('glass')

    expect(material.transparent).toBe(true)

    expect(material.opacity).toBe(0.35)

    expect(material.depthWrite).toBe(false)

  })


  it('should support wireframe materials', () => {

    library.initialize()

    expect(library.getBasic('wireframe').wireframe)
      .toBe(true)

  })


  it('should provide typed standard materials', () => {

    library.initialize()

    expect(library.getStandard('concrete'))
      .toBeInstanceOf(MeshStandardMaterial)

  })


  it('should provide typed basic materials', () => {

    library.initialize()

    expect(library.getBasic('selected'))
      .toBeInstanceOf(MeshBasicMaterial)

  })


  it('should provide typed line materials', () => {

    library.initialize()

    expect(library.getLine('bounding-box'))
      .toBeInstanceOf(LineBasicMaterial)

  })


  it('should reject an incompatible material kind', () => {

    library.initialize()

    expect(() => library.getStandard('bounding-box'))
      .toThrow()

  })


  it('should register custom materials', () => {

    library.initialize()

    library.register(customDefinition)

    expect(library.has('custom-material')).toBe(true)

    expect(library.getStatistics().registeredMaterials)
      .toBe(33)

  })


  it('should reject duplicate material IDs', () => {

    library.initialize()

    library.register(customDefinition)

    expect(() => library.register(customDefinition))
      .toThrow('already registered')

  })


  it('should reject unknown materials', () => {

    library.initialize()

    expect(() => library.get('unknown'))
      .toThrow('not registered')

  })


  it('should reject empty material IDs', () => {

    library.initialize()

    expect(() => library.register({

      ...customDefinition,

      id: ''

    })).toThrow('Material ID is required.')

  })


  it('should reject invalid colors', () => {

    library.initialize()

    expect(() => library.register({

      ...customDefinition,

      color: -1

    })).toThrow('Invalid material color.')

  })


  it('should reject invalid roughness', () => {

    library.initialize()

    expect(() => library.register({

      ...customDefinition,

      roughness: 2

    })).toThrow('Invalid material property.')

  })


  it('should reject invalid opacity', () => {

    library.initialize()

    expect(() => library.register({

      ...customDefinition,

      opacity: -0.5

    })).toThrow('Invalid material property.')

  })


  it('should clone materials independently', () => {

    library.initialize()

    const original = library.get('steel')

    const clone = library.clone('steel')

    try {

      expect(clone).not.toBe(original)

      expect(clone.uuid).not.toBe(original.uuid)

    } finally {

      clone.dispose()

    }

  })


  it('should isolate cloned material modifications', () => {

    library.initialize()

    const original = library.get('steel')

    const clone = library.clone('steel')

    try {

      clone.color.set(0xff0000)

      expect(original.color.getHex())
        .toBe(0x64748b)

    } finally {

      clone.dispose()

    }

  })


  it('should identify shared and cloned materials', () => {

    library.initialize()

    const original = library.get('steel')

    const clone = library.clone('steel')

    try {

      expect(original.userData.shared).toBe(true)

      expect(clone.userData.shared).toBe(false)

    } finally {

      clone.dispose()

    }

  })


  it('should list materials by category', () => {

    library.initialize()

    expect(library.getByCategory('CONTAINER'))
      .toHaveLength(7)

  })


  it('should preload selected materials', () => {

    library.initialize()

    library.preload(['steel', 'concrete'])

    expect(library.isCached('steel')).toBe(true)

    expect(library.isCached('concrete')).toBe(true)

    expect(library.getStatistics().cachedMaterials)
      .toBe(2)

  })


  it('should preload all materials', () => {

    library.initialize()

    library.preloadAll()

    expect(library.getStatistics().cachedMaterials)
      .toBe(32)

  })


  it('should support automatic preloading', () => {

    const preloaded = new MaterialLibrary({

      preloadDefaults: true

    })

    try {

      preloaded.initialize()

      expect(preloaded.getStatistics().cachedMaterials)
        .toBe(32)

    } finally {

      preloaded.dispose()

    }

  })


  it('should calculate material type statistics', () => {

    library.initialize()

    library.preloadAll()

    const statistics = library.getStatistics()

    expect(statistics.standardMaterials).toBe(25)

    expect(statistics.basicMaterials).toBe(6)

    expect(statistics.lineMaterials).toBe(1)

  })


  it('should calculate category statistics', () => {

    library.initialize()

    const statistics = library.getStatistics()

    expect(statistics.categories.CONTAINER).toBe(7)

    expect(statistics.categories.EQUIPMENT).toBe(3)

    expect(statistics.categories.INFRASTRUCTURE).toBe(4)

  })


  it('should provide library state', () => {

    library.initialize()

    const state = library.getState()

    expect(state.initialized).toBe(true)

    expect(state.statistics.registeredMaterials)
      .toBe(32)

  })


  it('should reject duplicate initialization', () => {

    library.initialize()

    expect(() => library.initialize())
      .toThrow('already initialized')

  })


  it('should reject access before initialization', () => {

    expect(() => library.get('steel'))
      .toThrow('not initialized')

  })


  it('should dispose cached material resources', () => {

    library.initialize()

    const material = library.get('steel')

    const disposeSpy = vi.spyOn(material, 'dispose')

    library.dispose()

    expect(disposeSpy).toHaveBeenCalledTimes(1)

  })


  it('should clear the material cache on disposal', () => {

    library.initialize()

    library.preloadAll()

    library.dispose()

    expect(library.getStatistics().cachedMaterials)
      .toBe(0)

    expect(library.getStatistics().registeredMaterials)
      .toBe(0)

    expect(library.isInitialized()).toBe(false)

  })


  it('should support repeated disposal', () => {

    library.dispose()

    expect(() => library.dispose()).not.toThrow()

  })


  it('should support reinitialization', () => {

    library.initialize()

    library.dispose()

    library.initialize()

    expect(library.isInitialized()).toBe(true)

    expect(library.getIds()).toHaveLength(32)

  })

})
