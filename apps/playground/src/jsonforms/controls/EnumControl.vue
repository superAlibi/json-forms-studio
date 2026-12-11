<script lang="ts">
import { defineComponent } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { useControlBinding } from "../useControl"

export default defineComponent({
  name: "NuxtUiEnumControl",
  props: {
    ...rendererProps<ControlElement>(),
  },
  setup(props) {
    return useControlBinding(props as unknown as Record<string, unknown>)
  },
  computed: {
    items(): Array<{ label: string; value: string }> {
      const values = this.control?.schema?.enum
      if (!Array.isArray(values)) return []
      return values.map((value) => ({
        label: String(value),
        value: String(value),
      }))
    },
    selected(): string | undefined {
      const data = this.control?.data
      return data == null ? undefined : String(data)
    },
  },
  methods: {
    onSelect(value: unknown) {
      const next =
        value && typeof value === "object" && "value" in value
          ? String((value as { value: unknown }).value)
          : String(value ?? "")
      this.handleChange(this.control.path, next)
    },
  },
})
</script>

<template>
  <UFormField
    v-if="control.visible"
    :label="control.label"
    :required="control.required"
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
