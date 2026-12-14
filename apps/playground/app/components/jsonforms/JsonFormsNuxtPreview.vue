<script setup lang="ts">
import { JsonForms } from "@jsonforms/vue"
import type { JsonSchema, UISchemaElement } from "@jsonforms/core"
import { nuxtUiRenderers } from "@jsonforms-studio/jsonforms-nuxt"

defineProps<{
  schema: Record<string, unknown>
  uischema: Record<string, unknown>
  data: Record<string, unknown>
}>()

const emit = defineEmits<{
  change: [data: Record<string, unknown>]
}>()

function onChange(event: { data: Record<string, unknown> }) {
  emit("change", event.data ?? {})
}
</script>

<template>
  <div data-testid="jsonforms-nuxt-preview">
    <JsonForms
      :data="data"
      :schema="schema as JsonSchema"
      :uischema="uischema as unknown as UISchemaElement"
      :renderers="nuxtUiRenderers"
      @change="onChange"
    />
  </div>
</template>
