<script setup lang="ts">
import { reactive, ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import SimulatorHeader from './SimulatorHeader.vue'
import SimulatorMenu from './SimulatorMenu.vue'
import SimulatorToolbar from '../toolbar/SimulatorToolbar.vue'
import SimulatorStatusBar from '../statusbar/SimulatorStatusBar.vue'
import SimulatorViewport from '../viewport/SimulatorViewport.vue'
import SceneExplorer from '../explorer/SceneExplorer.vue'
import ObjectProperties from '../properties/ObjectProperties.vue'
import SimulatorBottomPanel from './SimulatorBottomPanel.vue'
import { provideRenderingContext } from '../../../composables/useRenderingContext'
const rendering = provideRenderingContext()
const panels = reactive({ explorer: true, properties: true, diagnostics: true })

const defaults = { explorer: 260, properties: 300, diagnostics: 280 }
const sizes = reactive({ ...defaults })
const content = ref<HTMLElement | null>(null)
const availableWidth = ref(1200)
const storageKey = 'rpts.workspace.layout.v1'
type Panel = keyof typeof sizes
const limits = { explorer: [160, 600], properties: [180, 650], diagnostics: [140, 700] } as const
function clamp(panel: Panel, value: number) {
  const [min, max] = limits[panel]
  return Math.min(max, Math.max(min, value))
}
const sideWidths = computed(() => {
  const left = panels.explorer ? sizes.explorer : 0
  const right = panels.properties ? sizes.properties : 0
  const budget = Math.max(0, availableWidth.value - 180 - (panels.explorer ? 6 : 0) - (panels.properties ? 6 : 0))
  const factor = left + right > 0 ? Math.min(1, budget / (left + right)) : 1
  return { explorer: Math.floor(left * factor), properties: Math.floor(right * factor) }
})
const columns = computed(() => `${sideWidths.value.explorer}px ${panels.explorer ? 6 : 0}px minmax(0, 1fr) ${panels.properties ? 6 : 0}px ${sideWidths.value.properties}px`)
function resetLayout() { Object.assign(sizes, defaults) }
let observer: ResizeObserver | undefined
let drag: { panel: Panel; pointer: number; start: number; size: number; element: HTMLElement } | null = null
const activeDrag = ref<Panel | null>(null)
function beginDrag(panel: Panel, event: PointerEvent) {
  if (event.button !== 0 || drag) return
  const element = event.currentTarget as HTMLElement
  element.setPointerCapture(event.pointerId)
  drag = { panel, pointer: event.pointerId, start: panel === 'diagnostics' ? event.clientY : event.clientX, size: panel === 'diagnostics' ? sizes.diagnostics : sideWidths.value[panel], element }
  activeDrag.value = panel
  event.preventDefault()
}
function moveDrag(event: PointerEvent) {
  if (!drag || event.pointerId !== drag.pointer) return
  const coordinate = drag.panel === 'diagnostics' ? event.clientY : event.clientX
  const delta = (coordinate - drag.start) * (drag.panel === 'explorer' ? 1 : -1)
  sizes[drag.panel] = clamp(drag.panel, drag.size + delta)
}
function endDrag(event?: PointerEvent) {
  if (!drag || (event && event.pointerId !== drag.pointer)) return
  const previous = drag
  drag = null
  activeDrag.value = null
  if (previous.element.hasPointerCapture(previous.pointer)) previous.element.releasePointerCapture(previous.pointer)
}
function resizeKey(panel: Panel, event: KeyboardEvent) {
  const negative = panel === 'diagnostics' ? 'ArrowDown' : panel === 'explorer' ? 'ArrowLeft' : 'ArrowRight'
  const positive = panel === 'diagnostics' ? 'ArrowUp' : panel === 'explorer' ? 'ArrowRight' : 'ArrowLeft'
  if (event.key !== negative && event.key !== positive) return
  event.preventDefault()
  sizes[panel] = clamp(panel, sizes[panel] + (event.key === positive ? 16 : -16))
}
onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    for (const panel of Object.keys(defaults) as Panel[]) {
      if (typeof saved?.[panel] === 'number' && Number.isFinite(saved[panel])) sizes[panel] = clamp(panel, saved[panel])
    }
  } catch { /* Storage unavailable or invalid. */ }
  if (content.value) {
    availableWidth.value = content.value.clientWidth
    observer = new ResizeObserver(entries => { if (entries[0]) availableWidth.value = entries[0].contentRect.width })
    observer.observe(content.value)
  }
})
watch(sizes, () => { try { localStorage.setItem(storageKey, JSON.stringify(sizes)) } catch { /* Optional persistence. */ } })
onBeforeUnmount(() => { endDrag(); observer?.disconnect() })

