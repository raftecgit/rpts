<script setup lang="ts">
import { computed, ref } from 'vue'

import {
  SlidersHorizontal,
  Box,
  MapPin,
  Move3D,
  Ruler,
  Layers,
  Info,
  Eye,
  EyeOff,
  X
} from 'lucide-vue-next'

import {
  useRenderingContext
} from '../../../composables/useRenderingContext'

const rendering = useRenderingContext()

const {
  ready,
  selectedIds,
  registeredObjects
} = rendering

const revision = ref(0)


// =====================================================
// SELECTED OBJECT
// =====================================================

const selectedObject = computed(() => {

  void registeredObjects.value
  void revision.value
  void rendering.objectRevision.value

  if (!ready.value) return null

  const id = selectedIds.value[0]

  if (!id) return null

  return rendering.getObjectProperties(id)

})


const metadata = computed(() => {

  return selectedObject.value?.metadata ?? {}

})


const hasDimensions = computed(() => {

  return [

    'length',

    'width',

    'height'

  ].some(key => key in metadata.value)

})


const hasYardLocation = computed(() => {

  return [

    'block',

    'bay',

    'row',

    'tier'

  ].some(key => key in metadata.value)

})


const hasOperationalData = computed(() => {

  return [

    'status',

    'teu',

    'operationalStatus'

  ].some(key => key in metadata.value)

})


const additionalMetadata = computed(() => {

  const excluded = new Set([

    'containerId',

    'containerType',

    'length',

    'width',

    'height',

    'block',

    'bay',

    'row',

    'tier',

    'status',

    'teu',

    'operationalStatus'

  ])

  return Object.entries(metadata.value)
    .filter(([key]) => !excluded.has(key))

})


// =====================================================
// FORMATTERS
// =====================================================

function formatNumber(
  value: unknown,
  decimals = 2
): string {

  if (
    typeof value !== 'number' ||
    !Number.isFinite(value)
  ) {

    return '—'

  }

  return value.toFixed(decimals)

}


function formatDegrees(value: number): string {

  return `${(value * 180 / Math.PI).toFixed(2)}°`

}


function formatValue(value: unknown): string {

  if (value === null || value === undefined) {

    return '—'

  }

  if (typeof value === 'boolean') {

    return value ? 'Yes' : 'No'

  }

  return String(value)

}


function formatLocation(value: unknown): string {

  if (typeof value === 'number') {

    return String(value).padStart(2, '0')

  }

  return formatValue(value)

}


// =====================================================
// OBJECT COMMANDS
// =====================================================

function toggleVisibility(): void {

  const object = selectedObject.value

  if (!object) return

  rendering.setObjectVisible(
    object.id,
    !object.visible
  )

  revision.value++

}


function clearSelection(): void {

  rendering.clearSelection()

}

</script>

