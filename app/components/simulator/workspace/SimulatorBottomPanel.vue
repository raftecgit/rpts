<script setup lang="ts">

import { ref } from 'vue'

import {
  Terminal,
  Activity,
  List,
  ScrollText,
  Minus,
  Maximize2,
  Minimize2,
  ChevronUp
} from 'lucide-vue-next'

import SimulatorConsole
  from '../console/SimulatorConsole.vue'

import PerformancePanel
  from '../performance/PerformancePanel.vue'

import {
  useRenderingContext
} from '../../../composables/useRenderingContext'

const rendering = useRenderingContext()

const { events } = rendering

type BottomPanelTab =
  | 'CONSOLE'
  | 'EVENTS'
  | 'PERFORMANCE'
  | 'SIMULATION'

type BottomPanelMode =
  | 'NORMAL'
  | 'MINIMIZED'
  | 'MAXIMIZED'

const activeTab = ref<BottomPanelTab>('CONSOLE')

const mode = ref<BottomPanelMode>('NORMAL')

const tabs = [

  {
    id: 'CONSOLE',
    label: 'Console',
    icon: Terminal
  },

  {
    id: 'EVENTS',
    label: 'Events',
    icon: List
  },

  {
    id: 'PERFORMANCE',
    label: 'Performance',
    icon: Activity
  },

  {
    id: 'SIMULATION',
    label: 'Simulation Log',
    icon: ScrollText
  }

] as const


function selectTab(tab: BottomPanelTab): void {

  activeTab.value = tab

  if (mode.value === 'MINIMIZED') {

    mode.value = 'NORMAL'

  }

}


function toggleMinimize(): void {

  mode.value =

    mode.value === 'MINIMIZED'

      ? 'NORMAL'

      : 'MINIMIZED'

}


function toggleMaximize(): void {

  mode.value =

    mode.value === 'MAXIMIZED'

      ? 'NORMAL'

      : 'MAXIMIZED'

}

</script>

<template>

  <section
    class="bottom-panel"
    :class="mode.toLowerCase()"
  >

    <header class="panel-tabs">

      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="tab-button"
        :class="{ active: activeTab === tab.id }"
        :aria-pressed="activeTab === tab.id"
        @click="selectTab(tab.id)"
      >

        <component :is="tab.icon" :size="15" />

        {{ tab.label }}

      </button>

      <div class="tab-spacer" />

      <button
        class="window-button"
        title="Minimize or restore panel"
        @click="toggleMinimize"
      >

        <ChevronUp
          v-if="mode === 'MINIMIZED'"
          :size="15"
        />

        <Minus v-else :size="15" />

      </button>

      <button
        class="window-button"
        title="Maximize or restore panel"
        @click="toggleMaximize"
      >

        <Minimize2
          v-if="mode === 'MAXIMIZED'"
          :size="15"
        />

        <Maximize2 v-else :size="15" />

      </button>

    </header>

    <div
      v-if="mode !== 'MINIMIZED'"
      class="panel-content"
    >

      <SimulatorConsole
        v-if="activeTab === 'CONSOLE'"
      />

      <PerformancePanel
        v-else-if="activeTab === 'PERFORMANCE'"
      />

      <!-- Structured Event History -->

      <div
        v-else-if="activeTab === 'EVENTS'"
        class="events-container"
      >

        <table class="events-table">

          <thead>

            <tr>

              <th>ID</th>

              <th>Timestamp</th>

              <th>Level</th>

              <th>Event Type</th>

              <th>Message</th>

            </tr>

          </thead>

          <tbody>

            <tr
              v-for="event in events"
              :key="event.id"
            >

              <td>{{ event.id }}</td>

              <td>

                {{
                  new Date(event.timestamp)
                    .toLocaleTimeString('en-GB')
                }}

              </td>

              <td :class="event.level.toLowerCase()">

                {{ event.level }}

              </td>

              <td>{{ event.type }}</td>

              <td>{{ event.message }}</td>

            </tr>

          </tbody>

        </table>

      </div>

      <!-- Future Simulation Engine -->

      <div
        v-else
        class="simulation-placeholder"
      >

        <ScrollText :size="32" />

        <strong>Simulation Event Log</strong>

        <span>

          Simulation Engine integration is not yet available.

        </span>

      </div>

    </div>

  </section>

</template>

<style scoped>

.bottom-panel {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  min-width: 0;
  min-height: 0;
  height: 280px;
  max-height: 60vh;
  overflow: hidden;
  border-top: 1px solid #475569;
  background: #020617;
}

.bottom-panel.minimized {
  height: 35px;
}

.bottom-panel.maximized {
  height: 60vh;
}

.panel-tabs {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  height: 34px;
  padding: 0 8px;
  border-bottom: 1px solid #334155;
  background: #1e293b;
}

.tab-button {
  display: flex;
  align-items: center;
  gap: 7px;
  height: 100%;
  padding: 0 14px;
  border-bottom: 2px solid transparent;
  color: #94a3b8;
  font-size: 11px;
  cursor: pointer;
  white-space: nowrap;
}

.tab-button:hover {
  color: #e2e8f0;
  background: #334155;
}

.tab-button.active {
  border-bottom-color: #22d3ee;
  background: #0f172a;
  color: #67e8f9;
}

.tab-spacer {
  flex: 1;
}

.window-button {
  display: grid;
  place-items: center;
  width: 28px;
  height: 26px;
  color: #94a3b8;
  cursor: pointer;
}

.window-button:hover {
  color: #ffffff;
  background: #334155;
}

.panel-content {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.events-container {
  height: 100%;
  overflow: auto;
}

.events-table {
  width: 100%;
  border-collapse: collapse;
  color: #cbd5e1;
  font-family: monospace;
  font-size: 11px;
}

.events-table th {
  position: sticky;
  top: 0;
  padding: 8px 12px;
  background: #1e293b;
  color: #94a3b8;
  text-align: left;
}

.events-table td {
  padding: 7px 12px;
  border-bottom: 1px solid #1e293b;
}

.events-table tr:hover {
  background: #172033;
}

.info {
  color: #38bdf8;
}

.warning {
  color: #fbbf24;
}

.error {
  color: #f87171;
}

.simulation-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  height: 100%;
  color: #64748b;
  font-size: 12px;
}

.simulation-placeholder strong {
  color: #94a3b8;
}

</style>
