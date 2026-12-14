<script setup lang="ts">
import type { PropertySlotProps } from "@jfs/core"

defineProps<PropertySlotProps>()
</script>

<template>
  <div class="jfs-custom-slot" data-testid="custom-property-slot">
    <h2>Custom <code>property</code> child slot</h2>
    <p class="jfs-muted">
      Default palette parent stays; only the property tree is replaced.
      Whole <code>palette</code> override would disable this child.
    </p>
    <p v-if="!hasSchema" class="jfs-muted">Load a schema to populate scopes.</p>
    <ul v-else>
      <li v-for="node in propertyTree" :key="node.scope ?? node.key">
        {{ node.title ?? node.key }}
        <code v-if="node.scope">{{ node.scope }}</code>
      </li>
    </ul>
  </div>
</template>
