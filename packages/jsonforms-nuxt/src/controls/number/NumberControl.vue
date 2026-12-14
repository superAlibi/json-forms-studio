<script setup lang="ts">
import { computed } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { useControlBinding } from "../../useControl"

defineOptions({ name: "NuxtUiNumberControl" })

const props = defineProps({
  ...rendererProps<ControlElement>(),
})

const { control, handleChange } = useControlBinding(
  props as unknown as Record<string, unknown>,
)

const numberValue = computed(() => {
  const data = control.value?.data
  return typeof data === "number" ? data : undefined
})

function onInput(value: string | number) {
  if (value === "" || value == null) {
    handleChange(control.value.path, undefined)
    return
  }
  const parsed = typeof value === "number" ? value : Number(value)
  handleChange(
    control.value.path,
    Number.isFinite(parsed) ? parsed : undefined,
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
    data-testid="nuxt-number-control"
  >
    <UInput
      class="w-full"
      type="number"
      :model-value="numberValue"
      :disabled="!control.enabled"
      @update:model-value="onInput"
    />
  </UFormField>
</template>
