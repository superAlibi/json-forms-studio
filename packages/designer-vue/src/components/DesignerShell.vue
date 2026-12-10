<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue"
import {
  addStep,
  applyDrop,
  buildAvailablePropertiesSchema,
  buildPropertyTree,
  buildSelectionHierarchy,
  coerceSelection,
  countScopeUsage,
  createEmptyDocument,
  DEFAULT_PALETTE_CONTAINERS,
  DEFAULT_PALETTE_DND_GUIDE,
  dispatchRenderer,
  evaluateScopePlacement,
  exportJsonFormsBundle,
  isStepEmpty,
  parseDocument,
  removeNode,
  removeStep,
  resolveMessages,
  schemaHasProperties,
  selectionTypeOf,
  serializeDocument,
  setActiveStep,
  setJsonSchema,
  setPanelOrientation,
  stepDisplayTitle,
  updateContainer,
  updateControl,
  updateStep,
  type ContainerPatch,
  type ControlPatch,
  type DesignerDocument,
  type DesignerRendererEntry,
  type DragPayload,
  type DropTarget,
  type JsonSchema,
  type MessageOverrides,
  type ScopePolicy,
  type SelectionPath,
  type StepPatch,
} from "@jfs/core"
import type { Component } from "vue"
import { provideTranslation } from "../i18n"
import PanelCanvas from "./PanelCanvas.vue"
import PropertyPalette from "./PropertyPalette.vue"
import InspectorPanel from "./InspectorPanel.vue"
import StepEditModal from "./StepEditModal.vue"

const props = withDefaults(
  defineProps<{
    /** Optional defineRender entries; higher rank overrides default Nuxt UI panes. */
    renderers?: DesignerRendererEntry<Component>[]
    /**
     * Locale code (`en` / `zh` / registered). Exact match; defaults to English.
     * See docs/specs/i18n.md — patterned after json-schema-editor.
     */
    locale?: string
    /** Partial catalog overlay merged on top of the resolved locale. */
    messages?: MessageOverrides
  }>(),
  { renderers: () => [] },
)

const t = provideTranslation(() =>
  resolveMessages({ locale: props.locale, messages: props.messages }),
)

const toast = useToast()

const SAMPLE_SCHEMA: JsonSchema = {
  type: "object",
  title: "Person",
  properties: {
    name: { type: "string", title: "Full name" },
    email: { type: "string", title: "Email", format: "email" },
    age: { type: "integer", title: "Age" },
    address: {
      type: "object",
      title: "Address",
      properties: {
        street: { type: "string", title: "Street" },
        city: { type: "string", title: "City" },
      },
    },
    tags: {
      type: "array",
      title: "Tags",
      items: { type: "string" },
    },
    comments: {
      type: "array",
      title: "Comments",
      items: {
        type: "object",
        properties: {
          message: { type: "string", title: "Message" },
          date: { type: "string", title: "Date", format: "date" },
        },
      },
    },
  },
  required: ["name"],
}

const doc = ref<DesignerDocument>(createEmptyDocument())
const selection = ref<SelectionPath | null>(null)

const importOpen = ref(false)
const exportOpen = ref(false)
const stepEditOpen = ref(false)
const importMode = ref<"schema" | "document">("schema")
const importText = ref("")
const exportIncludeCategorization = ref(false)

const tabs = computed(() =>
  doc.value.steps.map((step) => ({
    label: stepDisplayTitle(step),
    value: step.id,
    ...(step.icon ? { icon: step.icon } : {}),
  })),
)

const activeStepId = computed({
  get: () => doc.value.activeStepId ?? doc.value.steps[0]?.id ?? "",
  set: (id: string) => {
    const result = setActiveStep(doc.value, id)
    doc.value = result.doc
    selection.value = null
  },
})

const activeStep = computed(() =>
  doc.value.steps.find((s) => s.id === activeStepId.value),
)

