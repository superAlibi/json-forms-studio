<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue"
import type { DesignerDocument, PanelNode } from "@jsonforms-studio/core"
import { loadPreviewMount } from "./registry"
import {
  PREVIEW_TARGETS,
  defaultUiLibrary,
  frameworkLabel,
  frameworks,
  resolvePreviewTargetId,
  uiLibrariesFor,
  uiLibraryLabel,
  type PreviewFramework,
  type PreviewMountHandle,
  type PreviewUiLibrary,
} from "./types"

const props = defineProps<{
  doc: DesignerDocument
  panel?: PanelNode
  stepLabel?: string
}>()

const framework = ref<PreviewFramework>("vue")
const uiLibrary = ref<PreviewUiLibrary>("vanilla")
const hostEl = ref<HTMLElement | null>(null)
const error = ref<string | null>(null)
const loading = ref(false)

let handle: PreviewMountHandle | null = null
let mountToken = 0

const availableUi = computed(() => uiLibrariesFor(framework.value))
const targetId = computed(() =>
  resolvePreviewTargetId(framework.value, uiLibrary.value),
)
const targetLabel = computed(() => {
  const id = targetId.value
  return PREVIEW_TARGETS.find((t) => t.id === id)?.label ?? "—"
})

const previewData = ref<Record<string, unknown>>({})

const schema = computed(
  () => props.doc.jsonSchema as Record<string, unknown>,
)
const uischema = computed(
  () =>
    (props.panel ?? {
      type: "VerticalLayout",
      elements: [],
    }) as unknown as Record<string, unknown>,
)

watch(
  () => props.doc.jsonSchema,
  () => {
    previewData.value = {}
  },
  { deep: true },
)

watch(framework, (next) => {
  const allowed = uiLibrariesFor(next)
  if (!allowed.includes(uiLibrary.value)) {
    uiLibrary.value = defaultUiLibrary(next)
  }
})

async function remount() {
  const el = hostEl.value
  const id = targetId.value
  if (!el || !id) return

  const token = ++mountToken
  handle?.destroy()
  handle = null
  error.value = null
  loading.value = true

  try {
    const mount = await loadPreviewMount(id)
    if (token !== mountToken) return
    handle = mount(el, {
      schema: schema.value,
      uischema: uischema.value,
      data: previewData.value,
      onChange: (data) => {
        previewData.value = data
      },
    })
  } catch (err) {
    if (token !== mountToken) return
    error.value = err instanceof Error ? err.message : String(err)
  } finally {
    if (token === mountToken) loading.value = false
  }
}

function updateMounted() {
  if (!handle) {
    void remount()
    return
  }
  handle.update({
    schema: schema.value,
    uischema: uischema.value,
    data: previewData.value,
    onChange: (data) => {
      previewData.value = data
    },
  })
}

watch([hostEl, targetId], () => {
  void remount()
})

watch([schema, uischema], () => updateMounted(), { deep: true })

onBeforeUnmount(() => {
  mountToken += 1
  handle?.destroy()
  handle = null
})
</script>

<template>
  <div class="jfs-pg-preview">
    <div class="jfs-pg-preview__toolbar">
      <label class="jfs-pg-preview__field">
        <span>Framework</span>
        <select v-model="framework">
          <option v-for="f in frameworks()" :key="f" :value="f">
            {{ frameworkLabel(f) }}
          </option>
        </select>
      </label>
      <label class="jfs-pg-preview__field">
        <span>UI library</span>
        <select v-model="uiLibrary">
          <option v-for="ui in availableUi" :key="ui" :value="ui">
            {{ uiLibraryLabel(ui) }}
          </option>
        </select>
      </label>
      <span class="jfs-pg-preview__meta">
        {{ targetLabel }}
        <template v-if="stepLabel"> · {{ stepLabel }}</template>
      </span>
    </div>

    <p v-if="loading" class="jfs-pg-preview__status">Loading preview…</p>
    <p v-else-if="error" class="jfs-pg-preview__error">{{ error }}</p>
    <div ref="hostEl" class="jfs-pg-preview__host" />
  </div>
</template>

<style scoped>
.jfs-pg-preview {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-height: 12rem;
  color: var(--ui-text, #3f3f46);
  color-scheme: inherit;
}

.jfs-pg-preview__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 0.75rem;
}

.jfs-pg-preview__field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--ui-text-muted, #52525b);
}

.jfs-pg-preview__field select {
  min-width: 8rem;
  border: 1px solid var(--ui-border-accented, #d4d4d8);
  border-radius: 0.375rem;
  padding: 0.35rem 0.5rem;
  background: var(--ui-bg, #fff);
  font-weight: 500;
  color: var(--ui-text-highlighted, #18181b);
}

.jfs-pg-preview__field select option {
  background: var(--ui-bg, #fff);
  color: var(--ui-text-highlighted, #18181b);
}

.jfs-pg-preview__meta {
  margin-left: auto;
  font-size: 0.75rem;
  color: var(--ui-text-muted, #71717a);
}

.jfs-pg-preview__host {
  flex: 1;
  min-height: 10rem;
  padding: 0.75rem;
  border: 1px solid var(--ui-border, #e4e4e7);
  border-radius: 0.5rem;
  background: var(--ui-bg-muted, #fafafa);
  color: var(--ui-text, #3f3f46);
}

.jfs-pg-preview__status {
  margin: 0;
  font-size: 0.875rem;
  color: var(--ui-text-muted, #71717a);
}

.jfs-pg-preview__error {
  margin: 0;
  font-size: 0.875rem;
  color: #dc2626;
}
</style>
