<script setup lang="ts">
import { computed, ref } from "vue"
import {
  exportJsonFormsBundle,
  getActiveStep,
  type DesignerDocument,
} from "@jfs/core"
import { DesignerShell } from "@jfs/vue-nuxt-ui"
import { fileRefOptionsRenderer } from "./designer/fileRefOptionsRenderer"
import JsonFormsNuxtPreview from "./jsonforms/JsonFormsNuxtPreview.vue"
import { createFileRefSampleDocument, FILE_REF_SAMPLE_SCHEMA } from "./sampleSchema"

const renderers = [fileRefOptionsRenderer]
const doc = ref<DesignerDocument>(createFileRefSampleDocument())
const formData = ref<Record<string, unknown>>({})
const exported = ref("")

const activePanel = computed(() => getActiveStep(doc.value)?.panel)

const uischemaJson = computed(() =>
  JSON.stringify(activePanel.value ?? {}, null, 2),
)

const bundleJson = computed(() =>
  JSON.stringify(exportJsonFormsBundle(doc.value), null, 2),
)

/** Snapshot passed into the JSON Forms consumer. Updated live from the designer. */
const passedUiSchema = computed(() =>
  JSON.parse(JSON.stringify(activePanel.value ?? { type: "VerticalLayout", elements: [] })) as Record<
    string,
    unknown
  >,
)

function resetSample() {
  doc.value = createFileRefSampleDocument()
  formData.value = {}
  exported.value = ""
}

function exportBundle() {
  exported.value = bundleJson.value
}

function onFormChange(data: Record<string, unknown>) {
  formData.value = data
}
</script>

<template>
  <UApp>
    <div class="h-full min-h-0 flex flex-col" data-testid="playground-app">
      <header
        class="flex flex-wrap items-center justify-between gap-3 border-b border-default bg-default px-4 py-3"
      >
        <div>
          <p class="text-xs uppercase tracking-wide text-muted">
            Standalone playground
          </p>
          <h1 class="text-base font-semibold">file-ref · Nuxt UI chain</h1>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton
            size="sm"
            color="neutral"
            variant="outline"
            data-testid="reset-sample"
            @click="resetSample"
          >
            Load sample
          </UButton>
          <UButton
            size="sm"
            color="primary"
            data-testid="export-bundle"
            @click="exportBundle"
          >
            Export ui-schema bundle
          </UButton>
        </div>
      </header>

      <div class="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[minmax(0,1.4fr)_minmax(22rem,0.8fr)]">
        <section class="min-h-0 border-r border-default bg-default" data-testid="designer-pane">
          <DesignerShell v-model:document="doc" :renderers="renderers" />
        </section>

        <aside class="min-h-0 overflow-auto bg-default p-4 space-y-4" data-testid="preview-pane">
          <div>
            <h2 class="text-sm font-semibold">JSON Forms · Nuxt UI</h2>
            <p class="text-xs text-muted mt-1">
              Consumes the active step ui-schema. File upload stays in the browser.
            </p>
          </div>
          <JsonFormsNuxtPreview
            :schema="doc.jsonSchema"
            :uischema="passedUiSchema"
            :data="formData"
            @change="onFormChange"
          />
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-wide text-muted">
              Form data
            </h3>
            <pre
              class="mt-1 max-h-40 overflow-auto rounded-md border border-default bg-elevated/40 p-2 text-[11px]"
              data-testid="form-data"
            >{{ JSON.stringify(formData, null, 2) }}</pre>
          </div>
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-wide text-muted">
              Active ui-schema
            </h3>
            <pre
              class="mt-1 max-h-56 overflow-auto rounded-md border border-default bg-elevated/40 p-2 text-[11px]"
              data-testid="active-uischema"
            >{{ uischemaJson }}</pre>
          </div>
          <div v-if="exported">
            <h3 class="text-xs font-semibold uppercase tracking-wide text-muted">
              Exported bundle
            </h3>
            <pre
              class="mt-1 max-h-56 overflow-auto rounded-md border border-default bg-elevated/40 p-2 text-[11px]"
              data-testid="exported-bundle"
            >{{ exported }}</pre>
          </div>
          <p class="text-[11px] text-muted">
            Sample schema title: {{ FILE_REF_SAMPLE_SCHEMA.title }}
          </p>
        </aside>
      </div>
    </div>
  </UApp>
</template>
