<script setup lang="ts">
import {
  classifyPropertyNode,
  translate,
  type SchemaPropertyNode,
} from "@jsonforms-studio/core"
import { setDragPayload, useTranslation } from "@jsonforms-studio/vue"

defineProps<{
  nodes: SchemaPropertyNode[]
  /** Global used scopes (all steps) → count */
  usedScopeCounts?: Map<string, number> | Record<string, number>
  depth?: number
}>()

const t = useTranslation()

function usageCount(
  counts: Map<string, number> | Record<string, number> | undefined,
  scope: string,
): number {
  if (!counts) return 0
  if (counts instanceof Map) return counts.get(scope) ?? 0
  return counts[scope] ?? 0
}

function onDragStart(event: DragEvent, node: SchemaPropertyNode) {
  if (!node.draggable) {
    event.preventDefault()
    return
  }
  setDragPayload(event, {
    kind: "palette-property",
    scope: node.scope,
    label: node.title,
    propertyKind: classifyPropertyNode(node),
  })
}

function typeIcon(node: SchemaPropertyNode) {
  if (!node.draggable) return "i-lucide-folder-tree"
  if (node.schemaType === "array") return "i-lucide-list"
  if (!node.leaf) return "i-lucide-box"
  return "i-lucide-grip-vertical"
}

function dragHint(node: SchemaPropertyNode) {
  if (!node.draggable) return t.value.browseOnly
  if (node.schemaType === "array") return t.value.dragHintArray
  if (!node.leaf) return t.value.dragHintObject
  return null
}
</script>

<template>
  <ul class="space-y-1" :style="{ paddingLeft: `${(depth ?? 0) * 0.75}rem` }">
    <li v-for="node in nodes" :key="node.scope">
      <div
        class="flex items-center gap-2 rounded-md border px-2 py-1.5 text-sm select-none"
        :class="
          !node.draggable
            ? 'cursor-default border-default bg-elevated/40 text-muted'
            : usageCount(usedScopeCounts, node.scope) > 0
              ? 'cursor-grab border-warning/40 bg-warning/5 hover:bg-warning/10'
              : 'cursor-grab border-default bg-default hover:bg-elevated'
        "
        :draggable="node.draggable"
        :data-testid="
          node.draggable ? `palette-property-${node.key}` : undefined
        "
        :data-property-kind="
          node.draggable ? classifyPropertyNode(node) : undefined
        "
        :data-used="
          node.draggable &&
          node.leaf &&
          usageCount(usedScopeCounts, node.scope) > 0
            ? 'true'
            : 'false'
        "
        @dragstart="onDragStart($event, node)"
      >
        <UIcon
          :name="typeIcon(node)"
          class="size-3.5 shrink-0 opacity-60 pointer-events-none"
        />
        <div class="min-w-0 flex-1 pointer-events-none">
          <p
            class="truncate font-medium"
            :class="
              node.leaf && usageCount(usedScopeCounts, node.scope) > 0
                ? 'text-muted'
                : 'text-default'
            "
          >
            {{ node.title || node.key }}
          </p>
          <p class="truncate text-[11px] text-muted">
            {{ node.schemaType || "unknown" }} · {{ node.scope
            }}<template v-if="dragHint(node)">
              · {{ dragHint(node) }}</template
            >
          </p>
        </div>
        <UBadge
          v-if="
            node.draggable &&
            node.leaf &&
            usageCount(usedScopeCounts, node.scope) > 0
          "
          color="warning"
          variant="subtle"
          size="sm"
          class="shrink-0"
        >
          {{
            translate(t, "usedCount", {
              count: usageCount(usedScopeCounts, node.scope),
            })
          }}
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
