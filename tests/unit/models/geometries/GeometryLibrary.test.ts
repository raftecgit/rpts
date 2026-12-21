import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi
} from 'vitest'

import {
  BoxGeometry,
  PlaneGeometry,
  CylinderGeometry,
  SphereGeometry,
  ConeGeometry,
  RingGeometry,
  TorusGeometry,
  EdgesGeometry,
  BufferGeometry,
  Mesh
} from 'three'

import {
  GeometryLibrary
} from '../../../../models/geometries/GeometryLibrary'

import {
  MaterialLibrary
} from '../../../../models/materials/MaterialLibrary'

import type {
  GeometryDefinition
} from '../../../../models/types/GeometryTypes'


describe('GeometryLibrary', () => {

  let library: GeometryLibrary

  const customBox: GeometryDefinition = {

    id: 'custom-box',

    name: 'Custom Box',

    category: 'CUSTOM',

    kind: 'BOX',

    parameters: {

      width: 10,

      height: 5,

      depth: 3

    }

  }


  beforeEach(() => {

    library = new GeometryLibrary()

  })


  afterEach(() => {

    library.dispose()

  })


  it('should create the geometry library', () => {

    expect(library).toBeDefined()

  })


  it('should not be initialized by default', () => {

    expect(library.isInitialized()).toBe(false)

  })


  it('should initialize the library', () => {

    library.initialize()

    expect(library.isInitialized()).toBe(true)

  })


  it('should register 33 default geometries', () => {

    library.initialize()

    expect(library.getIds()).toHaveLength(33)

  })


  it('should use lazy loading', () => {

    library.initialize()

    expect(library.getStatistics().cachedGeometries)
      .toBe(0)

  })


  it('should create box geometries', () => {

    library.initialize()

    expect(library.get('unit-box'))
      .toBeInstanceOf(BoxGeometry)

  })


  it('should create plane geometries', () => {

    library.initialize()

    expect(library.get('unit-plane'))
      .toBeInstanceOf(PlaneGeometry)

  })


  it('should create cylinder geometries', () => {

    library.initialize()

    expect(library.get('unit-cylinder'))
      .toBeInstanceOf(CylinderGeometry)

  })


  it('should create sphere geometries', () => {

    library.initialize()

    expect(library.get('unit-sphere'))
      .toBeInstanceOf(SphereGeometry)

  })


  it('should create cone geometries', () => {

    library.initialize()

    expect(library.get('unit-cone'))
      .toBeInstanceOf(ConeGeometry)

  })


  it('should create ring geometries', () => {

    library.initialize()

    expect(library.get('unit-ring'))
      .toBeInstanceOf(RingGeometry)

  })


  it('should create torus geometries', () => {

    library.initialize()

    expect(library.get('unit-torus'))
      .toBeInstanceOf(TorusGeometry)

  })


  it('should create edges geometries', () => {

    library.initialize()

    expect(library.get('bounding-box'))
      .toBeInstanceOf(EdgesGeometry)

  })


  it('should reuse cached geometries', () => {

    library.initialize()

    expect(library.get('unit-box'))
      .toBe(library.get('unit-box'))

  })


  it('should track cache hits', () => {

    library.initialize()

    library.get('unit-box')

    library.get('unit-box')

    expect(library.getStatistics().cacheHits)
      .toBe(1)

  })


  it('should track cache misses', () => {

    library.initialize()

    library.get('unit-box')

    library.get('unit-plane')

    expect(library.getStatistics().cacheMisses)
      .toBe(2)

  })


  it('should calculate bounding boxes', () => {

    library.initialize()

    expect(library.get('unit-box').boundingBox)
      .not.toBeNull()

  })


  it('should calculate bounding spheres', () => {

    library.initialize()

    expect(library.get('unit-box').boundingSphere)
      .not.toBeNull()

  })


  it('should calculate unit box dimensions', () => {

    library.initialize()

    expect(library.getBounds('unit-box').size)
      .toEqual({

        x: 1,

        y: 1,

        z: 1

      })

  })


  it('should preserve 20ft container dimensions', () => {

    library.initialize()

    const size = library.getBounds('container-20ft').size

    expect(size.x).toBeCloseTo(6.058, 5)

    expect(size.y).toBeCloseTo(2.591, 5)

    expect(size.z).toBeCloseTo(2.438, 5)

  })


  it('should preserve 40ft container dimensions', () => {

    library.initialize()

    const size = library.getBounds('container-40ft').size

    expect(size.x).toBeCloseTo(12.192, 5)

    expect(size.y).toBeCloseTo(2.591, 5)

    expect(size.z).toBeCloseTo(2.438, 5)

  })


  it('should preserve high cube height', () => {

    library.initialize()

    expect(
      library.getBounds('container-40ft-hc').size.y
    ).toBeCloseTo(2.896, 5)

  })


  it('should register custom definitions', () => {

    library.initialize()

    library.register(customBox)

    expect(library.has('custom-box')).toBe(true)

  })


  it('should create custom box dimensions', () => {

    library.initialize()

    library.register(customBox)

    expect(library.getBounds('custom-box').size)
      .toEqual({

        x: 10,

        y: 5,

        z: 3

      })

  })


  it('should register custom buffer geometries', () => {

    library.initialize()

    const geometry = new BoxGeometry(2, 3, 4)

    try {

      library.registerCustom(
        'custom-buffer',
        'Custom Buffer',
        geometry
      )

      expect(library.get('custom-buffer'))
        .toBeInstanceOf(BufferGeometry)

      expect(library.get('custom-buffer'))
        .not.toBe(geometry)

    } finally {

      geometry.dispose()

    }

  })


  it('should reject empty custom geometries', () => {

    library.initialize()

    const geometry = new BufferGeometry()

    try {

      expect(() => library.registerCustom(

        'empty-buffer',

        'Empty Buffer',

        geometry

      )).toThrow('requires position vertices')

    } finally {

      geometry.dispose()

    }

  })


  it('should reject duplicate geometry IDs', () => {

    library.initialize()

    library.register(customBox)

    expect(() => library.register(customBox))
      .toThrow('already registered')

  })


  it('should reject unknown geometries', () => {

    library.initialize()

    expect(() => library.get('unknown'))
      .toThrow('not registered')

  })


  it('should reject invalid dimensions', () => {

    library.initialize()

    expect(() => library.register({

      ...customBox,

      parameters: {

        width: -1,

        height: 2,

        depth: 3

      }

    })).toThrow('Invalid geometry parameter')

  })


  it('should reject invalid segment counts', () => {

    library.initialize()

    expect(() => library.register({

      ...customBox,

      parameters: {

        ...customBox.parameters,

        widthSegments: 10000

      }

    })).toThrow('Invalid geometry segments')

  })


  it('should reject invalid ring radii', () => {

    library.initialize()

    expect(() => library.register({

      id: 'invalid-ring',

      name: 'Invalid Ring',

      category: 'CUSTOM',

      kind: 'RING',

      parameters: {

        innerRadius: 2,

        outerRadius: 1

      }

    })).toThrow('Inner radius')

  })


  it('should reject unknown edges sources', () => {

    library.initialize()

    expect(() => library.register({

      id: 'invalid-edges',

      name: 'Invalid Edges',

      category: 'DEBUG',

      kind: 'EDGES',

      parameters: {

        sourceGeometryId: 'unknown'

      }

    })).toThrow('Invalid source geometry')

  })


  it('should reject self-referencing geometries', () => {

    library.initialize()

    expect(() => library.register({

      id: 'self-edges',

      name: 'Self Edges',

      category: 'DEBUG',

      kind: 'EDGES',

      parameters: {

        sourceGeometryId: 'self-edges'

      }

    })).toThrow('cannot reference itself')

  })


  it('should clone geometries independently', () => {

    library.initialize()

    const original = library.get('unit-box')

    const clone = library.clone('unit-box')

    try {

      expect(clone).not.toBe(original)

      expect(clone.uuid).not.toBe(original.uuid)

      expect(clone.userData.shared).toBe(false)

    } finally {

      clone.dispose()

    }

  })


  it('should isolate cloned geometry transformations', () => {

    library.initialize()

    const clone = library.clone('unit-box')

    try {

      clone.scale(2, 2, 2)

      expect(library.getBounds('unit-box').size.x)
        .toBe(1)

    } finally {

      clone.dispose()

    }

  })


  it('should list container geometries', () => {

    library.initialize()

    expect(library.getByCategory('CONTAINER'))
      .toHaveLength(6)

  })


  it('should preload selected geometries', () => {

    library.initialize()

    library.preload([

      'unit-box',

      'unit-sphere'

    ])

    expect(library.getStatistics().cachedGeometries)
      .toBe(2)

  })


  it('should preload all geometries', () => {

    library.initialize()

    library.preloadAll()

    expect(library.getStatistics().cachedGeometries)
      .toBe(33)

  })


  it('should support automatic preloading', () => {

    const preloaded = new GeometryLibrary({

      preloadDefaults: true

    })

    try {

      preloaded.initialize()

      expect(preloaded.getStatistics().cachedGeometries)
        .toBe(33)

    } finally {

      preloaded.dispose()

    }

  })


  it('should calculate vertex statistics', () => {

    library.initialize()

    library.get('unit-box')

    expect(library.getStatistics().totalVertices)
      .toBe(24)

  })


  it('should calculate triangle statistics', () => {

    library.initialize()

    library.get('unit-box')

    expect(library.getStatistics().totalTriangles)
      .toBe(12)

  })


  it('should exclude edges from triangle statistics', () => {

    library.initialize()

    library.get('bounding-box')

    expect(library.getStatistics().totalTriangles)
      .toBe(12)

  })


  it('should estimate geometry memory', () => {

    library.initialize()

    library.get('unit-box')

    expect(library.getStatistics().estimatedMemoryBytes)
      .toBeGreaterThan(0)

  })


  it('should calculate category statistics', () => {

    library.initialize()

    const statistics = library.getStatistics()

    expect(statistics.categories.PRIMITIVE).toBe(7)

    expect(statistics.categories.CONTAINER).toBe(6)

    expect(statistics.categories.EQUIPMENT).toBe(4)

  })


  it('should provide library state', () => {

    library.initialize()

    expect(library.getState().initialized)
      .toBe(true)

  })


  it('should reject duplicate initialization', () => {

    library.initialize()

    expect(() => library.initialize())
      .toThrow('already initialized')

  })


  it('should reject access before initialization', () => {

    expect(() => library.get('unit-box'))
      .toThrow('not initialized')

  })


  it('should dispose cached geometries', () => {

    library.initialize()

    const geometry = library.get('unit-box')

    const spy = vi.spyOn(geometry, 'dispose')

    library.dispose()

    expect(spy).toHaveBeenCalledTimes(1)

  })


  it('should clear resources on disposal', () => {

    library.initialize()

    library.preloadAll()

    library.dispose()

    expect(library.getStatistics().cachedGeometries)
      .toBe(0)

    expect(library.getStatistics().registeredGeometries)
      .toBe(0)

    expect(library.isInitialized())
      .toBe(false)

  })


  it('should support repeated disposal', () => {

    library.dispose()

    expect(() => library.dispose()).not.toThrow()

  })


  it('should support reinitialization', () => {

    library.initialize()

    library.dispose()

    library.initialize()

    expect(library.getIds()).toHaveLength(33)

  })


  it('should integrate with MaterialLibrary', () => {

    const materials = new MaterialLibrary()

    library.initialize()

    materials.initialize()

    try {

      const geometry = library.get('container-40ft')

      const material = materials.getStandard('container-red')

      const mesh = new Mesh(geometry, material)

      expect(mesh.geometry).toBe(geometry)

      expect(mesh.material).toBe(material)

    } finally {

      materials.dispose()

    }

  })

})
