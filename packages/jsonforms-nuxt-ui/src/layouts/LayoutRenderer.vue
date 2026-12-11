<script lang="ts">
import { defineComponent } from "vue"
import { DispatchRenderer, rendererProps, useJsonFormsLayout } from "@jsonforms/vue"
import type { Layout } from "@jsonforms/core"
import { cn } from "../cn"

export default defineComponent({
  name: "NuxtUiLayoutRenderer",
  components: { DispatchRenderer },
  props: {
    ...rendererProps<Layout>(),
  },
  setup(props) {
    return useJsonFormsLayout(props as never)
  },
  computed: {
    elements(): Layout["elements"] {
      return this.layout?.uischema?.elements ?? []
    },
    layoutClass(): string {
      return cn(
        "gap-3",
        this.layout?.uischema?.type === "HorizontalLayout"
          ? "flex flex-row flex-wrap"
          : "flex flex-col",
      )
    },
    groupLabel(): string {
      const label = (this.layout?.uischema as { label?: unknown } | undefined)
        ?.label
      return typeof label === "string" ? label : ""
    },
  },
})
</script>

<template>
  <fieldset
    v-if="layout.visible"
    class="w-full min-w-0 border-0 p-0 m-0"
    data-testid="nuxt-layout"
  >
    <legend v-if="groupLabel" class="text-sm font-medium mb-2">
      {{ groupLabel }}
    </legend>
    <div :class="layoutClass">
      <DispatchRenderer
        v-for="(element, index) in elements"
        :key="`${layout.path}-${index}`"
        :schema="layout.schema"
        :uischema="element"
        :path="layout.path"
        :enabled="layout.enabled"
        :renderers="layout.renderers"
        :cells="layout.cells"
      />
    </div>
  </fieldset>
</template>
