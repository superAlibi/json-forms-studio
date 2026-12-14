<script lang="ts">
import { defineComponent } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { useControlBinding } from "../../useControl"

export default defineComponent({
  name: "NuxtUiStringControl",
  props: {
    ...rendererProps<ControlElement>(),
  },
  setup(props) {
    return useControlBinding(props as unknown as Record<string, unknown>)
  },
  computed: {
    textValue(): string {
      const data = this.control?.data
      return data == null ? "" : String(data)
    },
  },
  methods: {
    onInput(value: string | number) {
      this.handleChange(this.control.path, String(value))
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
