<script setup lang="ts">
import {
  ref,
  onMounted,
  onBeforeUnmount
} from 'vue'

import {
  useRenderingContext
} from '../../../composables/useRenderingContext'

const rendering = useRenderingContext()

const {
  ready,
  lifecycleState,
  camera,
  fps,
  drawCalls,
  triangles,
  registeredObjects,
  selectedCount,
  error,
  hasError
} = rendering

const viewportContainer = ref<HTMLDivElement | null>(null)

const loading = ref(true)

const initializationError = ref<string | null>(null)

function initializeViewport(): void {

  if (!viewportContainer.value) return

  loading.value = true

  initializationError.value = null

  try {

    rendering.initialize(viewportContainer.value, {

      autoStart: true,

      autoResize: true,

      environmentEnabled: true,

      gridEnabled: true,

      axesEnabled: true,

      interactionEnabled: true,

      performanceEnabled: true,

      demonstrationSceneEnabled: true,

      statisticsIntervalMs: 500

    })

  } catch (failure) {

    initializationError.value =
      failure instanceof Error
        ? failure.message
        : String(failure)

  } finally {

    loading.value = false

  }

}

function retryInitialization(): void {

  rendering.dispose()

  initializeViewport()

}

onMounted(() => {

  initializeViewport()

})

onBeforeUnmount(() => {

  rendering.dispose()

})
</script>

<template>

  <section class="simulator-viewport">

    <!-- Three.js rendering container -->

    <div
      ref="viewportContainer"
      class="rendering-container"
    />

    <!-- Camera information -->

    <div
      v-if="ready"
      class="viewport-overlay camera-overlay"
    >

      <div class="overlay-title">

        {{ camera?.mode ?? 'PERSPECTIVE' }}

      </div>

      <div class="overlay-secondary">

        {{ camera?.preset ?? 'FREE CAMERA' }}

      </div>

    </div>

    <!-- Performance information -->

    <div
      v-if="ready"
      class="viewport-overlay performance-overlay"
    >

      <div class="metric-row">

        <span>FPS</span>

        <strong
          :class="fps >= 30 ? 'metric-good' : 'metric-warning'"
        >

          {{ fps.toFixed(1) }}

        </strong>

      </div>

      <div class="metric-row">

        <span>Draw Calls</span>

        <strong>{{ drawCalls }}</strong>

      </div>

      <div class="metric-row">

        <span>Triangles</span>

        <strong>{{ triangles.toLocaleString() }}</strong>

      </div>

      <div class="metric-row">

        <span>Objects</span>

        <strong>{{ registeredObjects }}</strong>

      </div>

      <div class="metric-row">

        <span>Selected</span>

        <strong>{{ selectedCount }}</strong>

      </div>

    </div>

    <!-- Navigation instructions -->

    <div
      v-if="ready"
      class="viewport-overlay navigation-overlay"
    >

      Left Mouse: Rotate · Right Mouse: Pan · Scroll: Zoom

    </div>

    <!-- Rendering status -->

    <div
      v-if="ready"
      class="viewport-overlay state-overlay"
    >

      <span class="state-indicator" />

      {{ lifecycleState }}

    </div>

    <!-- Loading screen -->

    <div
      v-if="loading"
      class="viewport-message"
    >

      <div class="loading-spinner" />

      <h2>Initializing Rendering Engine</h2>

      <p>Preparing RPTS 3D environment...</p>

    </div>

    <!-- Error screen -->

    <div
      v-else-if="initializationError || hasError"
      class="viewport-message"
    >

      <div class="error-symbol">!</div>

      <h2>Rendering Engine Error</h2>

      <p>

        {{ initializationError ?? error?.message }}

      </p>

      <button
        class="retry-button"
        @click="retryInitialization"
      >

        Retry Initialization

      </button>

    </div>

  </section>

</template>

<style scoped>

.simulator-viewport {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: #0f172a;
}

.rendering-container {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.rendering-container :deep(canvas) {
  display: block;
  width: 100%;
  height: 100%;
  outline: none;
}

.viewport-overlay {
  position: absolute;
  z-index: 10;
  padding: 10px 14px;
  border: 1px solid #334155;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.88);
  color: #cbd5e1;
  font-family: monospace;
  font-size: 12px;
  pointer-events: none;
  backdrop-filter: blur(6px);
}

.camera-overlay {
  top: 16px;
  left: 16px;
}

.overlay-title {
  color: #22d3ee;
  font-size: 13px;
  font-weight: 700;
}

.overlay-secondary {
  margin-top: 4px;
  color: #94a3b8;
}

.performance-overlay {
  top: 16px;
  right: 16px;
  min-width: 180px;
}

.metric-row {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  padding: 3px 0;
}

.metric-row strong {
  color: #f1f5f9;
}

.metric-row .metric-good {
  color: #4ade80;
}

.metric-row .metric-warning {
  color: #fbbf24;
}

.navigation-overlay {
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  color: #94a3b8;
}

.state-overlay {
  display: flex;
  align-items: center;
  gap: 8px;
  bottom: 16px;
  right: 16px;
}

.state-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22c55e;
}

.viewport-message {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 24px;
  background: #0f172a;
  text-align: center;
  color: #f1f5f9;
}

.viewport-message h2 {
  font-size: 20px;
  font-weight: 600;
}

.viewport-message p {
  max-width: 600px;
  color: #94a3b8;
  font-size: 14px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #334155;
  border-top-color: #22d3ee;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.error-symbol {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #7f1d1d;
  color: #fca5a5;
  font-size: 24px;
  font-weight: 700;
}

.retry-button {
  padding: 10px 20px;
  border: 1px solid #0891b2;
  border-radius: 6px;
  background: #164e63;
  color: #ecfeff;
  cursor: pointer;
}

.retry-button:hover {
  background: #155e75;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

</style>
