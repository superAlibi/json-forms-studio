<script lang="ts">
import { defineComponent } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { useControlBinding } from "../../useControl"

export default defineComponent({
  name: "NuxtUiNumberControl",
  props: {
    ...rendererProps<ControlElement>(),
  },
  setup(props) {
    return useControlBinding(props as unknown as Record<string, unknown>)
  },
  computed: {
    numberValue(): number | undefined {
      const data = this.control?.data
      return typeof data === "number" ? data : undefined
    },
  },
  methods: {
    onInput(value: string | number) {
      if (value === "" || value == null) {
        this.handleChange(this.control.path, undefined)
        return
      }
      const parsed = typeof value === "number" ? value : Number(value)
      this.handleChange(
        this.control.path,
        Number.isFinite(parsed) ? parsed : undefined,
      )
    },
  },
})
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
