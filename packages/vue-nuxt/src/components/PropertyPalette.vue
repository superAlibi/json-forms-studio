<script setup lang="ts">
import { computed, type Component } from "vue"
import type {
  ContainerNode,
  ContainerSlotProps,
  PaletteDndGuide,
  PaletteContainerInfo,
  PropertySlotProps,
  SchemaPropertyNode,
} from "@jsonforms-studio/core"
import { setDragPayload, useTranslation } from "@jsonforms-studio/vue"
import PropertyTree from "./PropertyTree.vue"

const props = defineProps<{
  propertyTree: SchemaPropertyNode[]
  hasSchema: boolean
  usedScopeCounts?: Map<string, number>
  containers?: readonly PaletteContainerInfo[]
  dnd?: PaletteDndGuide
  /** Nested `container` slot override (only when default palette is used). */
  containerRenderer?: Component | null
  /** Nested `property` slot override (only when default palette is used). */
  propertyRenderer?: Component | null
  containerSlotProps?: ContainerSlotProps
  propertySlotProps?: PropertySlotProps
}>()

const t = useTranslation()

const fallbackContainers = computed((): Array<{
  type: ContainerNode["type"]
  label: string
}> => [
  { type: "VerticalLayout", label: t.value.verticalLayout },
  { type: "HorizontalLayout", label: t.value.horizontalLayout },
  { type: "Group", label: t.value.group },
])

const containerItems = computed(() => {
  if (props.containers?.length) {
    return props.containers.map((c) => ({ type: c.type, label: c.label }))
  }
  return fallbackContainers.value
})

function onContainerDragStart(
  event: DragEvent,
  item: { type: ContainerNode["type"]; label: string },
) {
  setDragPayload(event, {
    kind: "palette-container",
    containerType: item.type,
    label: item.type === "Group" ? item.label : undefined,
  })
}
</script>

<template>
  <aside
    class="w-72 shrink-0 flex flex-col gap-5 p-4 overflow-y-auto border-r border-default"
    data-testid="palette-panel"
  >
    <component
      :is="containerRenderer"
      v-if="containerRenderer && containerSlotProps"
      v-bind="containerSlotProps"
      data-slot-override="container"
    />
    <div v-else data-testid="palette-containers-default">
      <h2 class="text-sm font-semibold mb-2">{{ t.containers }}</h2>
      <ul class="space-y-2">
        <li
          v-for="item in containerItems"
          :key="item.type"
          class="rounded-md border border-default px-3 py-2 text-sm cursor-grab bg-default hover:bg-elevated select-none"
          draggable="true"
          :data-testid="`palette-container-${item.type}`"
          @dragstart="onContainerDragStart($event, item)"
        >
          <span class="font-medium pointer-events-none">{{ item.label }}</span>
          <span class="ml-2 text-xs text-muted pointer-events-none">{{
            item.type
          }}</span>
        </li>
      </ul>
    </div>

    <component
      :is="propertyRenderer"
      v-if="propertyRenderer && propertySlotProps"
      class="flex-1 min-h-0"
      v-bind="propertySlotProps"
      data-slot-override="property"
    />
    <div v-else class="flex-1 min-h-0" data-testid="palette-properties-default">
      <div class="flex items-center justify-between gap-2 mb-2">
        <h2 class="text-sm font-semibold">{{ t.properties }}</h2>
        <span class="text-[11px] text-muted">{{ t.usedInAnyStep }}</span>
      </div>
      <div
        v-if="!hasSchema"
        class="rounded-md border border-dashed border-default px-3 py-6 text-center text-sm text-muted"
      >
        {{ t.importSchemaEmpty }}
      </div>
      <PropertyTree
        v-else-if="propertyTree.length"
        :nodes="propertyTree"
        :used-scope-counts="usedScopeCounts"
      />
      <div
        v-else
        class="rounded-md border border-dashed border-default px-3 py-6 text-center text-sm text-muted"
      >
        {{ t.schemaNoProperties }}
      </div>
    </div>
  </aside>
</template>
