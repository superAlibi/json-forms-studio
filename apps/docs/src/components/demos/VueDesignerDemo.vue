<script setup lang="ts">
import { markRaw } from "vue"
import {
  defineOptionsRender,
  defineRender,
  isSlot,
  rankWith,
} from "@jsonforms-studio/vue-nuxt"
import type { Component } from "vue"
import type { JsonSchema } from "@jsonforms-studio/core"
import VueDemoHost from "./VueDemoHost.vue"
import CustomLeftPalette from "./slots/CustomLeftPalette.vue"
import CustomRightInspector from "./slots/CustomRightInspector.vue"
import CustomPropertyTree from "./slots/CustomPropertyTree.vue"
import CustomDesignArea from "./slots/CustomDesignArea.vue"
import CustomOptionsPanel from "./slots/CustomOptionsPanel.vue"

const props = withDefaults(
  defineProps<{
    variant?:
      | "minimal"
      | "custom-left"
      | "custom-right"
      | "custom-property"
      | "custom-design-area"
      | "custom-options"
  }>(),
  { variant: "minimal" },
)

/** Illustrative serializable propsSchema for the options-slot demo. */
const demoOptionsPropsSchema = {
  type: "object",
  properties: {
    maxUploads: { type: "integer", minimum: 1, maximum: 20, default: 1 },
    presentation: {
      type: "string",
      enum: ["card", "list"],
      default: "card",
    },
  },
} satisfies JsonSchema

const renderers =
  props.variant === "custom-left"
    ? [
        defineRender({
          name: "docs-custom-left",
          renderer: markRaw(CustomLeftPalette) as Component,
          tester: rankWith(10, isSlot("palette")),
        }),
      ]
    : props.variant === "custom-right"
      ? [
          defineRender({
            name: "docs-custom-right",
            renderer: markRaw(CustomRightInspector) as Component,
            tester: rankWith(10, isSlot("inspector")),
          }),
        ]
      : props.variant === "custom-property"
        ? [
            defineRender({
              name: "docs-custom-property",
              renderer: markRaw(CustomPropertyTree) as Component,
              tester: rankWith(10, isSlot("property")),
            }),
          ]
        : props.variant === "custom-design-area"
          ? [
              defineRender({
                name: "docs-custom-design-area",
                renderer: markRaw(CustomDesignArea) as Component,
                tester: rankWith(10, isSlot("designArea")),
              }),
            ]
          : props.variant === "custom-options"
            ? [
                defineOptionsRender({
                  name: "docs-custom-options",
                  renderer: markRaw(CustomOptionsPanel) as Component,
                  propsSchema: demoOptionsPropsSchema,
                  tester: rankWith(10, isSlot("options")),
                }),
              ]
            : []
</script>

<template>
  <UApp>
    <div class="jfs-demo-frame jfs-demo-frame--tall">
      <VueDemoHost :renderers="renderers" />
    </div>
  </UApp>
</template>
