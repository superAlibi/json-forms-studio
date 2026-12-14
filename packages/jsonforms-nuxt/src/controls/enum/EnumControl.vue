<script setup lang="ts">
import { computed } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement, JsonSchema } from "@jsonforms/core"
import { listSchemaEnumOptions } from "../../enumOptions"
import { resolveEnumOptionLabel } from "../../i18n"
import { useControlBinding } from "../../useControl"

defineOptions({ name: "NuxtUiEnumControl" })

const props = defineProps({
  ...rendererProps<ControlElement>(),
})

const { control, handleChange } = useControlBinding(
  props as unknown as Record<string, unknown>,
)

const items = computed(() => {
  const schema = control.value?.schema as JsonSchema | undefined
  const enumTitles = (
    control.value?.uischema?.options as { enumTitles?: unknown } | undefined
  )?.enumTitles
  return listSchemaEnumOptions(schema, {
    enumTitles,
    translateLabel: resolveEnumOptionLabel,
  }).map((option) => ({
    label: option.label,
    value: String(option.value),
  }))
})

const selected = computed(() => {
  const data = control.value?.data
  return data == null ? undefined : String(data)
})

function onSelect(value: unknown) {
  const next =
    value && typeof value === "object" && "value" in value
      ? String((value as { value: unknown }).value)
      : String(value ?? "")
  const matched = items.value.find((item) => item.value === next)
  const schema = control.value?.schema as JsonSchema | undefined
  const options = listSchemaEnumOptions(schema, {
    enumTitles: (
      control.value?.uischema?.options as { enumTitles?: unknown } | undefined
    )?.enumTitles,
  })
  const raw = options.find((item) => String(item.value) === matched?.value)
  handleChange(
    control.value.path,
    raw ? raw.value : next === "" ? undefined : next,
  )
}
</script>

<template>
  <UFormField
    v-if="control.visible"
    :label="control.label"
    :required="control.required"
    :description="control.description"
    :error="control.errors || undefined"
    class="w-full"
    data-testid="nuxt-enum-control"
  >
    <USelect
      class="w-full"
      :model-value="selected"
      :items="items"
      value-key="value"
      :disabled="!control.enabled"
      @update:model-value="onSelect"
    />
  </UFormField>
</template>
