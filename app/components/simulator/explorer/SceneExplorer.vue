<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import {
  Search,
  ChevronRight,
  ChevronDown,
  Box,
  Layers,
  Eye,
  EyeOff,
  Truck,
  Ship,
  Building2,
  Container,
  FolderTree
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

type SceneObject =
  ReturnType<typeof rendering.getObjects>[number]

const search = ref('')

const revision = ref(0)

const expanded = ref<Record<string, boolean>>({
  YARD: true,
  CONTAINER: true,
  'BLOCK-A01': true
})

const categories = [
  {
    id: 'YARD',
    label: 'Yard Blocks',
    icon: Layers
  },
  {
    id: 'CONTAINER',
    label: 'Containers',
    icon: Container
  },
  {
    id: 'INFRASTRUCTURE',
    label: 'Infrastructure',
    icon: Building2
  },
  {
    id: 'EQUIPMENT',
    label: 'Equipment',
    icon: Box
  },
  {
    id: 'VEHICLE',
    label: 'Vehicles',
    icon: Truck
  },
  {
    id: 'VESSEL',
    label: 'Vessels',
    icon: Ship
  }
] as const


// =====================================================
// OBJECT COLLECTION
// =====================================================

const objects = computed(() => {

  // Track registry changes and local visibility updates.
  void registeredObjects.value
  void revision.value
  void rendering.objectRevision.value

  if (!ready.value) return []

  return rendering.getObjects()

})


const filteredObjects = computed(() => {

  const query = search.value.trim().toLowerCase()

  if (!query) return objects.value

  return objects.value.filter(object => {

    const searchable = [

      object.id,

      object.name,

      object.category,

      object.type,

      object.entityId ?? '',

      ...Object.values(object.metadata)

    ].join(' ').toLowerCase()

    return searchable.includes(query)

  })

})


const categoryGroups = computed(() => {

  return categories.map(category => ({

    ...category,

    objects: filteredObjects.value.filter(
      object => object.category === category.id
    )

  }))

})


const containerBlocks = computed(() => {

  const blocks = new Map<string, SceneObject[]>()

  for (const object of filteredObjects.value) {

    if (object.category !== 'CONTAINER') continue

    const block = String(
      object.metadata.block ?? 'UNASSIGNED'
    )

    if (!blocks.has(block)) {

      blocks.set(block, [])

    }

    blocks.get(block)!.push(object)

  }

  return [...blocks.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, objects]) => ({

      id,

      objects

    }))

})


// =====================================================
// TREE MANAGEMENT
// =====================================================

function isExpanded(id: string): boolean {

  if (search.value.trim()) return true

  return expanded.value[id] ?? false

}


function toggleExpanded(id: string): void {

  expanded.value[id] = !expanded.value[id]

}


function isSelected(id: string): boolean {

  return selectedIds.value.includes(id)

}


// =====================================================
// SELECTION
// =====================================================

function selectObject(
  object: SceneObject,
  event: MouseEvent
): void {

  if (!ready.value || !object.selectable) return

  const mode = event.ctrlKey || event.metaKey

    ? 'TOGGLE'

    : event.shiftKey

      ? 'ADD'

      : 'REPLACE'

  rendering.selectObject(object.id, mode)

}


function toggleVisibility(object: SceneObject): void {

  if (!ready.value) return

  rendering.setObjectVisible(
    object.id,
    !object.visible
  )

  revision.value++

}


function clearSearch(): void {

  search.value = ''

}


watch(selectedIds, ids => {

  for (const id of ids) {

    const object = objects.value.find(
      item => item.id === id
    )

    if (!object) continue

    expanded.value[object.category] = true

    if (object.category === 'CONTAINER') {

      const block = String(
        object.metadata.block ?? 'UNASSIGNED'
      )

      expanded.value[`BLOCK-${block}`] = true

    }

  }

})

</script>