const orientation = computed(
  () => activeStep.value?.panel.type ?? "VerticalLayout",
)

const propertyTree = computed(() => buildPropertyTree(doc.value.jsonSchema))
const hasSchema = computed(() => schemaHasProperties(doc.value.jsonSchema))
/** Global used scopes across all steps (ADR-0004: duplicates allowed; UI warns). */
const usedScopeCounts = computed(() => countScopeUsage(doc.value))
const scopePolicy: ScopePolicy = "warn"

const paletteRenderer = computed(
  () =>
    dispatchRenderer(props.renderers, { slot: "palette" })?.renderer ?? null,
)
const designAreaRenderer = computed(
  () =>
    dispatchRenderer(props.renderers, { slot: "designArea" })?.renderer ?? null,
)
const inspectorRenderer = computed(
  () =>
    dispatchRenderer(props.renderers, { slot: "inspector" })?.renderer ?? null,
)

const paletteSlotProps = computed(() => ({
  propertyTree: propertyTree.value,
  hasSchema: hasSchema.value,
  usedScopeCounts: usedScopeCounts.value,
  jsonSchema: doc.value.jsonSchema,
  containers: DEFAULT_PALETTE_CONTAINERS,
  dnd: DEFAULT_PALETTE_DND_GUIDE,
}))

const designAreaSlotProps = computed(() => ({
  doc: doc.value,
  panel: activeStep.value?.panel,
  selection: selection.value,
  stepLabel: activeStep.value
    ? stepDisplayTitle(activeStep.value)
    : undefined,
  orientation: orientation.value,
  onDrop: onCanvasDrop,
  onSelect: (path: SelectionPath | null) => {
    selection.value = path
  },
  onRemove: onRemoveNode,
  onReject: onCanvasReject,
  onSelectPanel,
  onToggleOrientation: toggleOrientation,
}))

const inspectorSlotProps = computed(() => ({
  doc: doc.value,
  selection: selection.value,
  selectionHierarchy: buildSelectionHierarchy(doc.value, selection.value),
  selectionType: selectionTypeOf(doc.value, selection.value),
  availablePropertiesSchema: buildAvailablePropertiesSchema(
    doc.value,
    selection.value,
  ),
  onSelectPanel,
  onUpdateControl,
  onUpdateContainer,
  onSetOrientation,
  onRemove: onRemoveNode,
}))

watch(
  doc,
  () => {
    selection.value = coerceSelection(doc.value, selection.value)
  },
  { deep: true },
)

function applyResult(
  result: { doc: DesignerDocument; issues: { code: string; message: string }[] },
  opts?: { success?: string; selectPath?: SelectionPath | null },
) {
  if (result.issues.length > 0) {
    const blocking = result.issues.filter((i) =>
      [
        "NESTING_TOO_DEEP",
        "LAST_STEP",
        "STEP_NOT_EMPTY",
        "INVALID_DOCUMENT",
      ].includes(i.code),
    )
    if (blocking.length > 0 && result.doc === doc.value) {
      toast.add({
        title: "Not allowed",
        description: blocking[0]?.message,
        color: "error",
      })
      return
    }
    if (blocking.some((i) => i.code === "NESTING_TOO_DEEP")) {
      toast.add({
        title: "Nesting limit",
        description: blocking.find((i) => i.code === "NESTING_TOO_DEEP")
          ?.message,
        color: "error",
      })
    }
  }
  doc.value = result.doc
  if (opts && "selectPath" in opts) {
    selection.value = opts.selectPath ?? null
  } else {
    selection.value = coerceSelection(doc.value, selection.value)
  }
  if (opts?.success) {
    toast.add({ title: opts.success, color: "success" })
  }
}

function onAddStep() {
  applyResult(addStep(doc.value), { selectPath: null })
}

