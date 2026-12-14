<script setup lang="ts">
import { computed } from "vue"
import type { OptionsSlotProps } from "@jfs/core"

const props = defineProps<OptionsSlotProps>()

const optionKeys = computed(() => {
  const schema = props.propsSchema
  if (!schema || typeof schema !== "object") return [] as string[]
  const properties = (schema as { properties?: Record<string, unknown> })
    .properties
  return properties ? Object.keys(properties) : []
})

const currentOptions = computed(() => {
  const node = props.uiSchema
  if (!node || typeof node !== "object" || !("options" in node)) return null
  return (node as { options?: Record<string, unknown> }).options ?? null
})
</script>

<template>
  <div class="jfs-custom-slot" data-testid="custom-options-slot">
    <h2>Custom <code>options</code> child slot</h2>
    <p class="jfs-muted">
      Receives injected <code>propsSchema</code> from
      <code>defineOptionsRender</code>. Writes serializable fields to
      <code>uiSchema.options</code> only — no function props.
    </p>
    <p v-if="!uiSchema" class="jfs-muted">Select a Control on the canvas.</p>
    <template v-else>
      <h3>propsSchema keys</h3>
      <p v-if="!propsSchema" class="jfs-muted">
        No <code>propsSchema</code> on the matched entry.
      </p>
      <ul v-else>
        <li v-for="key in optionKeys" :key="key"><code>{{ key }}</code></li>
      </ul>
      <h3>Current <code>uiSchema.options</code></h3>
      <pre>{{ JSON.stringify(currentOptions, null, 2) }}</pre>
      <h3>Resolved jsonSchema</h3>
      <pre>{{ JSON.stringify(jsonSchema, null, 2) }}</pre>
    </template>
  </div>
</template>
