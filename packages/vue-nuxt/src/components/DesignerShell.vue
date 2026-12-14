<script setup lang="ts">
import { computed, reactive } from "vue"
import {
  stepDisplayTitle,
  type DesignerDocument,
  type DesignerRendererEntry,
  type MessageOverrides,
} from "@jsonforms-studio/core"
import { useToast } from "@nuxt/ui/composables"
import {
  provideDesignerToast,
  useDesignerShell,
} from "@jsonforms-studio/vue"
import type { Component } from "vue"
import { cn } from "../cn"
import PanelCanvas from "./PanelCanvas.vue"
import PropertyPalette from "./PropertyPalette.vue"
import InspectorPanel from "./InspectorPanel.vue"
import StepEditModal from "./StepEditModal.vue"

const props = withDefaults(
  defineProps<{
    /** Optional defineRender entries; higher rank overrides default Nuxt UI panes. */
    renderers?: DesignerRendererEntry<Component>[]
    /**
     * Optional controlled document. When set, host owns schema import/export /
     * sample loading in the app shell — this component stays palette/canvas/inspector.
     */
    document?: DesignerDocument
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

const emit = defineEmits<{
  "update:document": [DesignerDocument]
}>()

const toast = useToast()
provideDesignerToast({
  add(notice) {
    toast.add({
      title: notice.title,
      description: notice.description,
      color: (notice.color as "error" | "success" | "warning" | "neutral") ?? "neutral",
    })
  },
})

const shell = reactive(
  useDesignerShell(() => ({
    renderers: props.renderers,
    document: props.document,
    locale: props.locale,
    messages: props.messages,
    onUpdateDocument: (next) => emit("update:document", next),
  })),
)

/** Bridge UTabs v-model to headless active-step setter. */
const activeStepIdModel = computed({
  get: () => shell.activeStepId,
  set: (id: string) => shell.setActiveStepId(id),
})

const shellClass = cn(
  "jfs-designer-shell",
  "h-full min-h-0 bg-default text-default flex flex-col",
)
</script>

<template>
  <!--
    Designer chrome only: palette | steps+canvas | inspector (+ optional #preview).
    App toolbar (sample / import / export) belongs in the host demo shell.
    Behavior from @jsonforms-studio/vue; chrome from Nuxt UI.
  -->
  <div
    :class="shellClass"
    data-testid="vue-designer-shell"
    data-jfs-skin="nuxt-ui"
  >
    <div class="flex flex-1 min-h-0 flex-col lg:flex-row">
      <component
        :is="shell.paletteRenderer"
        v-if="shell.paletteRenderer"
        class="order-2 lg:order-1 max-h-56 lg:max-h-none"
        v-bind="shell.paletteSlotProps"
      />
      <PropertyPalette
        v-else
        class="order-2 lg:order-1 max-h-56 lg:max-h-none"
        :property-tree="shell.propertyTree"
        :has-schema="shell.hasSchema"
        :used-scope-counts="shell.usedScopeCounts"
        :containers="shell.paletteSlotProps.containers"
        :dnd="shell.paletteSlotProps.dnd"
        :container-renderer="shell.containerRenderer ?? undefined"
        :property-renderer="shell.propertyRenderer ?? undefined"
        :container-slot-props="shell.containerSlotProps"
        :property-slot-props="shell.propertySlotProps"
      />

      <div class="order-1 lg:order-2 flex flex-1 flex-col min-w-0 min-h-0">
        <div
          class="flex items-center gap-2 border-b border-default px-3 py-2 shrink-0"
          data-testid="steps-bar"
        >
          <UTabs
            v-model="activeStepIdModel"
            :items="shell.tabs"
            :content="false"
            class="flex-1 min-w-0"
          />
          <UButton
            type="button"
            icon="i-lucide-pencil"
            size="sm"
            color="neutral"
            variant="ghost"
            :aria-label="shell.t.editStep"
            data-testid="edit-step"
            @click="shell.onEditActiveStep"
          />
          <UButton
            type="button"
            icon="i-lucide-plus"
            size="sm"
            color="neutral"
            variant="ghost"
            :aria-label="shell.t.addStep"
            data-testid="add-step"
            @click="shell.onAddStep"
          />
          <UButton
            type="button"
            icon="i-lucide-x"
            size="sm"
            color="neutral"
            variant="ghost"
            :disabled="shell.doc.steps.length <= 1"
            :aria-label="shell.t.removeStep"
            data-testid="remove-step"
            @click="shell.onRemoveActiveStep"
          />
        </div>

        <section class="flex flex-1 flex-col gap-3 p-4 min-h-0 overflow-auto">
          <div class="flex items-center justify-between gap-2">
            <div class="min-w-0">
              <h2 class="text-sm font-medium flex items-center gap-2 min-w-0">
                <UIcon
                  v-if="shell.activeStep?.icon"
                  :name="shell.activeStep.icon"
                  class="size-4 shrink-0 text-muted"
                />
                <span class="truncate">{{
                  shell.activeStep
                    ? stepDisplayTitle(shell.activeStep)
                    : shell.t.panelFallback
                }}</span>
              </h2>
              <p
                v-if="shell.activeStep?.description"
                class="text-xs text-muted mt-0.5 line-clamp-2"
                data-testid="step-description"
              >
                {{ shell.activeStep.description }}
              </p>
              <p v-else class="text-xs text-muted">
                {{ shell.t.layoutHint }}
              </p>
            </div>
            <div class="flex items-center gap-2">
              <UButton
                size="sm"
                color="neutral"
                variant="ghost"
                @click="shell.onSelectPanel"
              >
                {{ shell.t.panelRoot }}
              </UButton>
              <UButton
                size="sm"
                color="neutral"
                variant="soft"
                @click="shell.toggleOrientation"
              >
                {{
                  shell.orientation === "VerticalLayout"
                    ? shell.t.orientationVertical
                    : shell.t.orientationHorizontal
                }}
              </UButton>
            </div>
          </div>

          <component
            :is="shell.designAreaRenderer"
            v-if="shell.designAreaRenderer"
            v-bind="shell.designAreaSlotProps"
          />
          <PanelCanvas
            v-else-if="shell.activeStep"
            :panel="shell.activeStep.panel"
            :selection="shell.selection"
            @drop="shell.onCanvasDrop"
            @remove="shell.onRemoveNode"
            @reject="shell.onCanvasReject"
            @select="shell.onSelectNode"
          />
        </section>
      </div>

      <component
        :is="shell.inspectorRenderer"
        v-if="shell.inspectorRenderer"
        class="order-3"
        v-bind="shell.inspectorSlotProps"
      />
      <InspectorPanel
        v-else
        class="order-3"
        :doc="shell.doc"
        :selection="shell.selection"
        :ui-schema="shell.inspectorSlotProps.uiSchema"
        :json-schema="shell.inspectorSlotProps.jsonSchema"
        :general-renderer="shell.generalRenderer ?? undefined"
        :options-renderer="shell.optionsRenderer ?? undefined"
        :rule-renderer="shell.ruleRenderer ?? undefined"
        :selection-slot-props="shell.inspectorSlotProps"
        :options-slot-props="shell.optionsSlotProps"
        @select-panel="shell.onSelectPanel"
        @update-control="shell.onUpdateControl"
        @update-container="shell.onUpdateContainer"
        @set-orientation="shell.onSetOrientation"
        @remove="shell.onRemoveNode"
      />
    </div>

    <StepEditModal
      v-model:open="shell.stepEditOpen"
      :step="shell.activeStep"
      @save="shell.onSaveStepMeta"
    />

    <aside
      v-if="$slots.preview"
      class="shrink-0 border-t border-default bg-default"
      data-testid="designer-preview-slot"
    >
      <slot
        name="preview"
        :doc="shell.doc"
        :panel="shell.activeStep?.panel"
        :step-label="
          shell.activeStep
            ? stepDisplayTitle(shell.activeStep)
            : undefined
        "
      />
    </aside>
  </div>
</template>
