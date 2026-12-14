<script lang="ts">
import { defineComponent } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement, JsonSchema } from "@jsonforms/core"
import { listSchemaEnumOptions } from "../../enumOptions"
import { resolveEnumOptionLabel } from "../../i18n"
import { useControlBinding } from "../../useControl"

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
      const schema = this.control?.schema as JsonSchema | undefined
      const enumTitles = (
        this.control?.uischema?.options as { enumTitles?: unknown } | undefined
      )?.enumTitles
      return listSchemaEnumOptions(schema, {
        enumTitles,
        translateLabel: resolveEnumOptionLabel,
      }).map((option) => ({
        label: option.label,
        value: String(option.value),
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
      // Restore boolean / number consts when the schema uses non-string enums.
      const matched = this.items.find((item) => item.value === next)
      const schema = this.control?.schema as JsonSchema | undefined
      const options = listSchemaEnumOptions(schema, {
        enumTitles: (
          this.control?.uischema?.options as { enumTitles?: unknown } | undefined
        )?.enumTitles,
      })
      const raw = options.find((item) => String(item.value) === matched?.value)
      this.handleChange(
        this.control.path,
        raw ? raw.value : next === "" ? undefined : next,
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
