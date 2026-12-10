<script setup lang="ts">
import { DesignerShell } from "@jfs/designer-vue"
import MultiFrameworkFormPreview from "./preview/MultiFrameworkFormPreview.vue"
</script>

<template>
  <UApp>
    <DesignerShell>
      <template #preview="slotProps">
        <div class="px-4 py-3">
          <MultiFrameworkFormPreview
            :doc="slotProps.doc"
            :panel="slotProps.panel"
            :step-label="slotProps.stepLabel"
          />
        </div>
      </template>
    </DesignerShell>
  </UApp>
</template>
