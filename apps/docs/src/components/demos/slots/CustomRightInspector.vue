<script setup lang="ts">
import type { InspectorSlotProps } from "@jfs/core"

defineProps<InspectorSlotProps>()
</script>

<template>
  <aside
    class="jfs-custom-slot jfs-custom-slot--right"
    data-testid="custom-right-inspector"
  >
    <div>
      <h2>Custom right inspector</h2>
      <p class="jfs-muted">
        <code>defineRender</code> · <code>isSlot("inspector")</code> — receives
        selected <code>uiSchema</code> + resolved <code>jsonSchema</code> (plus
        hierarchy / available-property schema).
      </p>
    </div>

    <div>
      <h3>Selection type</h3>
      <p v-if="selectionType">
        <code>{{ selectionType }}</code>
        <span v-if="selection" class="jfs-muted"> · path {{ selection }}</span>
      </p>
      <p v-else class="jfs-muted">Nothing selected — click a node in the canvas.</p>
    </div>

    <div>
      <h3>uiSchema (selected node)</h3>
      <pre v-if="uiSchema">{{ JSON.stringify(uiSchema, null, 2) }}</pre>
      <p v-else class="jfs-muted">null until a canvas selection exists.</p>
    </div>

    <div>
      <h3>jsonSchema (resolved from scope)</h3>
      <pre v-if="jsonSchema">{{ JSON.stringify(jsonSchema, null, 2) }}</pre>
      <p v-else class="jfs-muted">
        Explicit <code>null</code> when not a Control or scope cannot resolve.
      </p>
    </div>

    <div>
      <h3>Hierarchy</h3>
      <ol v-if="selectionHierarchy.length">
        <li v-for="level in selectionHierarchy" :key="level.path">
          <strong>{{ level.kind }}</strong>
          · {{ level.type }}
          <span class="jfs-muted">{{ level.label }}</span>
          <code>{{ level.path }}</code>
        </li>
      </ol>
      <p v-else class="jfs-muted">Empty until a canvas selection exists.</p>
    </div>

    <div>
      <h3>Available properties schema</h3>
      <pre v-if="availablePropertiesSchema">{{
        JSON.stringify(availablePropertiesSchema, null, 2)
      }}</pre>
      <p v-else class="jfs-muted">No schema until a node is selected.</p>
    </div>
  </aside>
</template>
