<script setup lang="ts">
import {
  Grid3X3,
  Sun,
  Moon,
  Layers,
  Play,
  Pause,
  Square,
  Move3D,
  Camera,
  RotateCcw,
  Shield
} from 'lucide-vue-next'
import { useRenderingContext } from '../../../composables/useRenderingContext'
const rendering = useRenderingContext()
const { ready, running, lifecycleState, camera, lighting, gridVisible, axesVisible, groundVisible } = rendering
function toggleRendering(): void {

  if (running.value) {

    rendering.pause()

  } else if (lifecycleState.value === 'PAUSED') {

    rendering.resume()

  } else {

    rendering.start()

  }

}

function toggleLighting(): void {

  const profile = lighting.value?.profile

  rendering.setLightingProfile(
    profile === 'NIGHT' ? 'DAY' : 'NIGHT'
  )

}
</script>

<template>
<div class="workspace-toolbar">

      <div class="toolbar-group">

        <button
          class="toolbar-button"
          :disabled="!ready"
          :class="{ active: camera?.mode === 'PERSPECTIVE' }"
          @click="rendering.setCameraMode('PERSPECTIVE')"
        >

          <Camera :size="16" />

          Perspective

        </button>

        <button
          class="toolbar-button"
          :disabled="!ready"
          :class="{ active: camera?.mode === 'ORTHOGRAPHIC' }"
          @click="rendering.setCameraMode('ORTHOGRAPHIC')"
        >

          <Layers :size="16" />

          Orthographic

        </button>

      </div>

      <div class="toolbar-separator" />

      <div class="toolbar-group">

        <button
          class="toolbar-button"
          :disabled="!ready"
          @click="rendering.setCameraPreset('ISOMETRIC')"
        >

          Isometric

        </button>

        <button
          class="toolbar-button"
          :disabled="!ready"
          @click="rendering.setCameraPreset('TOP')"
        >

          Top

        </button>

        <button
          class="toolbar-button"
          :disabled="!ready"
          @click="rendering.setCameraPreset('FRONT')"
        >

          Front

        </button>

        <button
          class="toolbar-button"
          :disabled="!ready"
          @click="rendering.setCameraPreset('RIGHT')"
        >

          Right

        </button>

      </div>

      <div class="toolbar-separator" />

      <div class="toolbar-group">

        <button
          class="toolbar-button"
          :disabled="!ready"
          :class="{ active: gridVisible }"
          @click="rendering.toggleGrid()"
        >

          <Grid3X3 :size="16" />

          Grid

        </button>

        <button
          class="toolbar-button"
          :disabled="!ready"
          :class="{ active: axesVisible }"
          @click="rendering.toggleAxes()"
        >

          <Move3D :size="16" />

          Axes

        </button>

        <button
          class="toolbar-button"
          :disabled="!ready"
          :class="{ active: groundVisible }"
          @click="rendering.setGroundVisible(!groundVisible)"
        >

          <Layers :size="16" />

          Ground

        </button>

      </div>

      <div class="toolbar-separator" />

      <div class="toolbar-group">

        <button
          class="toolbar-button"
          :disabled="!ready"
          @click="toggleLighting"
        >

          <Moon
            v-if="lighting?.profile === 'NIGHT'"
            :size="16"
          />

          <Sun v-else :size="16" />

          {{ lighting?.profile ?? 'DAY' }}

        </button>

        <button
          class="toolbar-button"
          :disabled="!ready"
          @click="rendering.setShadowsEnabled(true)"
        >

          <Shield :size="16" />

          Shadows On

        </button>

        <button
          class="toolbar-button"
          :disabled="!ready"
          @click="rendering.setShadowsEnabled(false)"
        >

          Shadows Off

        </button>

      </div>

      <div class="toolbar-separator" />

      <div class="toolbar-group">

        <button
          class="toolbar-button"
          :disabled="!ready"
          @click="toggleRendering"
        >

          <Pause v-if="running" :size="16" />

          <Play v-else :size="16" />

          {{ running ? 'Pause Render' : 'Start Render' }}

        </button>

        <button
          class="toolbar-button"
          :disabled="!ready"
          @click="rendering.stop()"
        >

          <Square :size="16" />

          Stop Render

        </button>

        <button
          class="toolbar-button"
          :disabled="!ready"
          @click="rendering.setCameraPreset('ISOMETRIC')"
        >

          <RotateCcw :size="16" />

          Reset View

        </button>

      </div>

    </div>
</template>

<style scoped>
.workspace-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 46px;
  padding: 6px 12px;
  border-bottom: 1px solid #334155;
  background: #1e293b;
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.toolbar-separator {
  width: 1px;
  height: 26px;
  background: #475569;
}

.toolbar-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 9px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: #cbd5e1;
  font-size: 11px;
  cursor: pointer;
  white-space: nowrap;
}

.toolbar-button:hover:not(:disabled) {
  border-color: #475569;
  background: #334155;
  color: #ffffff;
}

.toolbar-button.active {
  border-color: #0891b2;
  background: #164e63;
  color: #67e8f9;
}

.toolbar-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
