<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue"
import type { DesignerDocument, PanelNode } from "@jfs/core"
import {
  DEFAULT_PREVIEW_TARGET_ID,
  defaultUiLibrary,
  frameworkLabel,
  frameworks,
  resolvePreviewTargetId,
  uiLibrariesFor,
  uiLibraryLabel,
  type PreviewFramework,
  type PreviewMountHandle,
  type PreviewTargetId,
  type PreviewUiLibrary,
} from "@jfs/preview-registry"
import { loadPreviewMount } from "../preview/loadPreviewMount"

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

const framework = ref<PreviewFramework>("vue")
const uiLibrary = ref<PreviewUiLibrary>("vanilla")
const mountError = ref<string | null>(null)
const mounting = ref(false)
const hostEl = ref<HTMLElement | null>(null)

const frameworkItems = computed(() =>
  frameworks().map((value) => ({
    label: frameworkLabel(value),
    value,
  })),
)

const uiLibraryItems = computed(() =>
  uiLibrariesFor(framework.value).map((value) => ({
    label: uiLibraryLabel(value),
    value,
  })),
)

const targetId = computed<PreviewTargetId | null>(() =>
  resolvePreviewTargetId(framework.value, uiLibrary.value),
)

const uischemaJson = computed(() =>
  JSON.stringify(props.panel ?? { type: "VerticalLayout", elements: [] }, null, 2),
)

const formData = ref<Record<string, unknown>>({})
let handle: PreviewMountHandle | null = null
let loadToken = 0

watch(
  () => props.doc.jsonSchema,
  () => {
    formData.value = {}
  },
  { deep: true },
)

watch(framework, (next) => {
  const allowed = uiLibrariesFor(next)
  if (!allowed.includes(uiLibrary.value)) {
    uiLibrary.value = defaultUiLibrary(next)
  }
})

function previewProps() {
  return {
    schema: (props.doc.jsonSchema ?? {}) as Record<string, unknown>,
    uischema: (props.panel ?? {
      type: "VerticalLayout",
      elements: [],
    }) as Record<string, unknown>,
    data: formData.value,
    onChange: (data: Record<string, unknown>) => {
      formData.value = data
    },
  }
}

async function remount() {
  const el = hostEl.value
  const id = targetId.value ?? DEFAULT_PREVIEW_TARGET_ID
  if (!el || previewTab.value !== "form") return

  const token = ++loadToken
  mounting.value = true
  mountError.value = null

  if (handle) {
    handle.destroy()
    handle = null
  }

  try {
    const mount = await loadPreviewMount(id)
    if (token !== loadToken) return
    handle = mount(el, previewProps())
  } catch (err) {
    if (token !== loadToken) return
    mountError.value =
      err instanceof Error ? err.message : "Failed to load preview runtime"
    handle = null
  } finally {
    if (token === loadToken) mounting.value = false
  }
}

watch(
  [previewTab, hostEl, targetId, () => props.panel, () => props.doc.jsonSchema],
  async ([tab]) => {
    if (tab !== "form") {
      if (handle) {
        handle.destroy()
        handle = null
      }
      return
    }
    await remount()
  },
  { flush: "post" },
)

watch(
  formData,
  () => {
    // External schema reload clears data; push into active mount if any.
    if (handle && previewTab.value === "form") {
      handle.update(previewProps())
    }
  },
  { deep: true },
)

onBeforeUnmount(() => {
  loadToken += 1
  handle?.destroy()
  handle = null
})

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

    <div
      v-if="previewTab === 'form'"
      class="flex flex-wrap items-end gap-3 pb-3 shrink-0"
      data-testid="preview-runtime-controls"
    >
      <div class="min-w-36">
        <p class="text-xs text-muted mb-1">Framework</p>
        <USelect
          v-model="framework"
          :items="frameworkItems"
          value-key="value"
          size="sm"
          data-testid="preview-framework"
        />
      </div>
      <div class="min-w-36">
        <p class="text-xs text-muted mb-1">UI library</p>
        <USelect
          v-model="uiLibrary"
          :items="uiLibraryItems"
          value-key="value"
          size="sm"
          data-testid="preview-ui-library"
        />
      </div>
      <UBadge
        v-if="targetId"
        color="neutral"
        variant="subtle"
        data-testid="preview-target-id"
      >
        {{ targetId }}
      </UBadge>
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
        <p v-if="mounting" class="text-xs text-muted">Loading preview runtime…</p>
        <p
          v-if="mountError"
          class="text-sm text-error"
          data-testid="preview-mount-error"
        >
          {{ mountError }}
        </p>
        <div
          ref="hostEl"
          class="jfs-preview-host min-h-24"
          data-testid="preview-host"
        />
      </div>
    </div>
  </section>
</template>
