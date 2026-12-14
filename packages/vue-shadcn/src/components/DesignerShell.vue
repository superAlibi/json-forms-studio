<script setup lang="ts">
/**
 * Skeleton shadcn-vue DesignerShell — delegates layout to `@jsonforms-studio/vue` uiless shell.
 * Replace pane slots with shadcn-vue primitives in a follow-up; use `cn` for classes.
 */
import type { Component } from "vue"
import {
  DesignerShell as HeadlessShell,
  type DesignerDocument,
  type DesignerRendererEntry,
  type MessageOverrides,
} from "@jsonforms-studio/vue"
import { cn } from "../cn"

const props = withDefaults(
  defineProps<{
    renderers?: DesignerRendererEntry<Component>[]
    document?: DesignerDocument
    locale?: string
    messages?: MessageOverrides
    class?: string
  }>(),
  { renderers: () => [] },
)

const emit = defineEmits<{
  "update:document": [DesignerDocument]
}>()

function onUpdateDocument(doc: DesignerDocument) {
  emit("update:document", doc)
}
</script>

<template>
  <HeadlessShell
    :class="cn('jfs-vue-shadcn', props.class)"
    :renderers="props.renderers"
    :document="props.document"
    :locale="props.locale"
    :messages="props.messages"
    data-jfs-skin="shadcn"
    @update:document="onUpdateDocument"
  >
    <template v-if="$slots.preview" #preview="slotProps">
      <slot name="preview" v-bind="slotProps" />
    </template>
  </HeadlessShell>
</template>
