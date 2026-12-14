<script setup lang="ts">
/**
 * Headless (uiless) DesignerShell — layout + slots, no UI library.
 * Skins (`@jsonforms-studio/vue-nuxt`, `@jsonforms-studio/vue-shadcn`) supply chrome components.
 * Hosts may fill `#palette` / `#designArea` / `#inspector` / `#stepsBar`
 * or rely on defineRender entries + empty placeholders.
 */
import type { Component } from "vue"
import { reactive } from "vue"
import { stepDisplayTitle, type DesignerDocument, type DesignerRendererEntry, type MessageOverrides, type StepPatch } from "@jsonforms-studio/core"
import { useDesignerShell } from "../useDesignerShell"

const props = withDefaults(
  defineProps<{
    renderers?: DesignerRendererEntry<Component>[]
    document?: DesignerDocument
    locale?: string
    messages?: MessageOverrides
  }>(),
  { renderers: () => [] },
)

const emit = defineEmits<{
  "update:document": [DesignerDocument]
}>()

const shell = reactive(
  useDesignerShell(() => ({
    renderers: props.renderers,
    document: props.document,
    locale: props.locale,
    messages: props.messages,
    onUpdateDocument: (next) => emit("update:document", next),
  })),
)

function onStepEditSubmit(event: Event) {
  const form = event.target as HTMLFormElement
  const fd = new FormData(form)
  const patch: StepPatch = {
    title: String(fd.get("title") ?? "").trim(),
    description: String(fd.get("description") ?? "").trim() || null,
    icon: null,
  }
  if (!patch.title) return
  shell.onSaveStepMeta(patch)
  shell.stepEditOpen = false
}

defineExpose({ shell })
</script>

