// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia } from 'pinia'
import { defineComponent, h, nextTick } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import type { Camera, Scene, Vector2 } from 'three'

import {
  provideRenderingContext
} from '../../../app/composables/useRenderingContext'
import type {
  RenderingContext
} from '../../../app/composables/useRendering'
import { useRenderingStore } from '../../../app/stores/rendering'
import SimulatorToolbar from '../../../app/components/simulator/toolbar/SimulatorToolbar.vue'
import SceneExplorer from '../../../app/components/simulator/explorer/SceneExplorer.vue'
import ObjectProperties from '../../../app/components/simulator/properties/ObjectProperties.vue'
import SimulatorConsole from '../../../app/components/simulator/console/SimulatorConsole.vue'
import SimulatorViewport from '../../../app/components/simulator/viewport/SimulatorViewport.vue'
import SimulatorWorkspace from '../../../app/components/simulator/workspace/SimulatorWorkspace.vue'
import SimulatorBottomPanel from '../../../app/components/simulator/workspace/SimulatorBottomPanel.vue'
import PerformancePanel from '../../../app/components/simulator/performance/PerformancePanel.vue'

// Only the GPU boundary is replaced. Three.js scenes, cameras, geometries,
// materials, controls, registry, interaction and RPTS modules remain real.
const gpu = vi.hoisted(() => ({ fail: false }))

vi.mock('three', async importOriginal => {
  const three = await importOriginal<typeof import('three')>()

  class HeadlessRenderer {
    domElement = document.createElement('canvas')
    shadowMap = { enabled: false, type: 0 }
    info = {
      render: { frame: 0, calls: 0, triangles: 0, points: 0, lines: 0 },
      memory: { geometries: 0, textures: 0 },
      programs: []
    }
    private width = 0
    private height = 0
    private pixelRatio = 1

    constructor() {
      if (gpu.fail) throw new Error('Test WebGL initialization failure')
    }

    setPixelRatio(value: number) { this.pixelRatio = value }
    getPixelRatio() { return this.pixelRatio }
    setSize(width: number, height: number) {
      this.width = width
      this.height = height
      this.domElement.width = width
      this.domElement.height = height
    }
    getSize(target: Vector2) { return target.set(this.width, this.height) }
    setClearColor() {}
    setAnimationLoop() {}
    dispose() {}
    forceContextLoss() {}
    render(scene: Scene, camera: Camera) {
      scene.updateMatrixWorld(true)
      camera.updateMatrixWorld(true)
      this.info.render.frame++
    }
  }

  return { ...three, WebGLRenderer: HeadlessRenderer }
})

