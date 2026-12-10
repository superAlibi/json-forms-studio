<script setup lang="ts">
import { computed } from "vue"
import {
  controlIsHidden,
  isDetailPath,
  resolveSelection,
  selectionLabel,
  type ContainerPatch,
  type ControlPatch,
  type DesignerDocument,
  type SelectionPath,
} from "@jfs/core"

const props = defineProps<{
  doc: DesignerDocument
  selection: SelectionPath | null
}>()

const emit = defineEmits<{
  selectPanel: []
  updateControl: [path: string, patch: ControlPatch]
  updateContainer: [path: string, patch: ContainerPatch]
  setOrientation: [orientation: "VerticalLayout" | "HorizontalLayout"]
  remove: [path: string]
}>()

const target = computed(() => resolveSelection(props.doc, props.selection))

const controlLabel = computed({
  get: () => {
    if (target.value?.kind !== "control") return ""
    const label = target.value.node.label
    if (label === false) return ""
    if (typeof label === "string") return label
    return ""
  },
  set: (value: string) => {
    if (target.value?.kind !== "control") return
    emit("updateControl", target.value.path, {
      label: value.trim() === "" ? null : value,
    })
  },
})

const controlDescription = computed({
  get: () =>
    target.value?.kind === "control" ? (target.value.node.description ?? "") : "",
  set: (value: string) => {
    if (target.value?.kind !== "control") return
    emit("updateControl", target.value.path, { description: value })
  },
})

const controlReadonly = computed({
  get: () =>
    target.value?.kind === "control"
      ? Boolean(target.value.node.options?.readonly)
      : false,
  set: (value: boolean) => {
    if (target.value?.kind !== "control") return
    emit("updateControl", target.value.path, {
      options: { readonly: value || undefined },
    })
  },
})

const controlHide = computed({
  get: () =>
    target.value?.kind === "control"
      ? controlIsHidden(target.value.node)
      : false,
  set: (value: boolean) => {
    if (target.value?.kind !== "control") return
    // Only JSON Forms `rule` — never write options.hide / options.hidden.
    emit("updateControl", target.value.path, {
      hide: value === true,
    })
  },
})

const containerLabel = computed({
  get: () =>
    target.value?.kind === "container" ? (target.value.node.label ?? "") : "",
  set: (value: string) => {
    if (target.value?.kind !== "container") return
    emit("updateContainer", target.value.path, { label: value })
  },
})

type ContainerLayoutType = "VerticalLayout" | "HorizontalLayout" | "Group"

function asContainerType(value: unknown): ContainerLayoutType | null {
  if (value === "VerticalLayout" || value === "HorizontalLayout" || value === "Group") {
    return value
  }
  if (value && typeof value === "object" && "value" in value) {
    return asContainerType((value as { value: unknown }).value)
  }
  return null
}

function asPanelType(
  value: unknown,
): "VerticalLayout" | "HorizontalLayout" | null {
  if (value === "VerticalLayout" || value === "HorizontalLayout") return value
  if (value && typeof value === "object" && "value" in value) {
    return asPanelType((value as { value: unknown }).value)
  }
  return null
}

const containerType = computed({
  get: () =>
    target.value?.kind === "container"
      ? target.value.node.type
      : "Group",
  set: (value: unknown) => {
    if (target.value?.kind !== "container") return
    const type = asContainerType(value)
    if (!type || type === target.value.node.type) return
    emit("updateContainer", target.value.path, { type })
  },
})

const panelType = computed({
  get: () =>
    target.value?.kind === "panel"
      ? target.value.panel.type
      : "VerticalLayout",
  set: (value: unknown) => {
    const type = asPanelType(value)
    if (!type) return
    emit("setOrientation", type)
  },
})

const containerTypeItems = [
  { label: "VerticalLayout", value: "VerticalLayout" },
  { label: "HorizontalLayout", value: "HorizontalLayout" },
  { label: "Group", value: "Group" },
]

const panelTypeItems = [
  { label: "Vertical", value: "VerticalLayout" },
  { label: "Horizontal", value: "HorizontalLayout" },
]
</script>

<template>
  <aside
    class="w-80 shrink-0 flex flex-col border-l border-default bg-default overflow-y-auto"
    data-testid="inspector-panel"
  >
    <div class="px-4 py-3 border-b border-default">
      <h2 class="text-sm font-semibold">Inspector</h2>
      <p class="text-xs text-muted mt-0.5">
        {{ target ? selectionLabel(target) : "Nothing selected" }}
      </p>
    </div>

    <div v-if="!target" class="p-4 space-y-3 text-sm text-muted">
      <p>Select a control or container on the canvas, or edit the panel root.</p>
      <UButton size="sm" color="neutral" variant="soft" @click="emit('selectPanel')">
        Edit panel root
      </UButton>
    </div>

    <div v-else-if="target.kind === 'panel'" class="p-4 space-y-4">
      <UFormField label="Root orientation">
        <USelect
          v-model="panelType"
          :items="panelTypeItems"
          value-key="value"
          class="w-full"
        />
      </UFormField>
      <p class="text-xs text-muted">
        Panel root maps to JSON Forms {{ target.panel.type }}.
      </p>
    </div>

    <div v-else-if="target.kind === 'container'" class="p-4 space-y-4">
      <UFormField label="Layout type">
        <USelect
          v-model="containerType"
          :items="containerTypeItems"
          value-key="value"
          class="w-full"
        />
      </UFormField>
      <UFormField label="Label (Group)">
        <UInput v-model="containerLabel" placeholder="Optional group label" />
      </UFormField>
      <p class="text-xs text-muted font-mono break-all">{{ target.path }}</p>
      <UButton
        block
        color="error"
        variant="soft"
        icon="i-lucide-trash-2"
        data-testid="inspector-remove"
        @click="emit('remove', target.path)"
      >
        Remove from panel
      </UButton>
    </div>

    <div v-else-if="target.kind === 'control'" class="p-4 space-y-4">
      <UFormField label="Scope">
        <p class="text-xs font-mono break-all text-muted">{{ target.node.scope }}</p>
      </UFormField>
      <p
        v-if="isDetailPath(target.path)"
        class="text-xs text-muted rounded-md border border-default bg-elevated/40 px-2 py-1.5"
        data-testid="array-item-hint"
      >
        Array item field (<code>options.detail</code>) — scope is relative to
        each array item, not the panel root.
      </p>
      <UFormField label="Label">
        <UInput v-model="controlLabel" placeholder="Default from schema title" />
      </UFormField>
      <UFormField label="Description">
        <UTextarea v-model="controlDescription" :rows="2" autoresize />
      </UFormField>
      <UCheckbox v-model="controlReadonly" label="options.readonly" />
      <UCheckbox
        v-model="controlHide"
        label="Hide in form"
        data-testid="control-hide"
      />
      <p class="text-xs text-muted">
        Writes JSON Forms <code>rule.effect = HIDE</code> (not
        <code>options.hide</code>).
      </p>
      <p class="text-xs text-muted font-mono break-all">{{ target.path }}</p>
      <UButton
        block
        color="error"
        variant="soft"
        icon="i-lucide-trash-2"
        data-testid="inspector-remove"
        @click="emit('remove', target.path)"
      >
        {{ isDetailPath(target.path) ? "Remove from array item" : "Remove from panel" }}
      </UButton>
    </div>
  </aside>
</template>