function onRemoveActiveStep() {
  if (!activeStepId.value || !activeStep.value) return
  const name = stepDisplayTitle(activeStep.value)
  if (!isStepEmpty(activeStep.value)) {
    const ok = window.confirm(
      `Delete step "${name}" and its panel contents?`,
    )
    if (!ok) return
    applyResult(removeStep(doc.value, activeStepId.value, { force: true }), {
      selectPath: null,
    })
    return
  }
  applyResult(removeStep(doc.value, activeStepId.value, { force: true }), {
    selectPath: null,
  })
}

function onEditActiveStep() {
  if (!activeStep.value) return
  stepEditOpen.value = true
}

function onSaveStepMeta(patch: StepPatch) {
  if (!activeStep.value) return
  applyResult(updateStep(doc.value, activeStep.value.id, patch), {
    success: "Step updated",
  })
}

function toggleOrientation() {
  const next =
    orientation.value === "VerticalLayout"
      ? "HorizontalLayout"
      : "VerticalLayout"
  applyResult(setPanelOrientation(doc.value, next))
  if (!selection.value) selection.value = "panel"
}

function onCanvasDrop(payload: DragPayload, target: DropTarget) {
  if (payload.kind === "palette-property") {
    const placement = evaluateScopePlacement(
      doc.value,
      payload.scope,
      scopePolicy,
    )
    if (!placement.ok) {
      toast.add({
        title: "Scope already used",
        description: placement.issue?.message,
        color: "error",
      })
      return
    }
    if (placement.issue?.code === "SCOPE_ALREADY_USED") {
      toast.add({
        title: "Property already placed",
        description: placement.issue.message,
        color: "warning",
      })
    }
  }
  applyResult(applyDrop(doc.value, payload, target))
}

function onCanvasReject(message: string) {
  toast.add({ title: "Drop rejected", description: message, color: "error" })
}

function onRemoveNode(path: string) {
  const result = removeNode(doc.value, path)
  if (result.issues.length > 0 && result.doc === doc.value) {
    applyResult(result)
    return
  }
  // Clearing selection lets coerceSelection run after doc update; used-scope
  // badges recompute from countScopeUsage(doc) automatically.
  applyResult(result, {
    selectPath: null,
    success: "Removed from panel",
  })
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  )
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== "Delete" && event.key !== "Backspace") return
  if (isEditableTarget(event.target)) return
  const path = selection.value
  if (!path || path === "panel") return
  event.preventDefault()
  onRemoveNode(path)
}

onMounted(() => {
  window.addEventListener("keydown", onKeydown)
})
onUnmounted(() => {
  window.removeEventListener("keydown", onKeydown)
})

function onSelectNode(path: string) {
  selection.value = path
}

function onSelectPanel() {
  selection.value = "panel"
}

function onUpdateControl(path: string, patch: ControlPatch) {
  applyResult(updateControl(doc.value, path, patch), { selectPath: path })
}

function onUpdateContainer(path: string, patch: ContainerPatch) {
  applyResult(updateContainer(doc.value, path, patch), { selectPath: path })
}

function onSetOrientation(value: "VerticalLayout" | "HorizontalLayout") {
  applyResult(setPanelOrientation(doc.value, value), { selectPath: "panel" })
}

function openImport(mode: "schema" | "document") {
  importMode.value = mode
  importText.value =
    mode === "schema"
      ? JSON.stringify(SAMPLE_SCHEMA, null, 2)
      : serializeDocument(doc.value)
  importOpen.value = true
}

function loadSampleSchema() {
  applyResult(
    setJsonSchema(
      doc.value,
      JSON.parse(JSON.stringify(SAMPLE_SCHEMA)) as JsonSchema,
    ),
    { success: "Sample schema loaded" },
  )
}

