<script setup lang="ts">
import { computed } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { formatMessage, jsonFormsNuxtUiMessages } from "../../i18n"
import { useControlBinding } from "../../useControl"

defineOptions({ name: "NuxtUiUnknownControl" })

const props = defineProps({
  ...rendererProps<ControlElement>(),
})

const { control } = useControlBinding(
  props as unknown as Record<string, unknown>,
)

const unsupportedText = computed(() =>
  formatMessage(jsonFormsNuxtUiMessages.value.unsupportedControl, {
    path: String(control.value?.path ?? ""),
  }),
)
</script>

<template>
  <p v-if="control.visible" class="text-xs text-muted" data-testid="nuxt-unknown-control">
    {{ unsupportedText }}
  </p>
</template>
