import type {
  GeometryDefinition,
  GeometryLibraryConfiguration
} from '../../models/types/GeometryTypes'


export const DEFAULT_GEOMETRY_LIBRARY_CONFIGURATION:
  Readonly<GeometryLibraryConfiguration> = Object.freeze({

    preloadDefaults: false,

    computeBoundingBox: true,

    computeBoundingSphere: true

})


export const DEFAULT_GEOMETRY_DEFINITIONS:
  ReadonlyArray<GeometryDefinition> = Object.freeze([

  // ==================================================
  // PRIMITIVES
  // ==================================================

  {
    id: 'unit-box',
    name: 'Unit Box',
    category: 'PRIMITIVE',
    kind: 'BOX',
    parameters: {
      width: 1,
      height: 1,
      depth: 1
    }
  },

  {
    id: 'unit-plane',
    name: 'Unit Plane',
    category: 'PRIMITIVE',
    kind: 'PLANE',
    parameters: {
      width: 1,
      height: 1
    }
  },

  {
    id: 'unit-cylinder',
    name: 'Unit Cylinder',
    category: 'PRIMITIVE',
    kind: 'CYLINDER',
    parameters: {
      radiusTop: 0.5,
      radiusBottom: 0.5,
      height: 1,
      radialSegments: 16
    }
  },

  {
    id: 'unit-sphere',
    name: 'Unit Sphere',
    category: 'PRIMITIVE',
    kind: 'SPHERE',
    parameters: {
      radius: 0.5,
      widthSegments: 16,
      heightSegments: 12
    }
  },

  {
    id: 'unit-cone',
    name: 'Unit Cone',
    category: 'PRIMITIVE',
    kind: 'CONE',
    parameters: {
      radius: 0.5,
      height: 1,
      radialSegments: 16
    }
  },

  {
    id: 'unit-ring',
    name: 'Unit Ring',
    category: 'PRIMITIVE',
    kind: 'RING',
    parameters: {
      innerRadius: 0.4,
      outerRadius: 0.5,
      thetaSegments: 32
    }
  },

  {
    id: 'unit-torus',
    name: 'Unit Torus',
    category: 'PRIMITIVE',
    kind: 'TORUS',
    parameters: {
      radius: 0.5,
      tube: 0.1,
      radialSegments: 8,
      tubularSegments: 24
    }
  },

  // ==================================================
  // CONTAINERS
  // ==================================================

  {
    id: 'container-20ft',
    name: '20ft Standard Container',
    category: 'CONTAINER',
    kind: 'BOX',
    parameters: {
      width: 6.058,
      height: 2.591,
      depth: 2.438
    }
  },

  {
    id: 'container-40ft',
    name: '40ft Standard Container',
    category: 'CONTAINER',
    kind: 'BOX',
    parameters: {
      width: 12.192,
      height: 2.591,
      depth: 2.438
    }
  },

  {
    id: 'container-40ft-hc',
    name: '40ft High Cube Container',
    category: 'CONTAINER',
    kind: 'BOX',
    parameters: {
      width: 12.192,
      height: 2.896,
      depth: 2.438
    }
  },

  {
    id: 'container-45ft-hc',
    name: '45ft High Cube Container',
    category: 'CONTAINER',
    kind: 'BOX',
    parameters: {
      width: 13.716,
      height: 2.896,
      depth: 2.438
    }
  },

  {
    id: 'container-20ft-reefer',
    name: '20ft Reefer Container',
    category: 'CONTAINER',
    kind: 'BOX',
    parameters: {
      width: 6.058,
      height: 2.591,
      depth: 2.438
    }
  },

  {
    id: 'container-40ft-reefer',
    name: '40ft High Cube Reefer',
    category: 'CONTAINER',
    kind: 'BOX',
    parameters: {
      width: 12.192,
      height: 2.896,
      depth: 2.438
    }
  },

  // ==================================================
  // INFRASTRUCTURE
  // ==================================================

  {
    id: 'quay-section',
    name: 'Quay Section',
    category: 'INFRASTRUCTURE',
    kind: 'BOX',
    parameters: {
      width: 100,
      height: 5,
      depth: 30
    }
  },

  {
    id: 'road-section',
    name: 'Road Section',
    category: 'INFRASTRUCTURE',
    kind: 'PLANE',
    parameters: {
      width: 100,
      height: 8
    }
  },

  {
    id: 'yard-slot',
    name: 'Yard Container Slot',
    category: 'INFRASTRUCTURE',
    kind: 'PLANE',
    parameters: {
      width: 6.5,
      height: 2.8
    }
  },

  {
    id: 'building-block',
    name: 'Building Block',
    category: 'INFRASTRUCTURE',
    kind: 'BOX',
    parameters: {
      width: 20,
      height: 8,
      depth: 15
    }
  },

  {
    id: 'structural-pillar',
    name: 'Structural Pillar',
    category: 'INFRASTRUCTURE',
    kind: 'CYLINDER',
    parameters: {
      radiusTop: 0.5,
      radiusBottom: 0.5,
      height: 10,
      radialSegments: 12
    }
  },

  // ==================================================
  // EQUIPMENT
  // ==================================================

  {
    id: 'crane-beam',
    name: 'Crane Beam',
    category: 'EQUIPMENT',
    kind: 'BOX',
    parameters: {
      width: 30,
      height: 2,
      depth: 2
    }
  },

  {
    id: 'crane-leg',
    name: 'Crane Leg',
    category: 'EQUIPMENT',
    kind: 'BOX',
    parameters: {
      width: 1.5,
      height: 25,
      depth: 1.5
    }
  },

  {
    id: 'spreader-40ft',
    name: '40ft Spreader',
    category: 'EQUIPMENT',
    kind: 'BOX',
    parameters: {
      width: 12.192,
      height: 0.6,
      depth: 2.438
    }
  },

  {
    id: 'crane-trolley',
    name: 'Crane Trolley',
    category: 'EQUIPMENT',
    kind: 'BOX',
    parameters: {
      width: 4,
      height: 2,
      depth: 4
    }
  },

  // ==================================================
  // VEHICLES
  // ==================================================

  {
    id: 'truck-cabin',
    name: 'Truck Cabin',
    category: 'VEHICLE',
    kind: 'BOX',
    parameters: {
      width: 2.5,
      height: 2.8,
      depth: 2.5
    }
  },

  {
    id: 'truck-chassis',
    name: 'Truck Chassis',
    category: 'VEHICLE',
    kind: 'BOX',
    parameters: {
      width: 12.5,
      height: 0.5,
      depth: 2.5
    }
  },

  {
    id: 'truck-wheel',
    name: 'Truck Wheel',
    category: 'VEHICLE',
    kind: 'CYLINDER',
    parameters: {
      radiusTop: 0.55,
      radiusBottom: 0.55,
      height: 0.35,
      radialSegments: 16
    }
  },

  {
    id: 'truck-axle',
    name: 'Truck Axle',
    category: 'VEHICLE',
    kind: 'CYLINDER',
    parameters: {
      radiusTop: 0.12,
      radiusBottom: 0.12,
      height: 2.5,
      radialSegments: 12
    }
  },

  // ==================================================
  // VESSELS
  // ==================================================

  {
    id: 'vessel-hull',
    name: 'Vessel Hull Placeholder',
    category: 'VESSEL',
    kind: 'BOX',
    parameters: {
      width: 200,
      height: 15,
      depth: 32
    }
  },

  {
    id: 'vessel-deck',
    name: 'Vessel Deck',
    category: 'VESSEL',
    kind: 'BOX',
    parameters: {
      width: 180,
      height: 0.5,
      depth: 30
    }
  },

  {
    id: 'vessel-superstructure',
    name: 'Vessel Superstructure',
    category: 'VESSEL',
    kind: 'BOX',
    parameters: {
      width: 15,
      height: 20,
      depth: 25
    }
  },

  // ==================================================
  // INTERACTION
  // ==================================================

  {
    id: 'selection-ring',
    name: 'Selection Ring',
    category: 'INTERACTION',
    kind: 'RING',
    parameters: {
      innerRadius: 0.9,
      outerRadius: 1,
      thetaSegments: 48
    }
  },

  {
    id: 'position-marker',
    name: 'Position Marker',
    category: 'INTERACTION',
    kind: 'SPHERE',
    parameters: {
      radius: 0.5,
      widthSegments: 12,
      heightSegments: 8
    }
  },

  // ==================================================
  // DEBUG
  // ==================================================

  {
    id: 'bounding-box',
    name: 'Bounding Box Edges',
    category: 'DEBUG',
    kind: 'EDGES',
    parameters: {
      sourceGeometryId: 'unit-box',
      thresholdAngle: 1
    }
  },

  {
    id: 'container-40ft-edges',
    name: '40ft Container Edges',
    category: 'DEBUG',
    kind: 'EDGES',
    parameters: {
      sourceGeometryId: 'container-40ft',
      thresholdAngle: 1
    }
  }

] satisfies GeometryDefinition[])
