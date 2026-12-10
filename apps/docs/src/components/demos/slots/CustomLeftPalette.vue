<script setup lang="ts">
import type { PaletteSlotProps } from "@jfs/core"

defineProps<PaletteSlotProps>()
</script>

<template>
  <aside class="jfs-custom-slot" data-testid="custom-left-palette">
    <div>
      <h2>Custom left palette</h2>
      <p class="jfs-muted">
        <code>defineRender</code> · <code>isSlot("palette")</code> — receives
        original json-schema, containers, and DnD rules. Designer packages only
        edit ui-schema.
      </p>
    </div>

    <div>
      <h3>Containers</h3>
      <ul>
        <li v-for="c in containers" :key="c.type">
          <strong>{{ c.label }}</strong>
          (<code>{{ c.type }}</code>) · drop:
          {{ c.dropTargets.join(", ") }}
        </li>
      </ul>
    </div>

    <div>
      <h3>DnD guide</h3>
      <p>{{ dnd.summary }}</p>
      <ul>
        <li v-for="(rule, i) in dnd.rules" :key="i">{{ rule }}</li>
      </ul>
      <p class="jfs-muted">
        MIME <code>{{ dnd.mimeType }}</code> · kinds
        <code>{{ dnd.dragPayloadKinds.join(" | ") }}</code>
      </p>
    </div>

    <div>
      <h3>Original json-schema</h3>
      <pre>{{ JSON.stringify(jsonSchema, null, 2) }}</pre>
    </div>

    <div>
      <h3>Property tree</h3>
      <p v-if="!hasSchema" class="jfs-muted">Load a schema to populate scopes.</p>
      <ul v-else>
        <li v-for="node in propertyTree" :key="node.scope ?? node.key">
          {{ node.title ?? node.key }}
          <code v-if="node.scope">{{ node.scope }}</code>
          <span
            v-if="node.scope && usedScopeCounts.get(node.scope)"
            class="jfs-muted"
          >
            · used ×{{ usedScopeCounts.get(node.scope) }}
          </span>
        </li>
      </ul>
    </div>
  </aside>
</template>