function applyImport() {
  if (importMode.value === "schema") {
    try {
      const schema = JSON.parse(importText.value) as JsonSchema
      if (!schema || typeof schema !== "object") throw new Error("not object")
      applyResult(setJsonSchema(doc.value, schema), {
        success: "Schema imported",
      })
      importOpen.value = false
    } catch {
      toast.add({
        title: "Invalid schema JSON",
        color: "error",
      })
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
  selection.value = null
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
  toast.add({ title: t.value.toastBundleExported, color: "success" })
  exportOpen.value = false
}
</script>

<template>
  <div class="min-h-screen bg-default text-default flex flex-col">
    <!--
      Optional #preview slot: host apps (e.g. playground) may render JSON Forms
      preview here. This package does not ship preview UI or JSON Forms renderers.
    -->
    <header
      class="flex items-center justify-between gap-4 border-b border-default px-4 py-3 shrink-0"
    >
      <div>
        <p class="text-xs uppercase tracking-wide text-muted">
          @jfs/designer-vue
        </p>
        <h1 class="text-lg font-semibold">{{ t.appTitle }}</h1>
      </div>
      <div class="flex flex-wrap items-center justify-end gap-2">
        <UBadge color="primary" variant="subtle">v1</UBadge>
        <UButton
          color="neutral"
          variant="outline"
          size="sm"
          @click="loadSampleSchema"
        >
          {{ t.sampleSchema }}
        </UButton>
        <UButton
          color="neutral"
          variant="outline"
          size="sm"
          @click="openImport('schema')"
        >
          {{ t.importSchema }}
        </UButton>
        <UButton
          color="neutral"
          variant="outline"
          size="sm"
          @click="openImport('document')"
        >
          {{ t.importDocument }}
        </UButton>
        <UButton color="primary" size="sm" @click="exportOpen = true">
          {{ t.export }}
        </UButton>
      </div>
    </header>

    <!-- Desktop: left palette | center canvas | right inspector -->
    <div class="flex flex-1 min-h-0 flex-col lg:flex-row min-h-0">
      <component
        :is="paletteRenderer"
        v-if="paletteRenderer"
        class="order-2 lg:order-1 max-h-56 lg:max-h-none"
        v-bind="paletteSlotProps"
      />
      <PropertyPalette
        v-else
        class="order-2 lg:order-1 max-h-56 lg:max-h-none"
        :property-tree="propertyTree"
        :has-schema="hasSchema"
        :used-scope-counts="usedScopeCounts"
      />

      <div class="order-1 lg:order-2 flex flex-1 flex-col min-w-0 min-h-0">
        <div
          class="flex items-center gap-2 border-b border-default px-3 py-2 shrink-0"
          data-testid="steps-bar"
        >
          <UTabs
            v-model="activeStepId"
            :items="tabs"
            :content="false"
            class="flex-1 min-w-0"
          />
          <UButton
            type="button"
            icon="i-lucide-pencil"
            size="sm"
            color="neutral"
            variant="ghost"
            :aria-label="t.editStep"
            data-testid="edit-step"
            @click="onEditActiveStep"
          />
          <UButton
            type="button"
            icon="i-lucide-plus"
            size="sm"
            color="neutral"
            variant="ghost"
            :aria-label="t.addStep"
            data-testid="add-step"
            @click="onAddStep"
          />
          <UButton
            type="button"
            icon="i-lucide-x"
            size="sm"
            color="neutral"
            variant="ghost"
            :disabled="doc.steps.length <= 1"
            :aria-label="t.removeStep"
            data-testid="remove-step"
            @click="onRemoveActiveStep"
          />
        </div>

        <section class="flex flex-1 flex-col gap-3 p-4 min-h-0 overflow-auto">
          <div class="flex items-center justify-between gap-2">
            <div class="min-w-0">
              <h2 class="text-sm font-medium flex items-center gap-2 min-w-0">
                <UIcon
                  v-if="activeStep?.icon"
                  :name="activeStep.icon"
                  class="size-4 shrink-0 text-muted"
                />
                <span class="truncate">{{
                  activeStep ? stepDisplayTitle(activeStep) : t.panelFallback
                }}</span>
              </h2>
              <p
                v-if="activeStep?.description"
                class="text-xs text-muted mt-0.5 line-clamp-2"
                data-testid="step-description"
              >
                {{ activeStep.description }}
              </p>
              <p v-else class="text-xs text-muted">
                {{ t.layoutHint }}
              </p>
            </div>
            <div class="flex items-center gap-2">
              <UButton
                size="sm"
                color="neutral"
                variant="ghost"
                @click="onSelectPanel"
              >
                {{ t.panelRoot }}
              </UButton>
              <UButton
                size="sm"
                color="neutral"
                variant="soft"
                @click="toggleOrientation"
              >
                {{
                  orientation === "VerticalLayout"
                    ? t.orientationVertical
                    : t.orientationHorizontal
                }}
              </UButton>
            </div>
          </div>

          <component
            :is="designAreaRenderer"
            v-if="designAreaRenderer"
            v-bind="designAreaSlotProps"
          />
          <PanelCanvas
            v-else-if="activeStep"
            :panel="activeStep.panel"
            :selection="selection"
            @drop="onCanvasDrop"
            @remove="onRemoveNode"
            @reject="onCanvasReject"
            @select="onSelectNode"
          />
        </section>
      </div>

      <component
        :is="inspectorRenderer"
        v-if="inspectorRenderer"
        class="order-3"
        v-bind="inspectorSlotProps"
      />
      <InspectorPanel
        v-else
        class="order-3"
        :doc="doc"
        :selection="selection"
        @select-panel="onSelectPanel"
        @update-control="onUpdateControl"
        @update-container="onUpdateContainer"
        @set-orientation="onSetOrientation"
        @remove="onRemoveNode"
      />
    </div>

    <StepEditModal
      v-model:open="stepEditOpen"
      :step="activeStep"
      @save="onSaveStepMeta"
    />

    <UModal v-model:open="importOpen">
      <template #content>
        <div class="p-4 space-y-3 w-[min(36rem,90vw)]">
          <h3 class="text-base font-semibold">
            {{
              importMode === "schema"
                ? t.importSchemaTitle
                : t.importDocumentTitle
            }}
          </h3>
          <p class="text-sm text-muted">
            {{ t.importHint }}
          </p>
          <textarea
            v-model="importText"
            class="w-full h-64 rounded-md border border-default bg-default p-2 font-mono text-xs"
            spellcheck="false"
          />
          <div class="flex justify-end gap-2">
            <UButton
              color="neutral"
              variant="ghost"
              @click="importOpen = false"
            >
              {{ t.cancel }}
            </UButton>
            <UButton color="primary" @click="applyImport">{{
              t.importAction
            }}</UButton>
          </div>
        </div>
      </template>
    </UModal>

    <UModal v-model:open="exportOpen">
      <template #content>
        <div class="p-4 space-y-4 w-[min(28rem,90vw)]">
          <h3 class="text-base font-semibold">{{ t.exportTitle }}</h3>
          <UCheckbox
            v-model="exportIncludeCategorization"
            :label="t.exportIncludeCategorization"
          />
          <div class="flex flex-col gap-2">
            <UButton block color="primary" @click="exportDesignerDocument">
              {{ t.downloadDesignerDocument }}
            </UButton>
            <UButton
              block
              color="neutral"
              variant="outline"
              @click="exportFormsBundle"
            >
              {{ t.downloadJsonFormsBundle }}
            </UButton>
            <UButton
              block
              color="neutral"
              variant="ghost"
              @click="exportOpen = false"
            >
              {{ t.close }}
            </UButton>
          </div>
        </div>
      </template>
    </UModal>

    <aside
      v-if="$slots.preview"
      class="shrink-0 border-t border-default bg-default"
      data-testid="designer-preview-slot"
    >
      <slot
        name="preview"
        :doc="doc"
        :panel="activeStep?.panel"
        :step-label="activeStep ? stepDisplayTitle(activeStep) : undefined"
      />
    </aside>
  </div>
</template>
