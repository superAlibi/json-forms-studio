<script setup lang="ts">
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { useControlBinding } from "../../useControl"

defineOptions({ name: "NuxtUiBooleanControl" })

const props = defineProps({
  ...rendererProps<ControlElement>(),
})

const { control, handleChange } = useControlBinding(
  props as unknown as Record<string, unknown>,
)

function onToggle(value: boolean | "indeterminate") {
  handleChange(control.value.path, value === true)
}
</script>

<template>
  <div v-if="control.visible" class="w-full" data-testid="nuxt-boolean-control">
    <UCheckbox
      :model-value="control.data === true"
      :label="control.label"
      :disabled="!control.enabled"
      @update:model-value="onToggle"
    />
  </div>
</template>
