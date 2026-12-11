<script lang="ts">
import { defineComponent } from "vue"
import { rendererProps, DispatchRenderer } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { playgroundMessages } from "../../../i18n/locale"
import { useControlBinding } from "../useControl"

/** Minimal array renderer so object-array schemas still show something. */
export default defineComponent({
  name: "NuxtUiArrayControl",
  components: { DispatchRenderer },
  props: {
    ...rendererProps<ControlElement>(),
  },
  setup(props) {
    return useControlBinding(props as unknown as Record<string, unknown>)
  },
  computed: {
    items(): unknown[] {
      return Array.isArray(this.control?.data) ? this.control.data : []
    },
    addItemLabel(): string {
      return playgroundMessages.value.addItem
    },
  },
  methods: {
    addItem() {
      const next = [...this.items, ""]
      this.handleChange(this.control.path, next)
    },
  },
})
</script>

<template>
  <div v-if="control.visible" class="w-full space-y-2" data-testid="nuxt-array-control">
    <p class="text-sm font-medium">{{ control.label }}</p>
    <div
      v-for="(_item, index) in items"
      :key="index"
      class="rounded-md border border-default p-2"
    >
      <DispatchRenderer
        :schema="control.schema"
        :uischema="control.uischema"
        :path="`${control.path}.${index}`"
        :enabled="control.enabled"
        :renderers="control.renderers"
        :cells="control.cells"
      />
    </div>
    <UButton size="xs" color="neutral" variant="soft" @click="addItem">
      {{ addItemLabel }}
    </UButton>
  </div>
</template>
