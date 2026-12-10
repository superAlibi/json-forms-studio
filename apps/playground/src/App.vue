<script setup lang="ts">
import { DesignerShell } from "@jfs/designer-vue"
import MultiFrameworkFormPreview from "./components/MultiFrameworkFormPreview.vue"
</script>

<template>
  <UApp>
    <DesignerShell>
      <template #form-preview="{ doc, panel, stepLabel }">
        <MultiFrameworkFormPreview
          :doc="doc"
          :panel="panel"
          :step-label="stepLabel"
        />
      </template>
    </DesignerShell>
  </UApp>
</template>
