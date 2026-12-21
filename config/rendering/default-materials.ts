import type {
  MaterialDefinition,
  MaterialLibraryConfiguration
} from '../../models/types/MaterialTypes'


export const DEFAULT_MATERIAL_LIBRARY_CONFIGURATION:
  Readonly<MaterialLibraryConfiguration> = Object.freeze({

    preloadDefaults: false

})


export const DEFAULT_MATERIAL_DEFINITIONS:
  ReadonlyArray<Readonly<MaterialDefinition>> = Object.freeze([

  // ==================================================
  // INFRASTRUCTURE
  // ==================================================

  {
    id: 'concrete',
    name: 'Concrete',
    category: 'INFRASTRUCTURE',
    kind: 'STANDARD',
    color: 0x9ca3af,
    roughness: 0.95,
    metalness: 0
  },

  {
    id: 'asphalt',
    name: 'Asphalt',
    category: 'INFRASTRUCTURE',
    kind: 'STANDARD',
    color: 0x374151,
    roughness: 1,
    metalness: 0
  },

  {
    id: 'steel',
    name: 'Steel',
    category: 'INFRASTRUCTURE',
    kind: 'STANDARD',
    color: 0x64748b,
    roughness: 0.35,
    metalness: 0.85
  },

  {
    id: 'galvanized-steel',
    name: 'Galvanized Steel',
    category: 'INFRASTRUCTURE',
    kind: 'STANDARD',
    color: 0xcbd5e1,
    roughness: 0.45,
    metalness: 0.75
  },

  // ==================================================
  // ENVIRONMENT
  // ==================================================

  {
    id: 'ground',
    name: 'Ground Surface',
    category: 'ENVIRONMENT',
    kind: 'STANDARD',
    color: 0x64748b,
    roughness: 0.95,
    metalness: 0
  },

  {
    id: 'water',
    name: 'Water Surface',
    category: 'ENVIRONMENT',
    kind: 'STANDARD',
    color: 0x164e63,
    roughness: 0.35,
    metalness: 0.15
  },

  {
    id: 'grass',
    name: 'Grass',
    category: 'ENVIRONMENT',
    kind: 'STANDARD',
    color: 0x4d7c0f,
    roughness: 1,
    metalness: 0
  },

  {
    id: 'sand',
    name: 'Sand',
    category: 'ENVIRONMENT',
    kind: 'STANDARD',
    color: 0xd6c29a,
    roughness: 1,
    metalness: 0
  },

  // ==================================================
  // CONTAINERS
  // ==================================================

  {
    id: 'container-red',
    name: 'Red Container',
    category: 'CONTAINER',
    kind: 'STANDARD',
    color: 0xb91c1c,
    roughness: 0.65,
    metalness: 0.35
  },

  {
    id: 'container-blue',
    name: 'Blue Container',
    category: 'CONTAINER',
    kind: 'STANDARD',
    color: 0x1d4ed8,
    roughness: 0.65,
    metalness: 0.35
  },

  {
    id: 'container-green',
    name: 'Green Container',
    category: 'CONTAINER',
    kind: 'STANDARD',
    color: 0x15803d,
    roughness: 0.65,
    metalness: 0.35
  },

  {
    id: 'container-orange',
    name: 'Orange Container',
    category: 'CONTAINER',
    kind: 'STANDARD',
    color: 0xc2410c,
    roughness: 0.65,
    metalness: 0.35
  },

  {
    id: 'container-gray',
    name: 'Gray Container',
    category: 'CONTAINER',
    kind: 'STANDARD',
    color: 0x6b7280,
    roughness: 0.65,
    metalness: 0.35
  },

  {
    id: 'container-reefer',
    name: 'Reefer Container',
    category: 'CONTAINER',
    kind: 'STANDARD',
    color: 0xf1f5f9,
    roughness: 0.55,
    metalness: 0.3
  },

  {
    id: 'container-tank',
    name: 'Tank Container',
    category: 'CONTAINER',
    kind: 'STANDARD',
    color: 0xe2e8f0,
    roughness: 0.3,
    metalness: 0.7
  },

  // ==================================================
  // EQUIPMENT
  // ==================================================

  {
    id: 'sts-crane',
    name: 'STS Crane',
    category: 'EQUIPMENT',
    kind: 'STANDARD',
    color: 0xdc2626,
    roughness: 0.5,
    metalness: 0.5
  },

  {
    id: 'rtg-crane',
    name: 'RTG Crane',
    category: 'EQUIPMENT',
    kind: 'STANDARD',
    color: 0xeab308,
    roughness: 0.5,
    metalness: 0.5
  },

  {
    id: 'spreader',
    name: 'Spreader',
    category: 'EQUIPMENT',
    kind: 'STANDARD',
    color: 0xf59e0b,
    roughness: 0.45,
    metalness: 0.65
  },

  // ==================================================
  // VEHICLES
  // ==================================================

  {
    id: 'truck-body',
    name: 'Truck Body',
    category: 'VEHICLE',
    kind: 'STANDARD',
    color: 0xf8fafc,
    roughness: 0.35,
    metalness: 0.4
  },

  {
    id: 'truck-chassis',
    name: 'Truck Chassis',
    category: 'VEHICLE',
    kind: 'STANDARD',
    color: 0x1f2937,
    roughness: 0.6,
    metalness: 0.7
  },

  {
    id: 'rubber',
    name: 'Rubber',
    category: 'VEHICLE',
    kind: 'STANDARD',
    color: 0x171717,
    roughness: 1,
    metalness: 0
  },

  {
    id: 'glass',
    name: 'Vehicle Glass',
    category: 'VEHICLE',
    kind: 'STANDARD',
    color: 0x93c5fd,
    roughness: 0.1,
    metalness: 0.1,
    opacity: 0.35,
    transparent: true,
    depthWrite: false
  },

  // ==================================================
  // VESSELS
  // ==================================================

  {
    id: 'vessel-hull',
    name: 'Vessel Hull',
    category: 'VESSEL',
    kind: 'STANDARD',
    color: 0x991b1b,
    roughness: 0.65,
    metalness: 0.4
  },

  {
    id: 'vessel-deck',
    name: 'Vessel Deck',
    category: 'VESSEL',
    kind: 'STANDARD',
    color: 0x475569,
    roughness: 0.8,
    metalness: 0.3
  },

  {
    id: 'vessel-superstructure',
    name: 'Vessel Superstructure',
    category: 'VESSEL',
    kind: 'STANDARD',
    color: 0xf8fafc,
    roughness: 0.5,
    metalness: 0.3
  },

  // ==================================================
  // MARKINGS
  // ==================================================

  {
    id: 'marking-white',
    name: 'White Marking',
    category: 'MARKING',
    kind: 'BASIC',
    color: 0xffffff
  },

  {
    id: 'marking-yellow',
    name: 'Yellow Marking',
    category: 'MARKING',
    kind: 'BASIC',
    color: 0xfacc15
  },

  {
    id: 'marking-red',
    name: 'Red Marking',
    category: 'MARKING',
    kind: 'BASIC',
    color: 0xef4444
  },

  // ==================================================
  // INTERACTION
  // ==================================================

  {
    id: 'selected',
    name: 'Selected Object',
    category: 'INTERACTION',
    kind: 'BASIC',
    color: 0x22d3ee,
    opacity: 0.35,
    transparent: true,
    depthWrite: false
  },

  {
    id: 'highlighted',
    name: 'Highlighted Object',
    category: 'INTERACTION',
    kind: 'BASIC',
    color: 0xfacc15,
    opacity: 0.25,
    transparent: true,
    depthWrite: false
  },

  // ==================================================
  // DEBUG
  // ==================================================

  {
    id: 'wireframe',
    name: 'Debug Wireframe',
    category: 'DEBUG',
    kind: 'BASIC',
    color: 0x22c55e,
    wireframe: true
  },

  {
    id: 'bounding-box',
    name: 'Bounding Box',
    category: 'DEBUG',
    kind: 'LINE',
    color: 0xf97316
  }

] satisfies MaterialDefinition[])
