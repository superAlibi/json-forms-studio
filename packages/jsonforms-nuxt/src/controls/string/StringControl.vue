<script setup lang="ts">
import { computed } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { useControlBinding } from "../../useControl"

defineOptions({ name: "NuxtUiStringControl" })

const props = defineProps({
  ...rendererProps<ControlElement>(),
})

const { control, handleChange } = useControlBinding(
  props as unknown as Record<string, unknown>,
)

const textValue = computed(() => {
  const data = control.value?.data
  return data == null ? "" : String(data)
})

function onInput(value: string | number) {
  handleChange(control.value.path, String(value))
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
    data-testid="nuxt-string-control"
  >
    <UInput
      class="w-full"
      :model-value="textValue"
      :disabled="!control.enabled"
      @update:model-value="onInput"
    />
  </UFormField>
</template>