function togglePanel(panel: keyof typeof panels) { panels[panel] = !panels[panel] }
function handleKey(event: KeyboardEvent) {
  if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || !rendering.ready.value) return
  if (event.target instanceof Element && event.target.closest('input, textarea, select, button, summary, [contenteditable]')) return
  switch (event.key.toLowerCase()) {
    case 'g': rendering.toggleGrid(); break
    case 'a': rendering.toggleAxes(); break
    case 'i': rendering.setCameraPreset('ISOMETRIC'); break
    case 't': rendering.setCameraPreset('TOP'); break
    default: return
  }
  event.preventDefault()
}
onMounted(() => window.addEventListener('keydown', handleKey))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKey))
</script>

<template>
<main class="workspace">
  <SimulatorHeader />
  <SimulatorMenu v-bind="panels" @toggle="togglePanel" @reset-layout="resetLayout" />
  <SimulatorToolbar />
  <div ref="content" class="workspace-content" :style="{ gridTemplateColumns: columns }">
    <div v-show="panels.explorer" class="workspace-explorer"><SceneExplorer /></div>
    <div v-show="panels.explorer" class="splitter splitter-vertical" :class="{ dragging: activeDrag === 'explorer' }" role="separator" tabindex="0" aria-label="Resize explorer" aria-orientation="vertical" :aria-valuemin="limits.explorer[0]" :aria-valuemax="limits.explorer[1]" :aria-valuenow="sizes.explorer" @pointerdown="beginDrag('explorer', $event)" @pointermove="moveDrag" @pointerup="endDrag" @pointercancel="endDrag" @lostpointercapture="endDrag" @keydown="resizeKey('explorer', $event)" @dblclick="sizes.explorer = defaults.explorer" />
    <div class="workspace-viewport"><SimulatorViewport /></div>
    <div v-show="panels.properties" class="splitter splitter-vertical" :class="{ dragging: activeDrag === 'properties' }" role="separator" tabindex="0" aria-label="Resize properties" aria-orientation="vertical" :aria-valuemin="limits.properties[0]" :aria-valuemax="limits.properties[1]" :aria-valuenow="sizes.properties" @pointerdown="beginDrag('properties', $event)" @pointermove="moveDrag" @pointerup="endDrag" @pointercancel="endDrag" @lostpointercapture="endDrag" @keydown="resizeKey('properties', $event)" @dblclick="sizes.properties = defaults.properties" />
    <div v-show="panels.properties" class="workspace-properties"><ObjectProperties /></div>
  </div>
  <div v-show="panels.diagnostics" class="splitter splitter-horizontal" :class="{ dragging: activeDrag === 'diagnostics' }" role="separator" tabindex="0" aria-label="Resize diagnostics" aria-orientation="horizontal" :aria-valuemin="limits.diagnostics[0]" :aria-valuemax="limits.diagnostics[1]" :aria-valuenow="sizes.diagnostics" @pointerdown="beginDrag('diagnostics', $event)" @pointermove="moveDrag" @pointerup="endDrag" @pointercancel="endDrag" @lostpointercapture="endDrag" @keydown="resizeKey('diagnostics', $event)" @dblclick="sizes.diagnostics = defaults.diagnostics" />
  <SimulatorBottomPanel v-show="panels.diagnostics" :style="{ '--diagnostics-height': `${sizes.diagnostics}px` }" />
  <SimulatorStatusBar />
</main>
</template>

<style scoped>
.workspace {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  background: #020617;
  color: #e2e8f0;
  font-family: Arial, Helvetica, sans-serif;
}

.workspace-content {
  position: relative;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr) 300px;
  flex: 1;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.workspace-explorer {
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border-right: 1px solid #334155;
}

.workspace-viewport {
  position: relative;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.workspace-properties {
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border-left: 1px solid #334155;
}


.workspace-explorer { grid-column: 1; grid-row: 1; }
.workspace-viewport { grid-column: 3; grid-row: 1; }
.workspace-properties { grid-column: 5; grid-row: 1; }
.splitter { background: #334155; touch-action: none; user-select: none; outline-offset: -2px; }
.splitter:hover, .splitter.dragging, .splitter:focus-visible { background: #22d3ee; }
.splitter-vertical { cursor: col-resize; grid-row: 1; }
.splitter-vertical:nth-child(2) { grid-column: 2; }
.splitter-vertical:nth-child(4) { grid-column: 4; }
.splitter-horizontal { cursor: row-resize; height: 6px; flex: 0 0 6px; }
.workspace :deep(.bottom-panel.normal) { height: var(--diagnostics-height, 280px); max-height: 60vh; }
</style>
