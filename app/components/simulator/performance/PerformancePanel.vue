<script setup lang="ts">

import { computed } from 'vue'

import {
  Activity,
  Gauge,
  Clock,
  Layers,
  Box,
  Database,
  Cpu,
  Triangle
} from 'lucide-vue-next'

import PerformanceChart
  from './PerformanceChart.vue'

import {
  useRenderingContext
} from '../../../composables/useRenderingContext'

const rendering = useRenderingContext()

const {

  ready,

  performance,

  fps,

  averageFps,

  frameTimeMs,

  drawCalls,

  triangles,

  registeredObjects,

  cachedMaterials,

  cachedGeometries,

  geometryBufferMiB,

  performanceClassification

} = rendering


// =====================================================
// PERFORMANCE HISTORY
// =====================================================

const history = computed(() => {

  // Refresh whenever PerformanceMonitor publishes
  // a new performance snapshot.

  void performance.value

  if (!ready.value) return []

  return rendering.getPerformanceHistory()

})


const fpsHistory = computed(() => {

  return history.value.map(sample => ({

    timestamp: sample.timestamp,

    value: sample.averageFps

  }))

})


const frameTimeHistory = computed(() => {

  return history.value.map(sample => ({

    timestamp: sample.timestamp,

    value: sample.frameTimeMs

  }))

})


const drawCallsHistory = computed(() => {

  return history.value.map(sample => ({

    timestamp: sample.timestamp,

    value: sample.drawCalls

  }))

})


const trianglesHistory = computed(() => {

  return history.value.map(sample => ({

    timestamp: sample.timestamp,

    value: sample.triangles

  }))

})


// =====================================================
// CLASSIFICATION
// =====================================================

const classificationColor = computed(() => {

  switch (performanceClassification.value) {

    case 'EXCELLENT':
    case 'GOOD':

      return '#4ade80'

    case 'ACCEPTABLE':

      return '#22d3ee'

    case 'POOR':

      return '#fbbf24'

    case 'CRITICAL':

      return '#f87171'

    default:

      return '#64748b'

  }

})


// =====================================================
// KPI CARDS
// =====================================================

const metrics = computed(() => [

  {

    label: 'CURRENT FPS',

    value: fps.value.toFixed(1),

    unit: 'fps',

    icon: Gauge,

    color: classificationColor.value

  },

  {

    label: 'AVERAGE FPS',

    value: averageFps.value.toFixed(1),

    unit: 'fps',

    icon: Activity,

    color: '#22d3ee'

  },

  {

    label: 'FRAME TIME',

    value: frameTimeMs.value.toFixed(2),

    unit: 'ms',

    icon: Clock,

    color: '#a78bfa'

  },

  {

    label: 'DRAW CALLS',

    value: drawCalls.value.toLocaleString(),

    unit: '',

    icon: Layers,

    color: '#38bdf8'

  },

  {

    label: 'TRIANGLES',

    value: triangles.value.toLocaleString(),

    unit: '',

    icon: Triangle,

    color: '#fbbf24'

  },

  {

    label: 'OBJECTS',

    value: registeredObjects.value.toLocaleString(),

    unit: '',

    icon: Box,

    color: '#4ade80'

  },

  {

    label: 'GEOMETRY BUFFERS',

    value: geometryBufferMiB.value.toFixed(3),

    unit: 'MiB',

    icon: Database,

    color: '#fb923c'

  }

])

</script>

