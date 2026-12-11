<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue"
import VueDemoHost from "./VueDemoHost.vue"
import MultiFrameworkFormPreview from "../preview/MultiFrameworkFormPreview.vue"
import { attachPreviewSplit, type PreviewSplitHandle } from "./previewSplit"

const paneRef = ref<HTMLElement | null>(null)
let split: PreviewSplitHandle | null = null
let tries = 0

function bindSplit() {
  const pane = paneRef.value
  if (!pane) return
  const preview = pane.closest<HTMLElement>("[data-testid='designer-preview-slot']")
  const shell = pane.closest<HTMLElement>("[data-testid='vue-designer-shell']")
  if (!preview || !shell) {
    if (tries++ < 30) requestAnimationFrame(bindSplit)
    return
  }
  split?.destroy()
  split = attachPreviewSplit({
    container: shell,
    preview,
    scrollPane: pane,
    storageKey: "jfs-vue-preview-split",
    testId: "vue-preview-split",
  })
}

onMounted(() => {
  bindSplit()
})

onBeforeUnmount(() => {
  split?.destroy()
  split = null
})
</script>

<template>
  <div class="jfs-preview-island-root">
    <UApp>
      <div class="jfs-demo-frame jfs-demo-frame--tall jfs-demo-frame--preview-split">
        <VueDemoHost>
          <template #preview="{ doc, panel, stepLabel }">
            <div
              ref="paneRef"
              class="jfs-preview-island__pane"
              data-testid="vue-island-preview"
            >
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
        </VueDemoHost>
      </div>
    </UApp>
  </div>
</template>

<style scoped>
.jfs-preview-island-root {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.jfs-preview-island-root > :deep(*) {
  flex: 1 1 auto;
  min-height: 0;
  height: 100%;
}

.jfs-demo-frame--preview-split {
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}

.jfs-demo-frame--preview-split > :deep(*) {
  flex: 1 1 auto;
  min-height: 0;
  height: 100%;
}

.jfs-preview-island__pane {
  padding: 0.75rem 1rem 1rem;
  background: var(--ui-bg-muted, #fafafa);
  color: var(--ui-text, #3f3f46);
  color-scheme: inherit;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  overflow-x: auto;
  overscroll-behavior: contain;
  box-sizing: border-box;
}

.jfs-preview-island__note {
  margin: 0 0 0.75rem;
  font-size: 0.8125rem;
  color: var(--ui-text-muted, #52525b);
}
</style>
