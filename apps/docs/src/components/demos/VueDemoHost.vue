<script setup lang="ts">
import { onMounted, ref } from "vue"
import {
  createEmptyDocument,
  exportJsonFormsBundle,
  parseDocument,
  serializeDocument,
  setJsonSchema,
  type DesignerDocument,
  type DesignerRendererEntry,
  type JsonSchema,
  type MessageOverrides,
} from "@jsonforms-studio/core"
import { DesignerShell } from "@jsonforms-studio/vue-nuxt"
import type { Component } from "vue"
import { cloneSampleSchema, DEMO_SAMPLE_SCHEMA } from "./sampleSchema"

const props = defineProps<{
  renderers?: DesignerRendererEntry<Component>[]
  /** Forwarded to DesignerShell (jse-style host locale). */
  locale?: string
  /** Forwarded to DesignerShell partial catalog overlay. */
  messages?: MessageOverrides
  /** Load the docs sample schema once on mount. */
  autoloadSample?: boolean
}>()

const toast = useToast()
const doc = ref<DesignerDocument>(createEmptyDocument())

const importOpen = ref(false)
const exportOpen = ref(false)
const importMode = ref<"schema" | "document">("schema")
const importText = ref("")
const exportIncludeCategorization = ref(false)

function loadSampleSchema() {
  const result = setJsonSchema(doc.value, cloneSampleSchema())
  doc.value = result.doc
  toast.add({ title: "Sample schema loaded", color: "success" })
}

function openImport(mode: "schema" | "document") {
  importMode.value = mode
  importText.value =
    mode === "schema"
      ? JSON.stringify(DEMO_SAMPLE_SCHEMA, null, 2)
      : serializeDocument(doc.value)
  importOpen.value = true
}

function applyImport() {
  if (importMode.value === "schema") {
    try {
      const schema = JSON.parse(importText.value) as JsonSchema
      if (!schema || typeof schema !== "object") throw new Error("not object")
      doc.value = setJsonSchema(doc.value, schema).doc
      toast.add({ title: "Schema imported", color: "success" })
      importOpen.value = false
    } catch {
      toast.add({ title: "Invalid schema JSON", color: "error" })
    }
    return
  }

  const parsed = parseDocument(importText.value)
  if (!parsed.doc) {
    toast.add({
      title: "Import failed",
      description: parsed.issues[0]?.message ?? "Invalid document",
      color: "error",
    })
    return
  }
  doc.value = parsed.doc
  if (parsed.issues.some((i) => i.code === "SCOPE_DANGLING")) {
    toast.add({
      title: "Imported with warnings",
      description: "Some scopes do not match the schema.",
      color: "warning",
    })
  } else {
    toast.add({ title: "Document imported", color: "success" })
  }
  importOpen.value = false
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function exportDesignerDocument() {
  downloadText("designer-document.json", serializeDocument(doc.value))
  toast.add({ title: "DesignerDocument exported", color: "success" })
  exportOpen.value = false
}

function exportFormsBundle() {
  const bundle = exportJsonFormsBundle(doc.value, {
    asCategorization: exportIncludeCategorization.value,
  })
  downloadText("jsonforms-bundle.json", JSON.stringify(bundle, null, 2))
  toast.add({ title: "JSON Forms bundle exported", color: "success" })
  exportOpen.value = false
}

onMounted(() => {
  if (props.autoloadSample) loadSampleSchema()
})

defineExpose({ loadSampleSchema })
</script>

<template>
  <div class="jfs-demo-host">
    <header class="jfs-demo-host__toolbar" data-testid="demo-app-toolbar">
      <div class="jfs-demo-host__brand">
        <p class="jfs-demo-host__meta">Demo app shell</p>
        <p class="jfs-demo-host__title">@jsonforms-studio/vue-nuxt · designer</p>
      </div>
      <div class="jfs-demo-host__actions">
        <UBadge color="primary" variant="subtle">v1</UBadge>
        <UButton
          color="neutral"
          variant="outline"
          size="sm"
          @click="loadSampleSchema"
        >
          Sample schema
        </UButton>
        <UButton
          color="neutral"
          variant="outline"
          size="sm"
          @click="openImport('schema')"
        >
          Import schema
        </UButton>
        <UButton
          color="neutral"
          variant="outline"
          size="sm"
          @click="openImport('document')"
        >
          Import document
        </UButton>
        <UButton color="primary" size="sm" @click="exportOpen = true">
          Export
        </UButton>
      </div>
    </header>

    <div class="jfs-demo-host__body">
      <DesignerShell
        v-model:document="doc"
        :renderers="props.renderers"
        :locale="props.locale"
        :messages="props.messages"
      >
        <template v-if="$slots.preview" #preview="slotProps">
          <slot name="preview" v-bind="slotProps" />
        </template>
      </DesignerShell>
    </div>

    <UModal v-model:open="importOpen">
      <template #content>
        <div class="p-4 space-y-3 w-[min(36rem,90vw)]">
          <h3 class="text-base font-semibold">
            {{
              importMode === "schema"
                ? "Import json-schema"
                : "Import DesignerDocument"
            }}
          </h3>
          <p class="text-sm text-muted">
            Paste JSON below. Schema import replaces the document schema only.
          </p>
          <textarea
            v-model="importText"
            class="w-full h-64 rounded-md border border-default bg-default p-2 font-mono text-xs"
            spellcheck="false"
          />
          <div class="flex justify-end gap-2">
            <UButton color="neutral" variant="ghost" @click="importOpen = false">
              Cancel
            </UButton>
            <UButton color="primary" @click="applyImport">Import</UButton>
          </div>
        </div>
      </template>
    </UModal>

    <UModal v-model:open="exportOpen">
      <template #content>
        <div class="p-4 space-y-4 w-[min(28rem,90vw)]">
          <h3 class="text-base font-semibold">Export</h3>
          <UCheckbox
            v-model="exportIncludeCategorization"
            label="Include Categorization mapping in Forms bundle"
          />
          <div class="flex flex-col gap-2">
            <UButton block color="primary" @click="exportDesignerDocument">
              Download DesignerDocument
            </UButton>
            <UButton
              block
              color="neutral"
              variant="outline"
              @click="exportFormsBundle"
            >
              Download JSON Forms bundle
            </UButton>
            <UButton
              block
              color="neutral"
              variant="ghost"
              @click="exportOpen = false"
            >
              Close
            </UButton>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>

<style scoped>
.jfs-demo-host {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  /* Colors from DemoAppLayout / Nuxt UI --ui-* (follow html.dark). */
}

.jfs-demo-host__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 0.65rem 1rem;
  flex-shrink: 0;
}

.jfs-demo-host__meta {
  margin: 0;
  font-size: 0.7rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.jfs-demo-host__title {
  margin: 0.1rem 0 0;
  font-size: 0.95rem;
  font-weight: 600;
}

.jfs-demo-host__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
}

.jfs-demo-host__body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.jfs-demo-host__body > * {
  flex: 1;
  min-height: 0;
}
</style>
