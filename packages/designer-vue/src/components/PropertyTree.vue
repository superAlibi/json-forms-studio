<script setup lang="ts">
import type { SchemaPropertyNode } from "@jfs/core"
import { setDragPayload } from "../dnd"

defineProps<{
  nodes: SchemaPropertyNode[]
  /** Global used scopes (all steps) → count */
  usedScopeCounts?: Map<string, number> | Record<string, number>
  depth?: number
}>()

function usageCount(
  counts: Map<string, number> | Record<string, number> | undefined,
  scope: string,
): number {
  if (!counts) return 0
  if (counts instanceof Map) return counts.get(scope) ?? 0
  return counts[scope] ?? 0
}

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
        class="flex items-center gap-2 rounded-md border px-2 py-1.5 text-sm select-none"
        :class="
          !node.leaf
            ? 'cursor-default border-default bg-elevated/40 text-muted'
            : usageCount(usedScopeCounts, node.scope) > 0
              ? 'cursor-grab border-warning/40 bg-warning/5 hover:bg-warning/10'
              : 'cursor-grab border-default bg-default hover:bg-elevated'
        "
        :draggable="node.leaf"
        :data-testid="node.leaf ? `palette-property-${node.key}` : undefined"
        :data-used="
          node.leaf && usageCount(usedScopeCounts, node.scope) > 0
            ? 'true'
            : 'false'
        "
        @dragstart="onDragStart($event, node)"
      >
        <UIcon
          :name="node.leaf ? 'i-lucide-grip-vertical' : 'i-lucide-folder-tree'"
          class="size-3.5 shrink-0 opacity-60 pointer-events-none"
        />
        <div class="min-w-0 flex-1 pointer-events-none">
          <p
            class="truncate font-medium"
            :class="
              usageCount(usedScopeCounts, node.scope) > 0
                ? 'text-muted'
                : 'text-default'
            "
          >
            {{ node.title || node.key }}
          </p>
          <p class="truncate text-[11px] text-muted">
            {{ node.schemaType || "unknown" }} · {{ node.scope }}
          </p>
        </div>
        <UBadge
          v-if="node.leaf && usageCount(usedScopeCounts, node.scope) > 0"
          color="warning"
          variant="subtle"
          size="sm"
          class="shrink-0"
        >
          Used ×{{ usageCount(usedScopeCounts, node.scope) }}
        </UBadge>
      </div>
      <PropertyTree
        v-if="node.children?.length"
        class="mt-1"
        :nodes="node.children"
        :used-scope-counts="usedScopeCounts"
        :depth="(depth ?? 0) + 1"
      />
    </li>
  </ul>
</template>
