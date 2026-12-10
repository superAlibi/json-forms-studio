<script setup lang="ts">
import { computed, ref } from "vue"
import {
  addStep,
  createEmptyDocument,
  removeStep,
  setActiveStep,
  setPanelOrientation,
  type DesignerDocument,
} from "@jfs/core"

const doc = ref<DesignerDocument>(createEmptyDocument())

const tabs = computed(() =>
  doc.value.steps.map((step) => ({
    label: step.label,
    value: step.id,
  })),
)

const activeStepId = computed({
  get: () => doc.value.activeStepId ?? doc.value.steps[0]?.id ?? "",
  set: (id: string) => {
    doc.value = setActiveStep(doc.value, id).doc
  },
})

const activeStep = computed(() =>
  doc.value.steps.find((s) => s.id === activeStepId.value),
)

const orientation = computed(
  () => activeStep.value?.panel.type ?? "VerticalLayout",
)

function onAddStep() {
  doc.value = addStep(doc.value).doc
}

function onRemoveActiveStep() {
  if (!activeStepId.value) return
  const result = removeStep(doc.value, activeStepId.value)
  doc.value = result.doc
}

function toggleOrientation() {
  const next =
    orientation.value === "VerticalLayout"
      ? "HorizontalLayout"
      : "VerticalLayout"
  doc.value = setPanelOrientation(doc.value, next).doc
}

const containerItems = [
  { label: "Vertical layout", hint: "stub" },
  { label: "Horizontal layout", hint: "stub" },
  { label: "Group", hint: "stub" },
]
</script>

<template>
  <div class="min-h-screen bg-default text-default flex flex-col">
    <header
      class="flex items-center justify-between gap-4 border-b border-default px-4 py-3"
    >
      <div>
        <p class="text-xs uppercase tracking-wide text-muted">@jfs/designer-vue</p>
        <h1 class="text-lg font-semibold">JSON Forms Studio</h1>
      </div>
      <div class="flex items-center gap-2">
        <UBadge color="neutral" variant="subtle">Scaffold</UBadge>
        <UButton color="neutral" variant="outline" size="sm" disabled>
          Import schema
        </UButton>
        <UButton color="primary" size="sm" disabled>Export</UButton>
      </div>
    </header>

    <div class="flex flex-1 min-h-0">
      <main class="flex flex-1 flex-col min-w-0 border-r border-default">
        <div class="flex items-center gap-2 border-b border-default px-3 py-2">
          <UTabs
            v-model="activeStepId"
            :items="tabs"
            class="flex-1 min-w-0"
          />
          <UButton
            icon="i-lucide-plus"
            size="sm"
            color="neutral"
            variant="ghost"
            aria-label="Add step"
            @click="onAddStep"
          />
          <UButton
            icon="i-lucide-x"
            size="sm"
            color="neutral"
            variant="ghost"
            :disabled="doc.steps.length <= 1"
            aria-label="Remove step"
            @click="onRemoveActiveStep"
          />
        </div>

        <section class="flex flex-1 flex-col gap-3 p-4">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-sm font-medium">
                {{ activeStep?.label ?? "Panel" }}
              </h2>
              <p class="text-xs text-muted">
                DnD surface stub — drop targets land in a later PR.
              </p>
            </div>
            <UButton size="sm" color="neutral" variant="soft" @click="toggleOrientation">
              {{ orientation === "VerticalLayout" ? "Vertical" : "Horizontal" }}
            </UButton>
          </div>

          <div
            class="flex flex-1 items-center justify-center rounded-lg border border-dashed border-default bg-elevated/40 p-8 text-center"
          >
            <div class="max-w-sm space-y-2">
              <p class="text-sm font-medium">Empty panel</p>
              <p class="text-sm text-muted">
                From the right palette, drag containers or schema fields into this
                step. Full drag-and-drop is intentionally stubbed in this scaffold.
              </p>
              <p class="text-xs text-muted">
                Root orientation: {{ orientation }} · children:
                {{ activeStep?.panel.elements.length ?? 0 }}
              </p>
            </div>
          </div>
        </section>
      </main>

      <aside class="w-72 shrink-0 flex flex-col gap-4 p-4 overflow-y-auto">
        <div>
          <h2 class="text-sm font-semibold mb-2">Containers</h2>
          <ul class="space-y-2">
            <li
              v-for="item in containerItems"
              :key="item.label"
              class="rounded-md border border-default px-3 py-2 text-sm cursor-grab opacity-80"
            >
              <span class="font-medium">{{ item.label }}</span>
              <span class="ml-2 text-xs text-muted">({{ item.hint }})</span>
            </li>
          </ul>
        </div>

        <div>
          <h2 class="text-sm font-semibold mb-2">Properties</h2>
          <div
            class="rounded-md border border-dashed border-default px-3 py-6 text-center text-sm text-muted"
          >
            Import a json-schema to populate the property tree.
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
