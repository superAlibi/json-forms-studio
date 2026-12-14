<script lang="ts">
import { defineComponent } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { formatMessage, jsonFormsNuxtUiMessages } from "../../i18n"
import { useControlBinding } from "../../useControl"

export default defineComponent({
  name: "NuxtUiUnknownControl",
  props: {
    ...rendererProps<ControlElement>(),
  },
  setup(props) {
    return useControlBinding(props as unknown as Record<string, unknown>)
  },
  computed: {
    unsupportedText(): string {
      return formatMessage(jsonFormsNuxtUiMessages.value.unsupportedControl, {
        path: String(this.control?.path ?? ""),
      })
    },
  },
})
</script>

<template>
  <p v-if="control.visible" class="text-xs text-muted" data-testid="nuxt-unknown-control">
    {{ unsupportedText }}
  </p>
</template>
