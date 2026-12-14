<script setup lang="ts">
import { computed, ref, watch } from "vue"
import {
  exportJsonFormsBundle,
  getActiveStep,
  type DesignerDocument,
} from "@jsonforms-studio/core"
import { DesignerShell } from "@jsonforms-studio/vue-nuxt"
import { setJsonFormsNuxtUiLocale } from "@jsonforms-studio/jsonforms-nuxt"
import { fileRefOptionsRenderer } from "./designer/fileRefOptionsRenderer"
import { usePlaygroundI18n } from "../i18n/usePlaygroundI18n"
import JsonFormsNuxtPreview from "./jsonforms/JsonFormsNuxtPreview.vue"
import {
  findPlaygroundSample,
  PLAYGROUND_SAMPLES,
  type PlaygroundSampleId,
} from "../sampleSchema"

const { locale, messages, setLocale } = usePlaygroundI18n()

watch(
  locale,
  (next) => {
    setJsonFormsNuxtUiLocale(next)
  },
  { immediate: true },
)

const renderers = [fileRefOptionsRenderer]
const activeSampleId = ref<PlaygroundSampleId>("file-ref")
const doc = ref<DesignerDocument>(findPlaygroundSample("file-ref").createDocument())
const formData = ref<Record<string, unknown>>(findPlaygroundSample("file-ref").initialData())
const exported = ref("")
/** Bumped on every sample load so the JSON Forms preview remounts with fresh data. */
const previewKey = ref(0)

const activePanel = computed(() => getActiveStep(doc.value)?.panel)

const activeSampleTitle = computed(() => {
  const title = doc.value.jsonSchema?.title
  return typeof title === "string" ? title : ""
})

const sampleLabels = computed<Record<PlaygroundSampleId, string>>(() => ({
  "file-ref": messages.value.sampleFileRef,
  object: messages.value.sampleObject,
  array: messages.value.sampleArray,
}))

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

/** Load a sample case: designer document, preview data, and export output reset together. */
function loadSample(id: PlaygroundSampleId = activeSampleId.value) {
  const sample = findPlaygroundSample(id)
  activeSampleId.value = sample.id
  doc.value = sample.createDocument()
  formData.value = sample.initialData()
  exported.value = ""
  previewKey.value += 1
}

function resetSample() {
  loadSample()
}

function exportBundle() {
  exported.value = bundleJson.value
}

function onFormChange(data: Record<string, unknown>) {
  formData.value = data
}

useHead(() => ({
  title: messages.value.pageTitle,
  htmlAttrs: { lang: locale.value === "zh" ? "zh-CN" : "en" },
}))
</script>

<template>
    <div
      class="h-full min-h-0 flex flex-col"
      data-testid="playground-app"
      :data-locale="locale"
      :data-sample="activeSampleId"
    >
      <header
        class="flex flex-wrap items-center justify-between gap-3 border-b border-default bg-default px-4 py-3"
      >
        <div>
          <p class="text-xs uppercase tracking-wide text-muted" data-testid="playground-eyebrow">
            {{ messages.eyebrow }}
          </p>
          <h1 class="text-base font-semibold" data-testid="playground-title">
            {{ messages.title }}
          </h1>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div
            class="inline-flex overflow-hidden rounded-md border border-default"
            role="group"
            :aria-label="messages.localeLabel"
            data-testid="playground-locale-switch"
          >
            <button
              type="button"
              class="px-2.5 py-1 text-xs font-semibold"
              :class="locale === 'en' ? 'bg-primary text-inverted' : 'bg-default text-default'"
              :aria-pressed="locale === 'en'"
              data-testid="playground-locale-en"
              @click="setLocale('en')"
            >
              English
            </button>
            <button
              type="button"
              class="border-l border-default px-2.5 py-1 text-xs font-semibold"
              :class="locale === 'zh' ? 'bg-primary text-inverted' : 'bg-default text-default'"
              :aria-pressed="locale === 'zh'"
              data-testid="playground-locale-zh"
              @click="setLocale('zh')"
            >
              中文
            </button>
          </div>
          <code class="text-[11px] text-muted" data-testid="playground-active-locale">
            locale={{ locale }}
          </code>
          <UButton
            size="sm"
            color="neutral"
            variant="outline"
            data-testid="reset-sample"
            @click="resetSample"
          >
            {{ messages.loadSample }}
          </UButton>
          <UButton
            size="sm"
            color="primary"
            data-testid="export-bundle"
            @click="exportBundle"
          >
            {{ messages.exportBundle }}
          </UButton>
        </div>
      </header>

      <div
        class="flex flex-wrap items-center gap-2 border-b border-default bg-default px-4 py-2"
        role="group"
        :aria-label="messages.samplesLabel"
        data-testid="playground-sample-switch"
      >
        <span class="text-xs font-semibold uppercase tracking-wide text-muted" data-testid="playground-samples-label">
          {{ messages.samplesLabel }}
        </span>
        <UButton
          v-for="sample in PLAYGROUND_SAMPLES"
          :key="sample.id"
          size="xs"
          :color="activeSampleId === sample.id ? 'primary' : 'neutral'"
          :variant="activeSampleId === sample.id ? 'solid' : 'outline'"
          :aria-pressed="activeSampleId === sample.id"
          :data-testid="`load-sample-${sample.id}`"
          @click="loadSample(sample.id)"
        >
          {{ sampleLabels[sample.id] }}
        </UButton>
      </div>

      <div class="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[minmax(0,1.4fr)_minmax(22rem,0.8fr)]">
        <section class="min-h-0 border-r border-default bg-default" data-testid="designer-pane">
          <DesignerShell
            v-model:document="doc"
            :renderers="renderers"
            :locale="locale"
          />
        </section>

        <aside class="min-h-0 overflow-auto bg-default p-4 space-y-4" data-testid="preview-pane">
          <div>
            <h2 class="text-sm font-semibold" data-testid="preview-title">
              {{ messages.previewTitle }}
            </h2>
            <p class="text-xs text-muted mt-1" data-testid="preview-hint">
              {{ messages.previewHint }}
            </p>
          </div>
          <JsonFormsNuxtPreview
            :key="previewKey"
            :schema="doc.jsonSchema"
            :uischema="passedUiSchema"
            :data="formData"
            @change="onFormChange"
          />
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-wide text-muted">
              {{ messages.formData }}
            </h3>
            <pre
              class="mt-1 max-h-40 overflow-auto rounded-md border border-default bg-elevated/40 p-2 text-[11px]"
              data-testid="form-data"
            >{{ JSON.stringify(formData, null, 2) }}</pre>
          </div>
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-wide text-muted">
              {{ messages.activeUiSchema }}
            </h3>
            <pre
              class="mt-1 max-h-56 overflow-auto rounded-md border border-default bg-elevated/40 p-2 text-[11px]"
              data-testid="active-uischema"
            >{{ uischemaJson }}</pre>
          </div>
          <div v-if="exported">
            <h3 class="text-xs font-semibold uppercase tracking-wide text-muted">
              {{ messages.exportedBundle }}
            </h3>
            <pre
              class="mt-1 max-h-56 overflow-auto rounded-md border border-default bg-elevated/40 p-2 text-[11px]"
              data-testid="exported-bundle"
            >{{ exported }}</pre>
          </div>
          <p class="text-[11px] text-muted" data-testid="sample-schema-title">
            {{ messages.sampleSchemaTitle }}: {{ activeSampleTitle }}
          </p>
        </aside>
      </div>
    </div>
</template>
