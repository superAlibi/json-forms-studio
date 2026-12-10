<script setup lang="ts">
import { computed } from "vue"
import { JsonForms } from "@jsonforms/vue"
import type {
  JsonSchema,
  UISchemaElement,
  JsonFormsRendererRegistryEntry,
} from "@jsonforms/core"

const props = defineProps<{
  schema: Record<string, unknown>
  uischema: Record<string, unknown>
  data: Record<string, unknown>
  renderers: JsonFormsRendererRegistryEntry[]
}>()

const emit = defineEmits<{
  change: [data: Record<string, unknown>]
}>()

const schema = computed(() => props.schema as JsonSchema)
const uischema = computed(
  () => props.uischema as unknown as UISchemaElement,
)

function onChange(event: { data: Record<string, unknown> }) {
  emit("change", event.data)
}
</script>

<template>
  <JsonForms
    :data="data"
    :schema="schema"
    :uischema="uischema"
    :renderers="renderers"
    @change="onChange"
  />
</template>
