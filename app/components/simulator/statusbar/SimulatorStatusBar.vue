<script setup lang="ts">
import { useRenderingContext } from '../../../composables/useRenderingContext'
const rendering = useRenderingContext()
const config = useRuntimeConfig()
const { running, lifecycleState, viewport, fps, drawCalls, registeredObjects } = rendering
</script>

<template>
<footer class="workspace-statusbar">

      <div class="status-group">

        <span
          class="status-dot"
          :class="{ online: running }"
        />

        Rendering: {{ lifecycleState }}

      </div>

      <div class="status-group">

        FPS: {{ fps.toFixed(1) }}

      </div>

      <div class="status-group">

        Draw Calls: {{ drawCalls }}

      </div>

      <div class="status-group">

        Objects: {{ registeredObjects }}

      </div>

      <div class="status-group">

        Resolution:

        {{ viewport?.width ?? 0 }}

        ×

        {{ viewport?.height ?? 0 }}

      </div>

      <div class="status-spacer" />

      <div class="status-group">

        Simulation: STOPPED

      </div>

      <div class="status-group">

        RPTS v{{ config.public.appVersion }}

      </div>

    </footer>
</template>

<style scoped>
.workspace-statusbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  min-height: 30px;
  padding: 5px 12px;
  border-top: 1px solid #334155;
  background: #0f172a;
  color: #94a3b8;
  font-family: monospace;
  font-size: 11px;
}

.status-group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #64748b;
}

.status-dot.online {
  background: #22c55e;
}

.status-spacer {
  flex: 1;
}
</style>
