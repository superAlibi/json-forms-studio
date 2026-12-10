<script setup lang="ts">
import { DesignerShell } from "@jfs/designer-vue"
import MultiFrameworkFormPreview from "../preview/MultiFrameworkFormPreview.vue"
</script>

<template>
  <UApp>
    <div class="jfs-demo-frame jfs-demo-frame--tall">
      <DesignerShell>
        <template #preview="{ doc, panel, stepLabel }">
          <div class="jfs-preview-island__pane" data-testid="vue-island-preview">
            <p class="jfs-preview-island__note">
              Preview is nested in the Vue demo island (JSON Forms consumer). The
              designer package only edits ui-schema — it does not ship preview.
            </p>
            <MultiFrameworkFormPreview
              :doc="doc"
              :panel="panel"
              :step-label="stepLabel ?? 'Vue island preview'"
            />
          </div>
        </template>
      </DesignerShell>
    </div>
  </UApp>
</template>

<style scoped>
.jfs-preview-island__pane {
  padding: 0.75rem 1rem 1rem;
  background: #fafafa;
}

.jfs-preview-island__note {
  margin: 0 0 0.75rem;
  font-size: 0.8125rem;
  color: #52525b;
}
</style>
