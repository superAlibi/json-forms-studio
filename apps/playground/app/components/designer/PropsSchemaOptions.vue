<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue"
import { Generate, type JsonSchema, type UISchemaElement } from "@jsonforms/core"
import { JsonForms } from "@jsonforms/vue"
import type { ControlNode, OptionsSlotProps } from "@jsonforms-studio/core"
import { nuxtUiRenderers } from "@jsonforms-studio/jsonforms-nuxt"
import {
  readOptionValue,
  type PropsJsonSchema,
} from "@jsonforms-studio/props-schema/options"

/**
 * Generic Advanced options panel: consumes `propsSchema` from the matched
 * defineRender / defineOptionsRender entry (injected on OptionsSlotProps).
 */
const props = defineProps<OptionsSlotProps>()

const control = computed(() =>
  props.uiSchema?.type === "Control" ? (props.uiSchema as ControlNode) : null,
)

const businessSchema = computed((): PropsJsonSchema | null => {
  const schema = props.propsSchema
  if (!schema || typeof schema !== "object") return null
  const properties = (schema as PropsJsonSchema).properties
  if (!properties || typeof properties !== "object") {
    return { type: "object", properties: {} }
  }
  return schema as PropsJsonSchema
})

const optionKeys = computed(() =>
  Object.keys(businessSchema.value?.properties ?? {}),
)

function seedOptionsData(): Record<string, unknown> {
  const schema = businessSchema.value
  if (!schema) return {}
  const options = (control.value?.options ?? {}) as Record<string, unknown>
  const data: Record<string, unknown> = {}
  for (const key of optionKeys.value) {
    const property = schema.properties[key]
    if (!property) continue
    data[key] = readOptionValue(options, key, property)
  }
  return data
}

function optionsSubsetEqual(
  a: Record<string, unknown>,
  b: Record<string, unknown>,
): boolean {
  for (const key of optionKeys.value) {
    if (a[key] !== b[key]) return false
  }
  return true
}

/** JSON Forms data bound to uiSchema.options (propsSchema keys only). */
const formData = ref<Record<string, unknown>>(seedOptionsData())

/** Ignore JsonForms @change while reseeding from the designer document. */
let reseeding = false

watch(
  () => [props.selection, props.propsSchema] as const,
  async () => {
    reseeding = true
    formData.value = seedOptionsData()
    await nextTick()
    reseeding = false
  },
)

/**
 * JSON Forms' bundled Ajv does not register draft 2020-12 meta-schema.
 * Feed a copy without `$schema` so compile succeeds.
 */
const jsonFormsSchema = computed(() => {
  const schema = businessSchema.value
  if (!schema) return { type: "object", properties: {} } as JsonSchema
  const { $schema: _meta, ...rest } = schema
  return rest as JsonSchema
})

const optionsUiSchema = computed(
  () => Generate.uiSchema(jsonFormsSchema.value) as UISchemaElement,
)

function onFormChange(event: { data?: Record<string, unknown> }) {
  if (reseeding || !businessSchema.value) return
  const path = props.selection
  if (!path || !control.value) return

  const nextData = event.data ?? {}
  if (optionsSubsetEqual(formData.value, nextData)) return

  formData.value = nextData

  const currentOptions = (control.value.options ?? {}) as Record<string, unknown>
  if (optionsSubsetEqual(currentOptions, nextData)) return

  const nextOptions: Record<string, unknown> = { ...currentOptions }
  for (const key of optionKeys.value) {
    const value = nextData[key]
    if (value === undefined) {
      delete nextOptions[key]
    } else {
      nextOptions[key] = value
    }
  }
  props.onUpdateControl(path, { options: nextOptions })
}
</script>

<template>
  <div
    class="w-full space-y-3"
    data-testid="props-schema-options"
    :data-has-props-schema="businessSchema ? 'true' : 'false'"
  >
    <JsonForms
      v-if="businessSchema"
      :data="formData"
      :schema="jsonFormsSchema"
      :uischema="optionsUiSchema"
      :renderers="nuxtUiRenderers"
      @change="onFormChange"
    />
  </div>
</template>