<template>

  <aside class="object-properties">

    <header class="panel-header">

      <SlidersHorizontal :size="16" />

      <span>OBJECT PROPERTIES</span>

      <button
        v-if="selectedObject"
        class="header-button"
        aria-label="Clear selection"
        @click="clearSelection"
      >

        <X :size="15" />

      </button>

    </header>

    <!-- Empty selection -->

    <div
      v-if="!selectedObject"
      class="empty-selection"
    >

      <Box :size="42" />

      <h3>No Object Selected</h3>

      <p>
        Select an object in the 3D viewport
        or Scene Explorer to inspect its properties.
      </p>

    </div>

    <!-- Selected object -->

    <template v-else>

      <div class="object-summary">

        <Box :size="26" class="summary-icon" />

        <div class="summary-content">

          <strong>{{ selectedObject.name }}</strong>

          <span>{{ selectedObject.type }}</span>

        </div>

        <button
          class="visibility-button"
          aria-label="Toggle object visibility"
          @click="toggleVisibility"
        >

          <Eye
            v-if="selectedObject.visible"
            :size="18"
          />

          <EyeOff
            v-else
            :size="18"
          />

        </button>

      </div>

      <div
        v-if="selectedIds.length > 1"
        class="multi-selection"
      >

        {{ selectedIds.length }} objects selected.
        Showing the first object.

      </div>

      <div class="properties-content">

        <!-- General -->

        <section class="property-section">

          <h3>

            <Info :size="14" />

            GENERAL

          </h3>

          <div class="property-row">
            <span>ID</span>
            <strong>{{ selectedObject.id }}</strong>
          </div>

          <div class="property-row">
            <span>Name</span>
            <strong>{{ selectedObject.name }}</strong>
          </div>

          <div class="property-row">
            <span>Category</span>
            <strong>{{ selectedObject.category }}</strong>
          </div>

          <div class="property-row">
            <span>Type</span>
            <strong>{{ selectedObject.type }}</strong>
          </div>

          <div class="property-row">
            <span>Entity ID</span>
            <strong>
              {{ selectedObject.entityId ?? '—' }}
            </strong>
          </div>

        </section>

        <!-- Position -->

        <section class="property-section">

          <h3>

            <Move3D :size="14" />

            POSITION

          </h3>

          <div class="axis-row">

            <span class="axis-x">X</span>

            <strong>
              {{ formatNumber(selectedObject.position.x) }}
              m
            </strong>

          </div>

          <div class="axis-row">

            <span class="axis-y">Y</span>

            <strong>
              {{ formatNumber(selectedObject.position.y) }}
              m
            </strong>

          </div>

          <div class="axis-row">

            <span class="axis-z">Z</span>

            <strong>
              {{ formatNumber(selectedObject.position.z) }}
              m
            </strong>

          </div>

        </section>

        <!-- Rotation -->

        <section class="property-section">

          <h3>

            <Move3D :size="14" />

            ROTATION

          </h3>

          <div class="axis-row">
            <span class="axis-x">X</span>
            <strong>
              {{ formatDegrees(selectedObject.rotation.x) }}
            </strong>
          </div>

          <div class="axis-row">
            <span class="axis-y">Y</span>
            <strong>
              {{ formatDegrees(selectedObject.rotation.y) }}
            </strong>
          </div>

          <div class="axis-row">
            <span class="axis-z">Z</span>
            <strong>
              {{ formatDegrees(selectedObject.rotation.z) }}
            </strong>
          </div>

        </section>

        <!-- Scale -->

        <section class="property-section">

          <h3>

            <Move3D :size="14" />

            SCALE

          </h3>

          <div class="axis-row">
            <span class="axis-x">X</span>
            <strong>
              {{ formatNumber(selectedObject.scale.x, 3) }}
            </strong>
          </div>

          <div class="axis-row">
            <span class="axis-y">Y</span>
            <strong>
              {{ formatNumber(selectedObject.scale.y, 3) }}
            </strong>
          </div>

          <div class="axis-row">
            <span class="axis-z">Z</span>
            <strong>
              {{ formatNumber(selectedObject.scale.z, 3) }}
            </strong>
          </div>

        </section>

        <!-- Dimensions -->

        <section
          v-if="hasDimensions"
          class="property-section"
        >

          <h3>

            <Ruler :size="14" />

            DIMENSIONS

          </h3>

          <div
            v-if="'length' in metadata"
            class="property-row"
          >
            <span>Length</span>
            <strong>
              {{ formatNumber(metadata.length, 3) }} m
            </strong>
          </div>

          <div
            v-if="'width' in metadata"
            class="property-row"
          >
            <span>Width</span>
            <strong>
              {{ formatNumber(metadata.width, 3) }} m
            </strong>
          </div>

          <div
            v-if="'height' in metadata"
            class="property-row"
          >
            <span>Height</span>
            <strong>
              {{ formatNumber(metadata.height, 3) }} m
            </strong>
          </div>

        </section>

        <!-- Yard location -->

        <section
          v-if="hasYardLocation"
          class="property-section"
        >

          <h3>

            <MapPin :size="14" />

            YARD LOCATION

          </h3>

          <div class="property-row">
            <span>Block</span>
            <strong>{{ formatValue(metadata.block) }}</strong>
          </div>

          <div class="property-row">
            <span>Bay</span>
            <strong>{{ formatLocation(metadata.bay) }}</strong>
          </div>

          <div class="property-row">
            <span>Row</span>
            <strong>{{ formatLocation(metadata.row) }}</strong>
          </div>

          <div class="property-row">
            <span>Tier</span>
            <strong>{{ formatLocation(metadata.tier) }}</strong>
          </div>

        </section>

        <!-- Operational information -->

        <section
          v-if="hasOperationalData"
          class="property-section"
        >

          <h3>

            <Layers :size="14" />

            OPERATIONAL

          </h3>

          <div class="property-row">
            <span>Status</span>
            <strong>{{ formatValue(metadata.status) }}</strong>
          </div>

          <div class="property-row">
            <span>TEU</span>
            <strong>{{ formatValue(metadata.teu) }}</strong>
          </div>

          <div class="property-row">
            <span>Operation</span>
            <strong>
              {{ formatValue(metadata.operationalStatus) }}
            </strong>
          </div>

        </section>

        <!-- Rendering information -->

        <section class="property-section">

          <h3>

            <Box :size="14" />

            RENDERING

          </h3>

          <div class="property-row">
            <span>Geometry</span>
            <strong>
              {{ selectedObject.geometryId ?? '—' }}
            </strong>
          </div>

          <div class="property-row">
            <span>Material</span>
            <strong>
              {{ selectedObject.materialId ?? '—' }}
            </strong>
          </div>

          <div class="property-row">
            <span>Visible</span>
            <strong>
              {{ selectedObject.visible ? 'Yes' : 'No' }}
            </strong>
          </div>

          <div class="property-row">
            <span>Selectable</span>
            <strong>
              {{ selectedObject.selectable ? 'Yes' : 'No' }}
            </strong>
          </div>

        </section>

        <!-- Additional metadata -->

        <section
          v-if="additionalMetadata.length"
          class="property-section"
        >

          <h3>

            <Info :size="14" />

            METADATA

          </h3>

          <div
            v-for="[key, value] in additionalMetadata"
            :key="key"
            class="property-row"
          >

            <span>{{ key }}</span>

            <strong>{{ formatValue(value) }}</strong>

          </div>

        </section>

      </div>

    </template>

    <footer class="panel-footer">

      Object Inspector · Read Only

    </footer>

  </aside>

