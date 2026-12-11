<script setup lang="ts">
import { markRaw } from "vue"
import { defineRender, rankWith, isSlot } from "@jfs/designer-nuxt-ui"
import type { Component } from "vue"
import VueDemoHost from "./VueDemoHost.vue"
import CustomLeftPalette from "./slots/CustomLeftPalette.vue"
import CustomRightInspector from "./slots/CustomRightInspector.vue"

const props = withDefaults(
  defineProps<{
    variant?: "minimal" | "custom-left" | "custom-right"
  }>(),
  { variant: "minimal" },
)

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
      : []
</script>

<template>
  <UApp>
    <div class="jfs-demo-frame jfs-demo-frame--tall">
      <VueDemoHost :renderers="renderers" />
    </div>
  </UApp>
</template>
