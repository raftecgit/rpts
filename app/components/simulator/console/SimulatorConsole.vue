<script setup lang="ts">

import {
  computed,
  ref,
  watch,
  nextTick
} from 'vue'

import {
  Terminal,
  Search,
  Trash2,
  Download,
  ArrowDownToLine
} from 'lucide-vue-next'

import {
  useRenderingContext
} from '../../../composables/useRenderingContext'

const rendering = useRenderingContext()

const { events } = rendering

const search = ref('')

const level = ref<
  'ALL' | 'INFO' | 'WARNING' | 'ERROR'
>('ALL')

const autoScroll = ref(true)

const consoleContainer =
  ref<HTMLDivElement | null>(null)


// =====================================================
// FILTERS
// =====================================================

const filteredEvents = computed(() => {

  const query = search.value.trim().toLowerCase()

  return events.value.filter(event => {

    const matchesLevel =
      level.value === 'ALL' ||
      event.level === level.value

    const matchesSearch =
      !query ||
      `${event.type} ${event.message} ${event.level}`
        .toLowerCase()
        .includes(query)

    return matchesLevel && matchesSearch

  })

})


const statistics = computed(() => ({

  total: events.value.length,

  info: events.value.filter(
    event => event.level === 'INFO'
  ).length,

  warnings: events.value.filter(
    event => event.level === 'WARNING'
  ).length,

  errors: events.value.filter(
    event => event.level === 'ERROR'
  ).length

}))


// =====================================================
// FORMATTERS
// =====================================================

function formatTimestamp(timestamp: number): string {

  return new Date(timestamp).toLocaleTimeString(
    'en-GB',
    {
      hour12: false
    }
  )

}


// =====================================================
// CONSOLE COMMANDS
// =====================================================

function clearConsole(): void {

  rendering.clearEvents()

}


function scrollToBottom(): void {

  const element = consoleContainer.value

  if (!element) return

  element.scrollTop = element.scrollHeight

}


function exportConsole(): void {

  const content = filteredEvents.value
    .map(event => {

      return [

        new Date(event.timestamp).toISOString(),

        `[${event.level}]`,

        `[${event.type}]`,

        event.message

      ].join(' ')

    })
    .join('\n')

  const blob = new Blob(

    [content],

    { type: 'text/plain;charset=utf-8' }

  )

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')

  link.href = url

  link.download =
    `rpts-rendering-${Date.now()}.log`

  document.body.appendChild(link)

  link.click()

  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)

}


// =====================================================
// AUTO SCROLL
// =====================================================

watch(

  () => filteredEvents.value.at(-1)?.id,

  async () => {

    if (!autoScroll.value) return

    await nextTick()

    scrollToBottom()

  }

)

</script>

<template>

  <section class="simulator-console">

    <header class="console-toolbar">

      <div class="console-title">

        <Terminal :size="15" />

        Rendering Console

      </div>

      <div class="search-box">

        <Search :size="14" />

        <input
          v-model="search"
          placeholder="Filter events..."
          aria-label="Filter console events"
        />

      </div>

      <select v-model="level" aria-label="Event severity">

        <option value="ALL">All Levels</option>

        <option value="INFO">Info</option>

        <option value="WARNING">Warning</option>

        <option value="ERROR">Error</option>

      </select>

      <div class="toolbar-spacer" />

      <button
        :class="{ active: autoScroll }"
        title="Toggle automatic scrolling"
        :aria-pressed="autoScroll"
        @click="autoScroll = !autoScroll"
      >

        <ArrowDownToLine :size="15" />

        Auto Scroll

      </button>

      <button
        title="Export filtered console events"
        @click="exportConsole"
      >

        <Download :size="15" />

        Export

      </button>

      <button
        title="Clear console"
        @click="clearConsole"
      >

        <Trash2 :size="15" />

        Clear

      </button>

    </header>

    <div
      ref="consoleContainer"
      class="console-content"
    >

      <div
        v-if="filteredEvents.length === 0"
        class="empty-message"
      >

        No console events.

      </div>

      <div
        v-for="event in filteredEvents"
        :key="event.id"
        class="console-row"
      >

        <span class="timestamp">

          {{ formatTimestamp(event.timestamp) }}

        </span>

        <span
          class="event-level"
          :class="event.level.toLowerCase()"
        >

          {{ event.level }}

        </span>

        <span class="event-type">

          {{ event.type }}

        </span>

        <span class="event-message">

          {{ event.message }}

        </span>

      </div>

    </div>

    <footer class="console-footer">

      <span>Total: {{ statistics.total }}</span>

      <span class="info">

        Info: {{ statistics.info }}

      </span>

      <span class="warning">

        Warnings: {{ statistics.warnings }}

      </span>

      <span class="error">

        Errors: {{ statistics.errors }}

      </span>

      <span class="toolbar-spacer" />

      <span>

        Showing {{ filteredEvents.length }} events

      </span>

    </footer>

  </section>

</template>

<style scoped>

.simulator-console {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: #020617;
  color: #cbd5e1;
  font-size: 11px;
}

.console-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid #334155;
  background: #0f172a;
}

.console-title {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #22d3ee;
  font-weight: 600;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 8px;
  border: 1px solid #334155;
  border-radius: 4px;
  color: #64748b;
}

.search-box input {
  width: 130px;
  outline: none;
  background: transparent;
  color: #e2e8f0;
}

.console-toolbar select {
  padding: 5px 8px;
  border: 1px solid #334155;
  border-radius: 4px;
  background: #1e293b;
  color: #cbd5e1;
}

.console-toolbar button {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 8px;
  border-radius: 4px;
  color: #94a3b8;
  cursor: pointer;
}

.console-toolbar button:hover {
  background: #334155;
  color: #ffffff;
}

.console-toolbar button.active {
  background: #164e63;
  color: #67e8f9;
}

.toolbar-spacer {
  flex: 1;
}

.console-content {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 5px 0;
  font-family: monospace;
}

.console-row {
  display: grid;
  grid-template-columns: 75px 70px 170px minmax(200px, 1fr);
  align-items: start;
  gap: 10px;
  min-width: 550px;
  padding: 6px 12px;
  border-bottom: 1px solid #0f172a;
}

.console-row:hover {
  background: #172033;
}

.timestamp {
  color: #64748b;
}

.event-type {
  color: #94a3b8;
}

.event-message {
  overflow-wrap: anywhere;
  color: #e2e8f0;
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

.empty-message {
  padding: 24px;
  color: #64748b;
  text-align: center;
}

.console-footer {
  display: flex;
  gap: 16px;
  padding: 7px 12px;
  border-top: 1px solid #334155;
  background: #0f172a;
  color: #64748b;
}

</style>
