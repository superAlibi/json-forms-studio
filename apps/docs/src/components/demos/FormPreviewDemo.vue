<script setup lang="ts">
import { ref } from "vue"
import {
  createEmptyDocument,
  setJsonSchema,
  addControl,
  type DesignerDocument,
  type PanelNode,
} from "@jsonforms-studio/core"
import MultiFrameworkFormPreview from "../preview/MultiFrameworkFormPreview.vue"

const SAMPLE = {
  type: "object",
  title: "Person",
  properties: {
    name: { type: "string", title: "Full name" },
    email: { type: "string", title: "Email", format: "email" },
    age: { type: "integer", title: "Age" },
  },
  required: ["name"],
}

let seed = createEmptyDocument()
seed = setJsonSchema(seed, SAMPLE).doc
seed = addControl(seed, "#/properties/name", { label: "Full name" }).doc
seed = addControl(seed, "#/properties/email", { label: "Email" }).doc
seed = addControl(seed, "#/properties/age", { label: "Age" }).doc

const doc = ref<DesignerDocument>(seed)
const panel = ref<PanelNode | undefined>(seed.steps[0]?.panel)
</script>

<template>
  <div class="jfs-demo-frame">
    <div class="jfs-form-preview-pad">
      <MultiFrameworkFormPreview
        :doc="doc"
        :panel="panel"
        step-label="Preview demo"
      />
    </div>
  </div>
</template>

<style scoped>
.jfs-form-preview-pad {
  padding: 1rem 1.25rem;
  height: 100%;
  box-sizing: border-box;
  background: var(--ui-bg-muted, #fafafa);
  color: var(--ui-text, #3f3f46);
}
</style>
