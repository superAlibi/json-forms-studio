<script setup lang="ts">
import type { SchemaPropertyNode } from "@jfs/core"
import { setDragPayload } from "../dnd"

defineProps<{
  nodes: SchemaPropertyNode[]
  depth?: number
}>()

function onDragStart(event: DragEvent, node: SchemaPropertyNode) {
  if (!node.leaf) {
    event.preventDefault()
    return
  }
  setDragPayload(event, {
    kind: "palette-property",
    scope: node.scope,
    label: node.title,
  })
}
</script>

<template>
  <ul class="space-y-1" :style="{ paddingLeft: `${(depth ?? 0) * 0.75}rem` }">
    <li v-for="node in nodes" :key="node.scope">
      <div
        class="flex items-center gap-2 rounded-md border border-default px-2 py-1.5 text-sm select-none"
        :class="
          node.leaf
            ? 'cursor-grab bg-default hover:bg-elevated'
            : 'cursor-default bg-elevated/40 text-muted'
        "
        :draggable="node.leaf"
        :data-testid="node.leaf ? `palette-property-${node.key}` : undefined"
        @dragstart="onDragStart($event, node)"
      >
        <UIcon
          :name="node.leaf ? 'i-lucide-grip-vertical' : 'i-lucide-folder-tree'"
          class="size-3.5 shrink-0 opacity-60 pointer-events-none"
        />
        <div class="min-w-0 flex-1 pointer-events-none">
          <p class="truncate font-medium text-default">
            {{ node.title || node.key }}
          </p>
          <p class="truncate text-[11px] text-muted">
            {{ node.schemaType || "unknown" }} · {{ node.scope }}
          </p>
        </div>
      </div>
      <PropertyTree
        v-if="node.children?.length"
        class="mt-1"
        :nodes="node.children"
        :depth="(depth ?? 0) + 1"
      />
    </li>
  </ul>
</template>
