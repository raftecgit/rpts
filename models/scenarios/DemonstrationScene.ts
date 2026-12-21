
import {
  Group,
  Mesh,
  MeshStandardMaterial
} from 'three'

import type {
  SceneManager
} from '../core/SceneManager'

import type {
  MaterialLibrary
} from '../materials/MaterialLibrary'

import type {
  GeometryLibrary
} from '../geometries/GeometryLibrary'

import type {
  ObjectRegistry
} from '../registry/ObjectRegistry'


export type DemoContainerType =
  | '20FT'
  | '40FT'
  | '40FT_HC'


export interface DemoContainerDefinition {

  type: DemoContainerType

  geometryId: string

  length: number

  width: number

  height: number

  teu: number

}


export interface DemoYardBlock {

  id: string

  name: string

  x: number

  z: number

  length: number

  width: number

}


export interface DemonstrationSceneStatistics {

  yardBlocks: number

  containers: number

  containers20ft: number

  containers40ft: number

  containers40ftHC: number

  stacks: number

  totalTEU: number

  registeredObjects: number

}


export const DEMO_CONTAINER_DEFINITIONS:
  Readonly<Record<DemoContainerType, DemoContainerDefinition>> = {

    '20FT': {

      type: '20FT',

      geometryId: 'container-20ft',

      length: 6.058,

      width: 2.438,

      height: 2.591,

      teu: 1

    },

    '40FT': {

      type: '40FT',

      geometryId: 'container-40ft',

      length: 12.192,

      width: 2.438,

      height: 2.591,

      teu: 2

    },

    '40FT_HC': {

      type: '40FT_HC',

      geometryId: 'container-40ft-hc',

      length: 12.192,

      width: 2.438,

      height: 2.896,

      teu: 2

    }

  }


export const DEMO_YARD_BLOCKS:
  readonly DemoYardBlock[] = [

    {
      id: 'A01',
      name: 'Yard Block A01',
      x: 300,
      z: 180,
      length: 100,
      width: 40
    },

    {
      id: 'B01',
      name: 'Yard Block B01',
      x: 600,
      z: 180,
      length: 100,
      width: 40
    },

    {
      id: 'C01',
      name: 'Yard Block C01',
      x: 300,
      z: 380,
      length: 100,
      width: 40
    },

    {
      id: 'D01',
      name: 'Yard Block D01',
      x: 600,
      z: 380,
      length: 100,
      width: 40
    }

  ]


const CONTAINER_MATERIALS = [

  'container-red',

  'container-blue',

  'container-green',

  'container-orange',

  'container-gray'

] as const


export class DemonstrationScene {

  private initialized = false

  private yardRoot: Group | null = null

  private containerRoot: Group | null = null

  private registeredIds: string[] = []

  private containerSequence = 0

  private readonly statistics:
    DemonstrationSceneStatistics = {

      yardBlocks: 0,

      containers: 0,

      containers20ft: 0,

      containers40ft: 0,

      containers40ftHC: 0,

      stacks: 0,

      totalTEU: 0,

      registeredObjects: 0

    }


  constructor(

    private readonly sceneManager: SceneManager,

    private readonly materialLibrary: MaterialLibrary,

    private readonly geometryLibrary: GeometryLibrary,

    private readonly objectRegistry: ObjectRegistry

  ) {}


  // =====================================================
  // INITIALIZATION
  // =====================================================

  public initialize(): void {

    if (this.initialized) {

      throw new Error(
        'DemonstrationScene is already initialized.'
      )

    }

    this.validateDependencies()

    this.yardRoot = new Group()

    this.yardRoot.name = 'Demonstration Yard Blocks'

    this.containerRoot = new Group()

    this.containerRoot.name = 'Demonstration Containers'

    try {

      this.sceneManager
        .getGroup('infrastructure')
        .add(this.yardRoot)

      this.sceneManager
        .getGroup('containers')
        .add(this.containerRoot)

      for (const block of DEMO_YARD_BLOCKS) {

        this.createYardBlock(block)

      }

      this.createBlockContainers(DEMO_YARD_BLOCKS[0]!, '20FT')

      this.createBlockContainers(DEMO_YARD_BLOCKS[1]!, '40FT')

      this.createBlockContainers(DEMO_YARD_BLOCKS[2]!, '40FT')

      this.createBlockContainers(DEMO_YARD_BLOCKS[3]!, '40FT_HC')

      this.initialized = true

    } catch (error) {

      this.dispose()

      throw error

    }

  }


  private validateDependencies(): void {

    if (!this.sceneManager.isInitialized()) {

      throw new Error('SceneManager is not initialized.')

    }

    if (!this.materialLibrary.isInitialized()) {

      throw new Error('MaterialLibrary is not initialized.')

    }

    if (!this.geometryLibrary.isInitialized()) {

      throw new Error('GeometryLibrary is not initialized.')

    }

    if (!this.objectRegistry.isInitialized()) {

      throw new Error('ObjectRegistry is not initialized.')

    }

  }


  // =====================================================
  // YARD BLOCKS
  // =====================================================

