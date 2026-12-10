<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { JsonForms } from "@jsonforms/vue"
import { vanillaRenderers } from "@jsonforms/vue-vanilla"
import "@jsonforms/vue-vanilla/vanilla.css"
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

const renderers = Object.freeze([...vanillaRenderers])

const uischemaJson = computed(() =>
  JSON.stringify(props.panel ?? { type: "VerticalLayout", elements: [] }, null, 2),
)

const formData = ref<Record<string, unknown>>({})

watch(
  () => props.doc.jsonSchema,
  () => {
    formData.value = {}
  },
  { deep: true },
)

function onFormChange(event: { data: Record<string, unknown> }) {
  formData.value = event.data
}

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
    class="border-t border-default bg-elevated/30 flex flex-col min-h-48 max-h-72"
    data-testid="preview-pane"
  >
    <div class="flex items-center justify-between gap-2 px-3 py-2 border-b border-default">
      <div class="flex items-center gap-3 min-w-0">
        <UTabs v-model="previewTab" :items="previewTabs" :content="false" size="xs" />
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

    <div class="flex-1 min-h-0 overflow-auto p-3">
      <pre
        v-if="previewTab === 'json'"
        class="text-xs font-mono whitespace-pre-wrap break-all text-default"
        data-testid="uischema-json"
      >{{ uischemaJson }}</pre>

      <div v-else class="space-y-3" data-testid="form-preview">
        <p
          v-if="!doc.jsonSchema || Object.keys(doc.jsonSchema).length === 0"
          class="text-sm text-muted"
        >
          Load a json-schema (Sample schema) to preview the form.
        </p>
        <div
          v-else
          class="rounded-md border border-default bg-default p-3 jsonforms-preview"
        >
          <JsonForms
            :data="formData"
            :schema="doc.jsonSchema"
            :uischema="panel ?? { type: 'VerticalLayout', elements: [] }"
            :renderers="renderers"
            @change="onFormChange"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.jsonforms-preview :deep(input),
.jsonforms-preview :deep(select),
.jsonforms-preview :deep(textarea) {
  border: 1px solid var(--ui-border, #d4d4d8);
  border-radius: 0.375rem;
  padding: 0.35rem 0.5rem;
  width: 100%;
  max-width: 28rem;
  background: var(--ui-bg, #fff);
}
.jsonforms-preview :deep(label) {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}
.jsonforms-preview :deep(.vertical-layout),
.jsonforms-preview :deep(.group) {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.jsonforms-preview :deep(.horizontal-layout) {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: flex-start;
}
.jsonforms-preview :deep(.horizontal-layout-item) {
  flex: 1 1 12rem;
  min-width: 0;
}
.jsonforms-preview :deep(.horizontal-layout-item input),
.jsonforms-preview :deep(.horizontal-layout-item select),
.jsonforms-preview :deep(.horizontal-layout-item textarea) {
  max-width: 100%;
}
</style>