<template>
  <div
    class="jfs-designer-shell jfs-designer-shell--uiless"
    data-testid="vue-designer-shell"
    data-jfs-uiless="true"
  >
    <div class="jfs-designer-shell__body">
      <slot
        name="palette"
        v-bind="shell.paletteSlotProps"
      >
        <component
          :is="shell.paletteRenderer"
          v-if="shell.paletteRenderer"
          v-bind="shell.paletteSlotProps"
        />
        <aside
          v-else
          class="jfs-designer-shell__palette-placeholder"
          data-testid="palette-panel"
        >
          <p>Palette — provide <code>#palette</code> slot or a skin package.</p>
        </aside>
      </slot>

      <div class="jfs-designer-shell__center">
        <slot
          name="stepsBar"
          :tabs="shell.tabs"
          :active-step-id="shell.activeStepId"
          :set-active-step-id="shell.setActiveStepId"
          :on-add-step="shell.onAddStep"
          :on-remove-active-step="shell.onRemoveActiveStep"
          :on-edit-active-step="shell.onEditActiveStep"
          :can-remove="shell.doc.steps.length > 1"
          :t="shell.t"
        >
          <div class="jfs-designer-shell__steps" data-testid="steps-bar">
            <nav class="jfs-designer-shell__tabs" aria-label="Steps">
              <button
                v-for="tab in shell.tabs"
                :key="tab.value"
                type="button"
                :aria-current="
                  tab.value === shell.activeStepId ? 'page' : undefined
                "
                :data-active="tab.value === shell.activeStepId"
                @click="shell.setActiveStepId(tab.value)"
              >
                {{ tab.label }}
              </button>
            </nav>
            <div class="jfs-designer-shell__step-actions">
              <button
                type="button"
                :aria-label="shell.t.editStep"
                data-testid="edit-step"
                @click="shell.onEditActiveStep"
              >
                Edit
              </button>
              <button
                type="button"
                :aria-label="shell.t.addStep"
                data-testid="add-step"
                @click="shell.onAddStep"
              >
                +
              </button>
              <button
                type="button"
                :aria-label="shell.t.removeStep"
                data-testid="remove-step"
                :disabled="shell.doc.steps.length <= 1"
                @click="shell.onRemoveActiveStep"
              >
                ×
              </button>
            </div>
          </div>
        </slot>

        <section class="jfs-designer-shell__design">
          <header class="jfs-designer-shell__design-header">
            <div>
              <h2>
                {{
                  shell.activeStep
                    ? stepDisplayTitle(shell.activeStep)
                    : shell.t.panelFallback
                }}
              </h2>
              <p v-if="shell.activeStep?.description">
                {{ shell.activeStep.description }}
              </p>
              <p v-else>{{ shell.t.layoutHint }}</p>
            </div>
            <div class="jfs-designer-shell__design-actions">
              <button type="button" @click="shell.onSelectPanel">
                {{ shell.t.panelRoot }}
              </button>
              <button type="button" @click="shell.toggleOrientation">
                {{
                  shell.orientation === "VerticalLayout"
                    ? shell.t.orientationVertical
                    : shell.t.orientationHorizontal
                }}
              </button>
            </div>
          </header>

          <slot
            name="designArea"
            v-bind="shell.designAreaSlotProps"
          >
            <component
              :is="shell.designAreaRenderer"
              v-if="shell.designAreaRenderer"
              v-bind="shell.designAreaSlotProps"
            />
            <div
              v-else
              class="jfs-designer-shell__canvas-placeholder"
              data-testid="panel-canvas-placeholder"
            >
              <p>
                Design area — provide <code>#designArea</code> slot or a skin
                package.
              </p>
            </div>
          </slot>
        </section>
      </div>

      <slot
        name="inspector"
        v-bind="shell.inspectorSlotProps"
      >
        <component
          :is="shell.inspectorRenderer"
          v-if="shell.inspectorRenderer"
          v-bind="shell.inspectorSlotProps"
        />
        <aside
          v-else
          class="jfs-designer-shell__inspector-placeholder"
          data-testid="inspector-panel"
        >
          <p>
            Inspector — provide <code>#inspector</code> slot or a skin package.
          </p>
        </aside>
      </slot>
    </div>

    <slot
      name="stepEdit"
      :open="shell.stepEditOpen"
      :step="shell.activeStep"
      :on-save="shell.onSaveStepMeta"
      :on-close="() => (shell.stepEditOpen = false)"
    >
      <!-- Headless fallback: native dialog -->
      <dialog
        v-if="shell.stepEditOpen"
        open
        data-testid="step-edit-modal"
        @close="shell.stepEditOpen = false"
      >
        <form method="dialog" @submit.prevent="onStepEditSubmit">
          <h3>{{ shell.t.stepEditTitle }}</h3>
          <label>
            {{ shell.t.stepEditTitleLabel }}
            <input
              name="title"
              required
              :value="
                shell.activeStep?.title?.trim() ||
                shell.activeStep?.label ||
                ''
              "
              data-testid="step-edit-title"
            />
          </label>
          <label>
            {{ shell.t.stepEditDescriptionLabel }}
            <textarea
              name="description"
              rows="3"
              :value="shell.activeStep?.description ?? ''"
            />
          </label>
          <menu>
            <button
              type="button"
              @click="shell.stepEditOpen = false"
            >
              {{ shell.t.cancel }}
            </button>
            <button type="submit" data-testid="step-edit-save">
              {{ shell.t.stepEditSave }}
            </button>
          </menu>
        </form>
      </dialog>
    </slot>

    <aside
      v-if="$slots.preview"
      class="jfs-designer-shell__preview"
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

<style scoped>
.jfs-designer-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.jfs-designer-shell__body {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
}
@media (min-width: 1024px) {
  .jfs-designer-shell__body {
    flex-direction: row;
  }
}
.jfs-designer-shell__center {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.jfs-designer-shell__steps {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid #e5e5e5;
}
.jfs-designer-shell__tabs {
  display: flex;
  flex: 1;
  gap: 0.25rem;
  min-width: 0;
  overflow: auto;
}
.jfs-designer-shell__tabs button[data-active="true"] {
  font-weight: 600;
  text-decoration: underline;
}
.jfs-designer-shell__step-actions {
  display: flex;
  gap: 0.25rem;
}
.jfs-designer-shell__design {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  min-height: 0;
  overflow: auto;
}
.jfs-designer-shell__design-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}
.jfs-designer-shell__design-actions {
  display: flex;
  gap: 0.5rem;
}
.jfs-designer-shell__palette-placeholder,
.jfs-designer-shell__inspector-placeholder,
.jfs-designer-shell__canvas-placeholder {
  padding: 1rem;
  border: 1px dashed #ccc;
  color: #666;
  font-size: 0.875rem;
}
.jfs-designer-shell__preview {
  flex-shrink: 0;
  border-top: 1px solid #e5e5e5;
}
</style>
