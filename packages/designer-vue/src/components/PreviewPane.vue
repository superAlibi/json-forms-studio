<script setup lang="ts">
import { computed, ref } from "vue"
import type { DesignerDocument, PanelNode } from "@jfs/core"

const props = defineProps<{
  doc: DesignerDocument
  panel: PanelNode | undefined
  stepLabel?: string
}>()

const previewTab = ref<"json" | "form">("json")
const previewTabs = [
  { label: "UI Schema JSON", value: "json" },
  { label: "Form preview", value: "form" },
]

const uischemaJson = computed(() =>
  JSON.stringify(props.panel ?? { type: "VerticalLayout", elements: [] }, null, 2),
)

const hasSchema = computed(
  () =>
    !!props.doc.jsonSchema && Object.keys(props.doc.jsonSchema).length > 0,
)

async function copyJson() {
  try {
    await navigator.clipboard.writeText(uischemaJson.value)
  } catch {
    /* ignore */
  }
}
</script>

<template>
  <section
    class="flex flex-col min-h-0 h-full bg-transparent"
    data-testid="preview-pane"
  >
    <div class="flex items-center justify-between gap-2 pb-3 shrink-0">
      <div class="flex items-center gap-3 min-w-0 flex-wrap">
        <UTabs
          v-model="previewTab"
          :items="previewTabs"
          :content="false"
          size="xs"
        />
        <span class="text-xs text-muted truncate">
          {{ stepLabel ? `Step: ${stepLabel}` : "Active step" }}
        </span>
      </div>
      <UButton
        v-if="previewTab === 'json'"
        size="xs"
        color="neutral"
        variant="ghost"
        icon="i-lucide-copy"
        @click="copyJson"
      >
        Copy
      </UButton>
    </div>

    <div class="flex-1 min-h-0 overflow-auto rounded-md border border-default bg-default p-3">
      <pre
        v-if="previewTab === 'json'"
        class="text-xs font-mono whitespace-pre-wrap break-all text-default"
        data-testid="uischema-json"
      >{{ uischemaJson }}</pre>

      <div v-else class="space-y-3 min-h-0 h-full flex flex-col" data-testid="form-preview">
        <p
          v-if="!hasSchema"
          class="text-sm text-muted"
        >
          Load a json-schema (Sample schema) to preview the form.
        </p>
        <!--
          Form runtime is owned by the composition app (apps/playground),
          not by @jfs/designer-vue (ADR-0007).
        -->
        <slot
          v-else
          name="form-preview"
          :doc="doc"
          :panel="panel"
          :step-label="stepLabel"
        >
          <p class="text-sm text-muted" data-testid="form-preview-fallback">
            Form preview is provided by
            <code class="text-xs">apps/playground</code>
            (multi-framework host). This package only owns designer chrome.
          </p>
        </slot>
      </div>
    </div>
  </section>
</template>
