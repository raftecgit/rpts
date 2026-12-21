import {
  Scene,
  Group,
  Color,
  Fog,
  Mesh,
  Light
} from 'three'

import type {
  Object3D,
  ColorRepresentation
} from 'three'

import type {
  SceneGroupName,
  SceneConfiguration,
  SceneFogConfiguration,
  SceneStatistics,
  SceneGroupStatistics
} from '../types/SceneTypes'

import {
  DEFAULT_SCENE_CONFIGURATION
} from '../../config/rendering/default-scene'


const SCENE_GROUP_NAMES:
  readonly SceneGroupName[] = Object.freeze([

    'environment',
    'infrastructure',
    'equipment',
    'containers',
    'vehicles',
    'vessels',
    'lighting',
    'helpers',
    'debug',
    'selection'

  ])


export class SceneManager {

  private scene: Scene | null = null

  private groups =
    new Map<SceneGroupName, Group>()

  private configuration: SceneConfiguration


  constructor(
    configuration: Partial<
      Omit<SceneConfiguration, 'fog'>
    > & {
      fog?: Partial<SceneFogConfiguration>
    } = {}
  ) {

    this.configuration = {

      ...DEFAULT_SCENE_CONFIGURATION,

      ...configuration,

      fog: {

        ...DEFAULT_SCENE_CONFIGURATION.fog,

        ...configuration.fog

      }

    }

  }


  public initialize(): void {

    if (this.scene) {

      throw new Error(
        'SceneManager is already initialized.'
      )

    }

    try {

      this.scene = new Scene()

      this.scene.name =
        this.configuration.name

      this.scene.background = new Color(
        this.configuration.backgroundColor
      )

      this.createGroups()

      this.configureFog()

    } catch (error) {

      this.dispose()

      throw error

    }

  }


  private createGroups(): void {

    const scene = this.getScene()

    for (const name of SCENE_GROUP_NAMES) {

      const group = new Group()

      group.name = name

      group.userData.groupName = name

      this.groups.set(name, group)

      scene.add(group)

    }

  }


  private configureFog(): void {

    const scene = this.getScene()

    const configuration =
      this.configuration.fog

    if (!configuration.enabled) {

      scene.fog = null

      return

    }

    if (
      !Number.isFinite(configuration.near) ||
      !Number.isFinite(configuration.far) ||
      configuration.near < 0 ||
      configuration.far <= configuration.near
    ) {

      throw new Error(
        'Invalid scene fog configuration.'
      )

    }

    scene.fog = new Fog(

      configuration.color,

      configuration.near,

      configuration.far

    )

  }


  public getScene(): Scene {

    if (!this.scene) {

      throw new Error(
        'SceneManager is not initialized.'
      )

    }

    return this.scene

  }


  public getGroup(
    name: SceneGroupName
  ): Group {

    this.getScene()

    const group = this.groups.get(name)

    if (!group) {

      throw new Error(
        `Scene group "${name}" was not found.`
      )

    }

    return group

  }


  public getGroupNames():
    SceneGroupName[] {

    return [...this.groups.keys()]

  }


  public addObject(

    groupName: SceneGroupName,

    object: Object3D

  ): void {

    const group = this.getGroup(groupName)

    let current: Object3D | null = group

    while (current) {

      if (current === object) {

        throw new Error(
          'Cannot create a circular scene hierarchy.'
        )

      }

      current = current.parent

    }

    if (
      object === this.scene ||
      [...this.groups.values()].some(
        item => item === object
      )
    ) {

      throw new Error(
        'Cannot move a managed scene group.'
      )

    }

    group.add(object)

  }


  public removeObject(

    groupName: SceneGroupName,

    object: Object3D

  ): void {

    this.getGroup(groupName).remove(object)

  }


  public clearGroup(
    groupName: SceneGroupName
  ): void {

    this.getGroup(groupName).clear()

  }


  public clearAllGroups(): void {

    for (const group of this.groups.values()) {

      group.clear()

    }

  }


  public setGroupVisibility(

    groupName: SceneGroupName,

    visible: boolean

  ): void {

    this.getGroup(groupName).visible =
      visible

  }


  public isGroupVisible(
    groupName: SceneGroupName
  ): boolean {

    return this.getGroup(groupName).visible

  }


  public setBackgroundColor(
    color: ColorRepresentation
  ): void {

    this.getScene().background =
      new Color(color)

    this.configuration.backgroundColor =
      color

  }


  public setFogEnabled(
    enabled: boolean
  ): void {

    this.getScene()

    const previous =
      this.configuration.fog.enabled

    this.configuration.fog.enabled =
      enabled

    try {

      this.configureFog()

    } catch (error) {

      this.configuration.fog.enabled =
        previous

      throw error

    }

  }


  public getGroupStatistics(
    groupName: SceneGroupName
  ): SceneGroupStatistics {

    const group = this.getGroup(groupName)

    let totalObjects = 0

    group.traverse(object => {

      if (object !== group) {

        totalObjects++

      }

    })

    return {

      name: groupName,

      visible: group.visible,

      directChildren: group.children.length,

      totalObjects

    }

  }


  public getStatistics(): SceneStatistics {

    const scene = this.getScene()

    let totalObjects = 0

    let meshes = 0

    let lights = 0

    let visibleMeshes = 0


    scene.traverse(object => {

      if (object !== scene) {

        totalObjects++

      }

      if (object instanceof Mesh) {

        meshes++

      }

      if (object instanceof Light) {

        lights++

      }

    })


    scene.traverseVisible(object => {

      if (object instanceof Mesh) {

        visibleMeshes++

      }

    })


    return {

      name: scene.name,

      groups: this.groups.size,

      totalObjects,

      meshes,

      lights,

      visibleMeshes,

      groupStatistics:

        this.getGroupNames().map(name =>

          this.getGroupStatistics(name)

        )

    }

  }


  public isInitialized(): boolean {

    return this.scene !== null

  }


  public dispose(): void {

    this.clearAllGroups()

    this.groups.clear()

    if (this.scene) {

      this.scene.clear()

      this.scene.background = null

      this.scene.fog = null

    }

    this.scene = null

  }

}
