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
    class="flex flex-col min-h-0 h-full bg-transparent"
    data-testid="preview-pane"
  >
    <div class="flex items-center justify-between gap-2 pb-3 shrink-0">
      <div class="flex items-center gap-3 min-w-0">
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

      <div v-else class="space-y-3" data-testid="form-preview">
        <p
          v-if="!doc.jsonSchema || Object.keys(doc.jsonSchema).length === 0"
          class="text-sm text-muted"
        >
          Load a json-schema (Sample schema) to preview the form.
        </p>
        <div v-else class="jsonforms-preview">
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
/*
  Designer theme over @jsonforms/vue-vanilla.
  vanilla.css is structural only; Tailwind/Nuxt preflight further strips
  native button chrome — especially painful for ArrayList (+ / ↑↓🗙).
*/
.jsonforms-preview :deep(.control) {
  gap: 0.25rem;
}

.jsonforms-preview :deep(input),
.jsonforms-preview :deep(select),
.jsonforms-preview :deep(textarea) {
  border: 1px solid var(--ui-border, #d4d4d8);
  border-radius: 0.375rem;
  padding: 0.35rem 0.5rem;
  width: 100%;
  max-width: 36rem;
  background: var(--ui-bg, #fff);
}

.jsonforms-preview :deep(.control > .label),
.jsonforms-preview :deep(label.label) {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  color: var(--ui-text-highlighted, var(--ui-text, #18181b));
}

.jsonforms-preview :deep(.error) {
  color: var(--ui-error, #dc2626);
  font-size: 0.75rem;
  font-weight: 500;
  min-height: 0;
  margin-top: 0.15rem;
}

.jsonforms-preview :deep(.group-label) {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ui-text-highlighted, #18181b);
  padding: 0 0.25rem;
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

/* —— ArrayList (vue-vanilla ArrayListRenderer) —— */
.jsonforms-preview :deep(.array-list) {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 0;
  padding: 0.75rem;
  border: 1px solid var(--ui-border, #d4d4d8);
  border-radius: 0.5rem;
  background: var(--ui-bg-elevated, color-mix(in oklab, var(--ui-bg, #fff) 92%, #000 8%));
  min-width: 0;
}

/* Our generic label { display:block } was stacking the + above the title. */
.jsonforms-preview :deep(.array-list-legend) {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
  width: auto;
  max-width: 100%;
  padding: 0 0.15rem;
  margin-bottom: 0.15rem;
}

.jsonforms-preview :deep(.array-list-label) {
  display: inline;
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ui-text-highlighted, #18181b);
  order: 1;
}

.jsonforms-preview :deep(.array-list-add) {
  order: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: 2rem;
  min-height: 2rem;
  padding: 0;
  margin: 0;
  border: 1px solid var(--ui-border, #d4d4d8);
  border-radius: 0.375rem;
  background: var(--ui-bg, #fff);
  color: var(--ui-text, #18181b);
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
}

.jsonforms-preview :deep(.array-list-add:hover:not(:disabled)) {
  background: color-mix(in oklab, var(--ui-bg, #fff) 90%, var(--ui-primary, #10b981) 10%);
}

.jsonforms-preview :deep(.array-list-add:disabled) {
  opacity: 0.45;
  cursor: not-allowed;
}

.jsonforms-preview :deep(.array-list-item-wrapper) {
  min-width: 0;
}

.jsonforms-preview :deep(.array-list-item) {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border: 1px solid var(--ui-border, #d4d4d8);
  border-radius: 0.5rem;
  background: var(--ui-bg, #fff);
  overflow: hidden;
}

.jsonforms-preview :deep(.array-list-item-toolbar) {
  cursor: pointer;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 0.35rem;
  margin: 0;
  padding: 0.35rem 0.5rem;
  min-height: 2.5rem;
  border-bottom: 1px solid var(--ui-border, #d4d4d8);
  background: color-mix(in oklab, var(--ui-bg, #fff) 94%, #000 6%);
}

.jsonforms-preview :deep(.array-list-item-label) {
  flex: 1;
  min-width: 0;
  background: transparent;
  height: auto;
  line-height: 1.35;
  padding: 0.15rem 0.35rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ui-text, #18181b);
}

.jsonforms-preview :deep(.array-list-item-label:empty::before) {
  content: "Item";
  color: var(--ui-text-muted, #71717a);
  font-weight: 500;
}

.jsonforms-preview :deep(.array-list-item-toolbar > button) {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  min-width: 2rem;
  min-height: 2rem;
  padding: 0.2rem;
  margin: 0;
  border: 1px solid var(--ui-border, #d4d4d8);
  border-radius: 0.375rem;
  background: var(--ui-bg, #fff);
  color: var(--ui-text, #18181b);
  font-size: 0.875rem;
  line-height: 1;
  cursor: pointer;
  user-select: none;
}

.jsonforms-preview :deep(.array-list-item-toolbar > button:hover:not(:disabled)) {
  background: color-mix(in oklab, var(--ui-bg, #fff) 92%, #000 8%);
}

.jsonforms-preview :deep(.array-list-item-toolbar > button:disabled) {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Preview: keep item bodies visible (vanilla collapses until toolbar click). */
.jsonforms-preview :deep(.array-list-item-content) {
  display: block;
  padding: 0.75rem;
}

.jsonforms-preview :deep(.array-list-no-data) {
  font-size: 0.8125rem;
  color: var(--ui-text-muted, #71717a);
  padding: 0.5rem 0.15rem;
}
</style>