describe('RPTS rendering integration', () => {
  let rendering: RenderingContext
  let pinia: ReturnType<typeof createPinia>
  let wrapper: VueWrapper | undefined
  let container: HTMLDivElement

  function mountHost(withViewport = false) {
    const Host = defineComponent({
      setup() {
        rendering = provideRenderingContext()

        return () => h('main', [
          h(SimulatorToolbar),
          h(SceneExplorer),
          h(ObjectProperties),
          h(SimulatorConsole),
          ...(withViewport ? [h(SimulatorViewport)] : [])
        ])
      }
    })

    wrapper = mount(Host, {
      attachTo: document.body,
      global: { plugins: [pinia] }
    })

    return wrapper
  }

  async function initialize() {
    const controller = rendering.initialize(container, {
      autoStart: false,
      autoResize: false,
      demonstrationSceneEnabled: true
    })
    await nextTick()
    return controller
  }

  function button(label: string) {
    const result = wrapper!.getComponent(SimulatorToolbar)
      .findAll('button').find(item => item.text() === label)

    if (!result) throw new Error(`Toolbar button not found: ${label}`)
    return result
  }

  function containers() {
    return rendering.getObjects().filter(item => item.category === 'CONTAINER')
  }

  beforeEach(() => {
    gpu.fail = false
    pinia = createPinia()
    container = document.createElement('div')
    Object.defineProperties(container, {
      clientWidth: { value: 800 },
      clientHeight: { value: 600 }
    })
    document.body.appendChild(container)
  })

  afterEach(() => {
    wrapper?.unmount()
    wrapper = undefined
    container.remove()
    gpu.fail = false
    localStorage.removeItem('rpts.workspace.layout.v1')
    vi.unstubAllGlobals()
  })

  it('initializes the controller, demonstration scene, Pinia and UI together', async () => {
    mountHost()
    expect(button('Grid').attributes('disabled')).toBeDefined()

    const controller = await initialize()

    expect(rendering.ready.value).toBe(true)
    expect(useRenderingStore(pinia).lifecycleState).toBe('READY')
    expect(container.querySelectorAll('canvas')).toHaveLength(1)
    expect(rendering.viewport.value).toMatchObject({ width: 800, height: 600 })
    expect(containers()).toHaveLength(40)
    expect(rendering.getObjects().filter(item => item.category === 'YARD')).toHaveLength(4)
    expect(controller.getStatistics().performance.scene.registeredObjects).toBe(44)
    expect(wrapper!.getComponent(SceneExplorer).get('.header-count').text()).toBe('44')
    expect(button('Grid').attributes('disabled')).toBeUndefined()
    expect(rendering.events.value.some(event => event.type === 'INITIALIZED')).toBe(true)
  })

  it('synchronizes toolbar lifecycle commands and the controller state', async () => {
    mountHost()
    const controller = await initialize()

    await button('Start Render').trigger('click')
    expect(controller.isRunning()).toBe(true)
    expect(rendering.lifecycleState.value).toBe('RUNNING')

    await button('Pause Render').trigger('click')
    expect(rendering.lifecycleState.value).toBe('PAUSED')
    expect(controller.isRunning()).toBe(false)

    await button('Start Render').trigger('click')
    expect(rendering.lifecycleState.value).toBe('RUNNING')

    await button('Stop Render').trigger('click')
    expect(controller.getLifecycleState()).toBe('STOPPED')
    expect(rendering.running.value).toBe(false)
    expect(rendering.events.value.map(event => event.type)).toEqual(
      expect.arrayContaining(['STARTED', 'PAUSED', 'RESUMED', 'STOPPED'])
    )
  })

  it('connects camera toolbar controls to camera state and the store', async () => {
    mountHost()
    const controller = await initialize()

    await button('Orthographic').trigger('click')
    expect(controller.getCameraManager().getState().mode).toBe('ORTHOGRAPHIC')
    expect(rendering.camera.value?.mode).toBe('ORTHOGRAPHIC')
    expect(button('Orthographic').classes()).toContain('active')

    await button('Top').trigger('click')
    expect(rendering.camera.value?.preset).toBe('TOP')

    await button('Reset View').trigger('click')
    expect(rendering.camera.value?.preset).toBe('ISOMETRIC')

    await button('Perspective').trigger('click')
    expect(rendering.camera.value?.mode).toBe('PERSPECTIVE')
  })

  it('synchronizes environment, lighting and shadows from toolbar commands', async () => {
    mountHost()
    const controller = await initialize()

    for (const [label, state] of [
      ['Grid', rendering.gridVisible],
      ['Axes', rendering.axesVisible],
      ['Ground', rendering.groundVisible]
    ] as const) {
      const previous = state.value
      await button(label).trigger('click')
      expect(state.value).toBe(!previous)
      await button(label).trigger('click')
      expect(state.value).toBe(previous)
    }

    await button('DAY').trigger('click')
    expect(rendering.lighting.value?.profile).toBe('NIGHT')
    expect(controller.getLightingManager().getState().profile).toBe('NIGHT')

    await button('NIGHT').trigger('click')
    expect(rendering.lighting.value?.profile).toBe('DAY')

    await button('Shadows Off').trigger('click')
    expect(rendering.lighting.value?.shadowsEnabled).toBe(false)
    expect(controller.getRendererManager().getConfiguration().shadowsEnabled).toBe(false)
    await button('Shadows On').trigger('click')
    expect(rendering.lighting.value?.shadowsEnabled).toBe(true)
  })

  it('updates renderer and camera dimensions after a valid resize', async () => {
    mountHost()
    const controller = await initialize()

    rendering.resize(1200, 800)
    expect(rendering.viewport.value).toMatchObject({ width: 1200, height: 800 })
    expect(controller.getCameraManager().getState().aspect).toBeCloseTo(1.5)

    rendering.resize(0, -10)
    expect(rendering.viewport.value).toMatchObject({ width: 1200, height: 800 })
  })

  it('connects Scene Explorer search and selection to Object Properties', async () => {
    mountHost()
    await initialize()
    const target = containers()[0]!
    const explorer = wrapper!.getComponent(SceneExplorer)
    const properties = wrapper!.getComponent(ObjectProperties)

    expect(properties.text()).toContain('No Object Selected')
    await explorer.get('input[aria-label="Search scene objects"]').setValue(target.id)
    const row = explorer.findAll('.container-row').find(
      item => item.get('.object-select').attributes('title') === target.name
    )!
    expect(row.exists()).toBe(true)

    await row.get('.object-select').trigger('click')
    expect(rendering.selectedIds.value).toEqual([target.id])
    expect(properties.get('.object-summary strong').text()).toBe(target.name)
    expect(properties.text()).toContain(String(target.metadata.block))
    expect(row.classes()).toContain('selected')

    await properties.get('button[aria-label="Clear selection"]').trigger('click')
    expect(rendering.selectedIds.value).toEqual([])
    expect(properties.text()).toContain('No Object Selected')
  })

  it('updates registry visibility and explorer styling through the UI', async () => {
    mountHost()
    const controller = await initialize()
    const target = containers()[0]!
    const explorer = wrapper!.getComponent(SceneExplorer)

    await explorer.get('input').setValue(target.id)
    const row = explorer.findAll('.container-row').find(
      item => item.get('.object-select').attributes('title') === target.name
    )!
    const revision = rendering.objectRevision.value

    await row.get('button[aria-label="Hide object"]').trigger('click')
    expect(controller.getObjectRegistry().isVisible(target.id)).toBe(false)
    expect(rendering.objectRevision.value).toBe(revision + 1)
    expect(row.classes()).toContain('hidden')

    await row.get('button[aria-label="Show object"]').trigger('click')
    expect(controller.getObjectRegistry().isVisible(target.id)).toBe(true)
    expect(row.classes()).not.toContain('hidden')
  })

  it('synchronizes multi-selection with Pinia and properties', async () => {
    mountHost()
    await initialize()
    const [first, second] = containers()
    rendering.selectObject(first!.id)
    rendering.selectObject(second!.id, 'ADD')
    await nextTick()
    expect(useRenderingStore(pinia).selectedCount).toBe(2)
    expect(wrapper!.getComponent(ObjectProperties).text()).toContain('2 objects selected.')

    rendering.selectObject(first!.id, 'TOGGLE')
    expect(rendering.selectedIds.value).toEqual([second!.id])
    expect(rendering.selectObject('MISSING-OBJECT')).toBe(false)
  })

  it('filters controller events in the console and clears the real store', async () => {
    mountHost()
    await initialize()
    const consolePanel = wrapper!.getComponent(SimulatorConsole)
    expect(consolePanel.text()).toContain('Rendering framework initialized.')

    await consolePanel.get('input[aria-label="Filter console events"]').setValue('INITIALIZED')
    expect(consolePanel.findAll('.console-row')).toHaveLength(1)

    await consolePanel.get('select[aria-label="Event severity"]').setValue('ERROR')
    expect(consolePanel.text()).toContain('No console events.')

    await consolePanel.get('button[title="Clear console"]').trigger('click')
    expect(useRenderingStore(pinia).events).toEqual([])
  })

  it('removes rendering resources on unmount and supports repeated disposal', async () => {
    mountHost()
    const controller = await initialize()
    rendering.start()

    wrapper!.unmount()
    wrapper = undefined

    expect(container.querySelector('canvas')).toBeNull()
    expect(controller.getLifecycleState()).toBe('DISPOSED')
    expect(controller.getObjectRegistry().isInitialized()).toBe(false)
    expect(controller.getRendererManager().isInitialized()).toBe(false)
    expect(rendering.ready.value).toBe(false)
    expect(() => rendering.dispose()).not.toThrow()
  })

  it('reports a failed GPU initialization and allows retry', async () => {
    mountHost()
    gpu.fail = true

    expect(() => rendering.initialize(container, {
      autoStart: false, autoResize: false
    })).toThrow('Test WebGL initialization failure')

    expect(rendering.hasError.value).toBe(true)
    expect(rendering.ready.value).toBe(false)
    expect(rendering.error.value?.message).toBe('Test WebGL initialization failure')
    expect(container.querySelector('canvas')).toBeNull()

    gpu.fail = false
    await initialize()
    expect(rendering.hasError.value).toBe(false)
    expect(rendering.ready.value).toBe(true)
  })

  it('initializes the real viewport on mount and disposes it on unmount', async () => {
    mountHost(true)
    await nextTick()

    const controller = rendering.getController()
    expect(rendering.ready.value).toBe(true)
    expect(rendering.running.value).toBe(true)
    expect(wrapper!.getComponent(SimulatorViewport).findAll('canvas')).toHaveLength(1)

    wrapper!.unmount()
    wrapper = undefined

    expect(controller.getLifecycleState()).toBe('DISPOSED')
    expect(rendering.ready.value).toBe(false)
  })

  it('recovers from the viewport error screen via its Retry button', async () => {
    gpu.fail = true
    mountHost(true)
    await nextTick()
    const viewport = wrapper!.getComponent(SimulatorViewport)
    expect(viewport.text()).toContain('Rendering Engine Error')
    expect(viewport.text()).toContain('Test WebGL initialization failure')

    gpu.fail = false
    await viewport.get('.retry-button').trigger('click')
    expect(rendering.ready.value).toBe(true)
    expect(viewport.find('.retry-button').exists()).toBe(false)
    expect(viewport.findAll('canvas')).toHaveLength(1)
  })

  function mountWorkspace() {
    // Nuxt normally provides this auto-import. The plain Vitest harness
    // supplies only the version used by Header and StatusBar.
    vi.stubGlobal('useRuntimeConfig', () => ({
      public: { appVersion: '0.1.0' }
    }))
    wrapper = mount(SimulatorWorkspace, {
      attachTo: document.body,
      global: { plugins: [pinia] }
    })
    return wrapper
  }

  function workspaceButton(label: string) {
    const result = wrapper!.findAll('button').find(item => item.text() === label)
    if (!result) throw new Error(`Workspace button not found: ${label}`)
    return result
  }

  it('restores, resizes, persists and resets workspace panels', async () => {
    const key = 'rpts.workspace.layout.v1'
    localStorage.setItem(key, JSON.stringify({
      explorer: 280, properties: 350, diagnostics: 320
    }))
    const workspace = mountWorkspace()
    await nextTick()

    const splitter = workspace.get('[aria-label="Resize explorer"]')
    expect(splitter.attributes('aria-valuenow')).toBe('280')
    await splitter.trigger('keydown', { key: 'ArrowRight' })
    expect(splitter.attributes('aria-valuenow')).toBe('296')
    expect(JSON.parse(localStorage.getItem(key)!).explorer).toBe(296)

    await workspaceButton('Hide Scene Explorer').trigger('click')
    expect(workspace.get('.workspace-explorer').isVisible()).toBe(false)
    await workspaceButton('Show Scene Explorer').trigger('click')
    expect(workspace.get('.workspace-explorer').isVisible()).toBe(true)

    await workspaceButton('Reset Layout').trigger('click')
    expect(splitter.attributes('aria-valuenow')).toBe('260')
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual({
      explorer: 260, properties: 300, diagnostics: 280
    })
  })

  it('applies workspace shortcuts but ignores typing inside the search field', async () => {
    const workspace = mountWorkspace()
    await nextTick()
    const store = useRenderingStore(pinia)
    const gridWasVisible = store.gridVisible

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'g' }))
    await nextTick()
    expect(store.gridVisible).toBe(!gridWasVisible)

    await workspace.get('input[aria-label="Search scene objects"]')
      .trigger('keydown', { key: 'g' })
    expect(store.gridVisible).toBe(!gridWasVisible)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 't' }))
    await nextTick()
    expect(store.camera?.preset).toBe('TOP')
  })

  it('switches diagnostics tabs and exposes the real performance metrics', async () => {
    const workspace = mountWorkspace()
    await nextTick()
    const bottom = workspace.getComponent(SimulatorBottomPanel)

    await workspaceButton('Events').trigger('click')
    expect(bottom.get('.events-table').text()).toContain('INITIALIZED')

    await workspaceButton('Performance').trigger('click')
    const panel = bottom.getComponent(PerformancePanel)
    expect(panel.text()).toContain('CURRENT FPS')
    expect(panel.text()).toContain('44')
    expect(panel.findAll('.performance-chart')).toHaveLength(4)

    await bottom.get('button[title="Minimize or restore panel"]').trigger('click')
    expect(bottom.classes()).toContain('minimized')
    expect(bottom.findComponent(PerformancePanel).exists()).toBe(false)

    await workspaceButton('Console').trigger('click')
    expect(bottom.classes()).toContain('normal')
    expect(bottom.findComponent(SimulatorConsole).exists()).toBe(true)
  })

})
