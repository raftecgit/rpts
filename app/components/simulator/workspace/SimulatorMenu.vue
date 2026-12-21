<script setup lang="ts">
import { useRenderingContext } from '../../../composables/useRenderingContext'
const rendering = useRenderingContext()
const props = defineProps<{ explorer: boolean; properties: boolean; diagnostics: boolean }>()
const emit = defineEmits<{ toggle: [panel: 'explorer' | 'properties' | 'diagnostics']; resetLayout: [] }>()
const { ready, gridVisible, axesVisible } = rendering
</script>

<template>
<nav class="workspace-menu" aria-label="Application menu">
  <span title="Not implemented">File</span>
  <details><summary>Edit</summary><div class="dropdown"><button :disabled="!ready" @click="rendering.clearSelection()">Clear selection</button></div></details>
  <details><summary>View</summary><div class="dropdown">
    <button @click="emit('toggle', 'explorer')">{{ props.explorer ? 'Hide' : 'Show' }} Scene Explorer</button>
    <button @click="emit('toggle', 'properties')">{{ props.properties ? 'Hide' : 'Show' }} Object Properties</button>
    <button @click="emit('toggle', 'diagnostics')">{{ props.diagnostics ? 'Hide' : 'Show' }} Diagnostics</button>
    <button @click="emit('resetLayout')">Reset Layout</button>
    <button :disabled="!ready" @click="rendering.toggleGrid()">{{ gridVisible ? 'Hide' : 'Show' }} Grid (G)</button>
    <button :disabled="!ready" @click="rendering.toggleAxes()">{{ axesVisible ? 'Hide' : 'Show' }} Axes (A)</button>
  </div></details>
  <span title="Simulation engine pending">Simulation</span>
  <details><summary>Tools</summary><div class="dropdown"><button :disabled="!ready" @click="rendering.setCameraPreset('ISOMETRIC')">Isometric view (I)</button></div></details>
  <details><summary>Help</summary><div class="dropdown help">G: Grid · A: Axes · I: Isometric · T: Top</div></details>
</nav>
</template>

<style scoped>
.workspace-menu {
  display: flex;
  align-items: center;
  gap: 24px;
  min-height: 30px;
  padding: 0 18px;
  border-bottom: 1px solid #1e293b;
  background: #111827;
  color: #94a3b8;
  font-size: 12px;
}


.workspace-menu { position: relative; z-index: 30; flex-shrink: 0; }
.workspace-menu > span { opacity: .5; }
details { position: relative; } summary { cursor: pointer; }
.dropdown { position: absolute; top: 100%; left: 0; min-width: 210px; padding: 6px; background: #1e293b; border: 1px solid #475569; box-shadow: 0 8px 16px #0006; }
.dropdown button { display: block; width: 100%; padding: 8px; text-align: left; cursor: pointer; }
.dropdown button:hover:not(:disabled) { background: #334155; }
.dropdown button:disabled { opacity: .4; cursor: default; }
.help { line-height: 1.8; }
</style>
