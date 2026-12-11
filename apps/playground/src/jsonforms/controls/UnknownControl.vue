<script lang="ts">
import { defineComponent } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { useControlBinding } from "../useControl"

export default defineComponent({
  name: "NuxtUiUnknownControl",
  props: {
    ...rendererProps<ControlElement>(),
  },
  setup(props) {
    return useControlBinding(props as unknown as Record<string, unknown>)
  },
})
</script>

<template>
  <p v-if="control.visible" class="text-xs text-muted" data-testid="nuxt-unknown-control">
    Unsupported control at {{ control.path }}
  </p>
</template>
