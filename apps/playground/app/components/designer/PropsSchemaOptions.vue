<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue"
import { Generate, type JsonSchema, type UISchemaElement } from "@jsonforms/core"
import { JsonForms } from "@jsonforms/vue"
import type { ControlNode, OptionsSlotProps } from "@jfs/core"
import { nuxtUiRenderers } from "@jfs/jsonforms-nuxt"
import {
  readOptionValue,
  type PropsJsonSchema,
} from "@jfs/props-schema/options"

const props = defineProps<
  OptionsSlotProps & {
    /** Generated propsSchema (`propsToSchema` → Vite). */
    propsSchema: PropsJsonSchema
  }
>()

const control = computed(() =>
  props.uiSchema?.type === "Control" ? (props.uiSchema as ControlNode) : null,
)

const optionKeys = computed(() => Object.keys(props.propsSchema.properties ?? {}))

function seedOptionsData(): Record<string, unknown> {
  const options = (control.value?.options ?? {}) as Record<string, unknown>
  const data: Record<string, unknown> = {}
  for (const key of optionKeys.value) {
    const property = props.propsSchema.properties[key]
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
  () => props.selection,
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
  const { $schema: _meta, ...rest } = props.propsSchema
  return rest as JsonSchema
})

const optionsUiSchema = computed(
  () => Generate.uiSchema(jsonFormsSchema.value) as UISchemaElement,
)

function onFormChange(event: { data?: Record<string, unknown> }) {
  if (reseeding) return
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
  <div class="w-full space-y-3" data-testid="props-schema-options">
    <JsonForms
      :data="formData"
      :schema="jsonFormsSchema"
      :uischema="optionsUiSchema"
      :renderers="nuxtUiRenderers"
      @change="onFormChange"
    />
  </div>
</template>
