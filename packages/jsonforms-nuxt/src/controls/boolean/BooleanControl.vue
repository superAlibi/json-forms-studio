<script lang="ts">
import { defineComponent } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { useControlBinding } from "../../useControl"

export default defineComponent({
  name: "NuxtUiBooleanControl",
  props: {
    ...rendererProps<ControlElement>(),
  },
  setup(props) {
    return useControlBinding(props as unknown as Record<string, unknown>)
  },
  methods: {
    onToggle(value: boolean | "indeterminate") {
      this.handleChange(this.control.path, value === true)
    },
  },
})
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