</template>

<style scoped>

.object-properties {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  min-width: 0;
  background: #0f172a;
  color: #cbd5e1;
  font-size: 12px;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 38px;
  padding: 10px 12px;
  border-bottom: 1px solid #334155;
  background: #1e293b;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.6px;
}

.header-button {
  margin-left: auto;
  color: #94a3b8;
  cursor: pointer;
}

.empty-selection {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  text-align: center;
  color: #475569;
}

.empty-selection h3 {
  color: #94a3b8;
  font-size: 13px;
}

.empty-selection p {
  max-width: 220px;
  font-size: 11px;
  line-height: 1.6;
}

.object-summary {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 12px;
  border-bottom: 1px solid #334155;
  background: #172033;
}

.summary-icon {
  flex-shrink: 0;
  color: #22d3ee;
}

.summary-content {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}

.summary-content strong {
  overflow-wrap: anywhere;
  color: #67e8f9;
  font-size: 12px;
}

.summary-content span {
  color: #64748b;
  font-size: 10px;
}

.visibility-button {
  color: #94a3b8;
  cursor: pointer;
}

.visibility-button:hover {
  color: #22d3ee;
}

.multi-selection {
  padding: 10px;
  background: #164e63;
  color: #67e8f9;
  font-size: 10px;
}

.properties-content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.property-section {
  padding-bottom: 8px;
  border-bottom: 1px solid #1e293b;
}

.property-section h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  padding: 9px 12px;
  background: #1e293b;
  color: #94a3b8;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.8px;
}

.property-row,
.axis-row {
  display: grid;
  grid-template-columns: 85px minmax(0, 1fr);
  align-items: center;
  gap: 8px;
  min-height: 27px;
  padding: 5px 12px;
}

.property-row span {
  color: #64748b;
  overflow-wrap: anywhere;
}

.property-row strong,
.axis-row strong {
  color: #e2e8f0;
  font-family: monospace;
  font-size: 11px;
  font-weight: 400;
  overflow-wrap: anywhere;
}

.axis-x {
  color: #f87171;
  font-weight: 700;
}

.axis-y {
  color: #4ade80;
  font-weight: 700;
}

.axis-z {
  color: #60a5fa;
  font-weight: 700;
}

.panel-footer {
  padding: 10px 12px;
  border-top: 1px solid #334155;
  color: #64748b;
  font-size: 10px;
}

</style>