<template>

  <section class="performance-panel">

    <header class="performance-header">

      <Activity :size="16" />

      <strong>Rendering Performance Monitor</strong>

      <div class="header-spacer" />

      <span class="classification-label">

        CLASSIFICATION

      </span>

      <span
        class="classification-value"
        :style="{ color: classificationColor }"
      >

        {{ performanceClassification }}

      </span>

    </header>

    <div class="performance-content">

      <!-- KPI Cards -->

      <div class="metrics-grid">

        <article
          v-for="metric in metrics"
          :key="metric.label"
          class="metric-card"
        >

          <div class="metric-label">

            <component
              :is="metric.icon"
              :size="15"
              :style="{ color: metric.color }"
            />

            {{ metric.label }}

          </div>

          <div
            class="metric-value"
            :style="{ color: metric.color }"
          >

            {{ metric.value }}

            <small>{{ metric.unit }}</small>

          </div>

        </article>

      </div>

      <!-- Performance Charts -->

      <div class="charts-grid">

        <PerformanceChart
          title="Average FPS"
          :points="fpsHistory"
          color="#4ade80"
          unit="fps"
          :minimum-maximum="60"
        />

        <PerformanceChart
          title="Frame Time"
          :points="frameTimeHistory"
          color="#a78bfa"
          unit="ms"
          :minimum-maximum="33.33"
        />

        <PerformanceChart
          title="Draw Calls"
          :points="drawCallsHistory"
          color="#38bdf8"
          :decimals="0"
        />

        <PerformanceChart
          title="Triangles"
          :points="trianglesHistory"
          color="#fbbf24"
          :decimals="0"
        />

      </div>

      <!-- Resource Statistics -->

      <div class="resource-grid">

        <article class="resource-card">

          <h3>

            <Cpu :size="15" />

            FRAME STATISTICS

          </h3>

          <div class="resource-row">

            <span>Minimum FPS</span>

            <strong>

              {{
                (performance?.frame.minimumFps ?? 0)
                  .toFixed(1)
              }}

            </strong>

          </div>

          <div class="resource-row">

            <span>Maximum FPS</span>

            <strong>

              {{
                (performance?.frame.maximumFps ?? 0)
                  .toFixed(1)
              }}

            </strong>

          </div>

          <div class="resource-row">

            <span>P95 Frame Time</span>

            <strong>

              {{
                (performance?.frame.p95FrameTimeMs ?? 0)
                  .toFixed(2)
              }} ms

            </strong>

          </div>

          <div class="resource-row">

            <span>Total Frames</span>

            <strong>

              {{
                performance?.frame.totalFrames ?? 0
              }}

            </strong>

          </div>

        </article>

        <article class="resource-card">

          <h3>

            <Database :size="15" />

            RESOURCE STATISTICS

          </h3>

          <div class="resource-row">

            <span>Cached Materials</span>

            <strong>{{ cachedMaterials }}</strong>

          </div>

          <div class="resource-row">

            <span>Cached Geometries</span>

            <strong>{{ cachedGeometries }}</strong>

          </div>

          <div class="resource-row">

            <span>Renderer Geometries</span>

            <strong>

              {{ performance?.renderer.geometries ?? 0 }}

            </strong>

          </div>

          <div class="resource-row">

            <span>Textures</span>

            <strong>

              {{ performance?.renderer.textures ?? 0 }}

            </strong>

          </div>

          <div class="resource-row">

            <span>Shader Programs</span>

            <strong>

              {{ performance?.renderer.programs ?? 0 }}

            </strong>

          </div>

        </article>

        <article class="resource-card">

          <h3>

            <Box :size="15" />

            SCENE STATISTICS

          </h3>

          <div class="resource-row">

            <span>Scene Objects</span>

            <strong>

              {{ performance?.scene.totalObjects ?? 0 }}

            </strong>

          </div>

          <div class="resource-row">

            <span>Meshes</span>

            <strong>

              {{ performance?.scene.meshes ?? 0 }}

            </strong>

          </div>

          <div class="resource-row">

            <span>Visible Meshes</span>

            <strong>

              {{ performance?.scene.visibleMeshes ?? 0 }}

            </strong>

          </div>

          <div class="resource-row">

            <span>Registered Objects</span>

            <strong>{{ registeredObjects }}</strong>

          </div>

          <div class="resource-row">

            <span>Lights</span>

            <strong>

              {{ performance?.scene.lights ?? 0 }}

            </strong>

          </div>

        </article>

      </div>

    </div>

  </section>

</template>

<style scoped>

.performance-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: #020617;
  color: #cbd5e1;
}

.performance-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-bottom: 1px solid #334155;
  background: #0f172a;
  color: #22d3ee;
  font-size: 12px;
}

.header-spacer {
  flex: 1;
}

.classification-label {
  color: #64748b;
  font-size: 10px;
}

.classification-value {
  font-family: monospace;
  font-weight: 700;
}

.performance-content {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 10px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
  gap: 8px;
}

.metric-card {
  min-width: 0;
  padding: 12px;
  border: 1px solid #334155;
  border-radius: 5px;
  background: #0f172a;
}

.metric-label {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #94a3b8;
  font-size: 9px;
  letter-spacing: 0.5px;
}

.metric-value {
  margin-top: 10px;
  font-family: monospace;
  font-size: 23px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.metric-value small {
  font-size: 10px;
  font-weight: 400;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 8px;
  margin-top: 10px;
}

.resource-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 8px;
  margin-top: 10px;
}

.resource-card {
  padding: 12px;
  border: 1px solid #334155;
  border-radius: 5px;
  background: #0f172a;
}

.resource-card h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  color: #22d3ee;
  font-size: 10px;
  letter-spacing: 0.5px;
}

.resource-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 0;
  border-bottom: 1px solid #1e293b;
  color: #94a3b8;
  font-size: 11px;
}

.resource-row strong {
  color: #e2e8f0;
  font-family: monospace;
  font-weight: 400;
}

</style>