<template>

  <aside class="scene-explorer">

    <header class="panel-header">

      <FolderTree :size="16" />

      <span>SCENE EXPLORER</span>

      <span class="header-count">

        {{ objects.length }}

      </span>

    </header>

    <div class="search-container">

      <Search :size="15" />

      <input
        v-model="search"
        placeholder="Search objects..."
        aria-label="Search scene objects"
      />

      <button
        v-if="search"
        class="clear-search"
        @click="clearSearch"
      >
        ×
      </button>

    </div>

    <div class="tree-content">

      <div
        v-if="!ready"
        class="empty-message"
      >
        Waiting for rendering engine...
      </div>

      <template v-else>

        <div
          v-for="category in categoryGroups"
          :key="category.id"
          class="category-group"
        >

          <button
            class="tree-row category-row"
            :aria-expanded="isExpanded(category.id)"
            @click="toggleExpanded(category.id)"
          >

            <ChevronDown
              v-if="isExpanded(category.id)"
              :size="14"
            />

            <ChevronRight
              v-else
              :size="14"
            />

            <component
              :is="category.icon"
              :size="16"
              class="category-icon"
            />

            <span class="tree-label">

              {{ category.label }}

            </span>

            <span class="tree-count">

              {{ category.objects.length }}

            </span>

          </button>

          <div v-if="isExpanded(category.id)">

            <!-- Container groups by yard block -->

            <template v-if="category.id === 'CONTAINER'">

              <div
                v-for="block in containerBlocks"
                :key="block.id"
              >

                <button
                  class="tree-row block-row"
                  :aria-expanded="
                    isExpanded(`BLOCK-${block.id}`)
                  "
                  @click="
                    toggleExpanded(`BLOCK-${block.id}`)
                  "
                >

                  <ChevronDown
                    v-if="isExpanded(`BLOCK-${block.id}`)"
                    :size="14"
                  />

                  <ChevronRight
                    v-else
                    :size="14"
                  />

                  <Layers :size="14" />

                  <span class="tree-label">

                    Block {{ block.id }}

                  </span>

                  <span class="tree-count">

                    {{ block.objects.length }}

                  </span>

                </button>

                <div
                  v-if="isExpanded(`BLOCK-${block.id}`)"
                >

                  <div
                    v-for="object in block.objects"
                    :key="object.id"
                    class="tree-row object-row container-row"
                    :class="{
                      selected: isSelected(object.id),
                      hidden: !object.visible
                    }"
                  >

                    <button
                      class="object-select"
                      :disabled="!object.selectable"
                      :title="object.name"
                      @click="selectObject(object, $event)"
                    >

                      <Container :size="14" />

                      <span class="tree-label">

                        {{ object.name }}

                      </span>

                    </button>

                    <button
                      class="visibility-button"
                      :aria-label="
                        object.visible
                          ? 'Hide object'
                          : 'Show object'
                      "
                      @click="toggleVisibility(object)"
                    >

                      <Eye
                        v-if="object.visible"
                        :size="14"
                      />

                      <EyeOff
                        v-else
                        :size="14"
                      />

                    </button>

                  </div>

                </div>

              </div>

            </template>

            <!-- Other registered objects -->

            <template v-else>

              <div
                v-for="object in category.objects"
                :key="object.id"
                class="tree-row object-row"
                :class="{
                  selected: isSelected(object.id),
                  hidden: !object.visible
                }"
              >

                <button
                  class="object-select"
                  :disabled="!object.selectable"
                  @click="selectObject(object, $event)"
                >

                  <Box :size="14" />

                  <span class="tree-label">

                    {{ object.name }}

                  </span>

                </button>

                <button
                  class="visibility-button"
                  :aria-label="
                    object.visible
                      ? 'Hide object'
                      : 'Show object'
                  "
                  @click="toggleVisibility(object)"
                >

                  <Eye
                    v-if="object.visible"
                    :size="14"
                  />

                  <EyeOff
                    v-else
                    :size="14"
                  />

                </button>

              </div>

            </template>

          </div>

        </div>

        <div
          v-if="filteredObjects.length === 0"
          class="empty-message"
        >

          No matching objects.

        </div>

      </template>

    </div>

    <footer class="panel-footer">

      {{ filteredObjects.length }} objects

      <span>

        {{ selectedIds.length }} selected

      </span>

    </footer>

  </aside>

</template>

<style scoped>

.scene-explorer {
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

.header-count {
  margin-left: auto;
  color: #22d3ee;
}

.search-container {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 10px;
  padding: 8px;
  border: 1px solid #334155;
  border-radius: 4px;
  background: #020617;
  color: #64748b;
}

.search-container input {
  width: 100%;
  min-width: 0;
  outline: none;
  background: transparent;
  color: #e2e8f0;
  font-size: 12px;
}

.clear-search {
  cursor: pointer;
  font-size: 16px;
}

.tree-content {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.tree-row {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  min-height: 30px;
  padding: 5px 10px;
  text-align: left;
}

.category-row {
  color: #cbd5e1;
  font-weight: 600;
  cursor: pointer;
}

.category-icon {
  color: #22d3ee;
}

.block-row {
  padding-left: 25px;
  color: #94a3b8;
  cursor: pointer;
}

.object-row {
  padding-left: 29px;
  font-size: 11px;
}

.container-row {
  padding-left: 43px;
}

.object-select {
  display: flex;
  align-items: center;
  gap: 7px;
  flex: 1;
  min-width: 0;
  cursor: pointer;
  text-align: left;
}

.object-select:disabled {
  cursor: default;
}

.tree-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tree-count {
  color: #64748b;
  font-family: monospace;
}

.tree-row:hover {
  background: #1e293b;
}

.tree-row.selected {
  background: #164e63;
  color: #67e8f9;
  box-shadow: inset 3px 0 #22d3ee;
}

.tree-row.hidden {
  opacity: 0.45;
}

.visibility-button {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  color: #94a3b8;
  cursor: pointer;
}

.visibility-button:hover {
  color: #22d3ee;
}

.empty-message {
  padding: 18px 12px;
  color: #64748b;
  text-align: center;
}

.panel-footer {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  border-top: 1px solid #334155;
  color: #64748b;
  font-size: 10px;
}

</style>