  private createYardBlock(block: DemoYardBlock): void {

    const geometry =
      this.geometryLibrary.get('unit-box')

    const material =
      this.materialLibrary.getStandard('asphalt')

    const mesh = new Mesh(geometry, material)

    mesh.name = block.name

    mesh.scale.set(

      block.length,

      0.1,

      block.width

    )

    mesh.position.set(

      block.x,

      0.05,

      block.z

    )

    mesh.receiveShadow = true

    mesh.castShadow = false

    this.yardRoot!.add(mesh)

    const id = `DEMO-YARD-${block.id}`

    this.objectRegistry.register({

      id,

      name: block.name,

      category: 'YARD',

      type: 'YARD_BLOCK',

      entityId: block.id,

      geometryId: 'unit-box',

      materialId: 'asphalt',

      selectable: true,

      visible: true,

      object: mesh,

      metadata: {

        blockId: block.id,

        length: block.length,

        width: block.width,

        area: block.length * block.width,

        demonstration: true

      }

    })

    this.registeredIds.push(id)

    this.statistics.yardBlocks++

    this.statistics.registeredObjects++

  }


  // =====================================================
  // CONTAINER DISTRIBUTION
  // =====================================================

  private createBlockContainers(

    block: DemoYardBlock,

    type: DemoContainerType

  ): void {

    const definition =
      DEMO_CONTAINER_DEFINITIONS[type]

    const baySpacing = 16

    const rowSpacing = 4

    // Eight ground containers.

    for (let row = 0; row < 2; row++) {

      for (let bay = 0; bay < 4; bay++) {

        const x =
          block.x - 24 + bay * baySpacing

        const z =
          block.z - 2 + row * rowSpacing

        this.createContainer(

          block,

          definition,

          x,

          z,

          bay + 1,

          row + 1,

          1

        )

      }

    }

    // Two additional containers stacked above
    // existing containers in the first bay.

    for (let tier = 2; tier <= 3; tier++) {

      this.createContainer(

        block,

        definition,

        block.x - 24,

        block.z - 2,

        1,

        1,

        tier

      )

    }

    this.statistics.stacks++

  }


  // =====================================================
  // CONTAINER CREATION
  // =====================================================

  private createContainer(

    block: DemoYardBlock,

    definition: DemoContainerDefinition,

    x: number,

    z: number,

    bay: number,

    row: number,

    tier: number

  ): void {

    this.containerSequence++

    const sequence = String(
      this.containerSequence
    ).padStart(6, '0')

    const id = `DEMO-CNT-${sequence}`

    const materialId = CONTAINER_MATERIALS[
      (this.containerSequence - 1) %
      CONTAINER_MATERIALS.length
    ]!

    const geometry =
      this.geometryLibrary.get(definition.geometryId)

    const material: MeshStandardMaterial =
      this.materialLibrary.getStandard(materialId)

    const mesh = new Mesh(geometry, material)

    const groundOffset = 0.1

    const y =

      groundOffset +

      (tier - 1) * definition.height +

      definition.height / 2

    mesh.name = id

    mesh.position.set(x, y, z)

    mesh.castShadow = true

    mesh.receiveShadow = true

    this.containerRoot!.add(mesh)

    this.objectRegistry.register({

      id,

      name: id,

      category: 'CONTAINER',

      type: definition.type,

      entityId: id,

      geometryId: definition.geometryId,

      materialId,

      selectable: true,

      visible: true,

      object: mesh,

      metadata: {

        containerId: id,

        containerType: definition.type,

        block: block.id,

        bay,

        row,

        tier,

        length: definition.length,

        width: definition.width,

        height: definition.height,

        teu: definition.teu,

        status: 'FULL',

        operationalStatus: 'IN_YARD',

        demonstration: true

      }

    })

    this.registeredIds.push(id)

    this.statistics.containers++

    this.statistics.totalTEU += definition.teu

    this.statistics.registeredObjects++

    switch (definition.type) {

      case '20FT':

        this.statistics.containers20ft++

        break

      case '40FT':

        this.statistics.containers40ft++

        break

      case '40FT_HC':

        this.statistics.containers40ftHC++

        break

    }

  }


  // =====================================================
  // PUBLIC API
  // =====================================================

  public getStatistics(): DemonstrationSceneStatistics {

    return { ...this.statistics }

  }


  public getRegisteredIds(): string[] {

    return [...this.registeredIds]

  }


  public getYardRoot(): Group | null {

    return this.yardRoot

  }


  public getContainerRoot(): Group | null {

    return this.containerRoot

  }


  public isInitialized(): boolean {

    return this.initialized

  }


  public setVisible(visible: boolean): void {

    if (this.yardRoot) {

      this.yardRoot.visible = visible

    }

    if (this.containerRoot) {

      this.containerRoot.visible = visible

    }

  }


  // =====================================================
  // RESOURCE DISPOSAL
  // =====================================================

  public dispose(): void {

    if (this.objectRegistry.isInitialized()) {

      for (const id of this.registeredIds) {

        this.objectRegistry.unregister(id)

      }

    }

    this.yardRoot?.removeFromParent()

    this.containerRoot?.removeFromParent()

    this.yardRoot?.clear()

    this.containerRoot?.clear()

    this.yardRoot = null

    this.containerRoot = null

    this.registeredIds = []

    this.containerSequence = 0

    this.statistics.yardBlocks = 0

    this.statistics.containers = 0

    this.statistics.containers20ft = 0

    this.statistics.containers40ft = 0

    this.statistics.containers40ftHC = 0

    this.statistics.stacks = 0

    this.statistics.totalTEU = 0

    this.statistics.registeredObjects = 0

    this.initialized = false

  }

}
