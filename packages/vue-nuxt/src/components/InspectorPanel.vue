<script setup lang="ts">
import { computed, ref, watch, type Component } from "vue"
import {
  buildControlInspectorGroups,
  isDetailPath,
  patchFromInspectorField,
  readControlInspectorField,
  resolveSelection,
  selectionLabel,
  translate,
  type ContainerPatch,
  type ControlPatch,
  type DesignerDocument,
  type InspectorFieldDef,
  type InspectorFieldId,
  type InspectorGroupId,
  type InspectorPropertyGroup,
  type InspectorSlotProps,
  type JsonSchema,
  type OptionsSlotProps,
  type SelectedUiSchema,
  type SelectionPath,
} from "@jsonforms-studio/core"
import { useTranslation } from "@jsonforms-studio/vue"

const props = defineProps<{
  doc: DesignerDocument
  selection: SelectionPath | null
  /** Selected ui-schema node (mirrors defineRender selection props). */
  uiSchema?: SelectedUiSchema | null
  /** Resolved JSON Schema for Control scope; null when unresolved / N/A. */
  jsonSchema?: JsonSchema | null
  /** Nested `general` (basic) slot override from defineRender. */
  generalRenderer?: Component | null
  /** Nested `options` slot override from defineRender. */
  optionsRenderer?: Component | null
  /** Nested `rule` slot override from defineRender. */
  ruleRenderer?: Component | null
  /** Props forwarded into general/options/rule overrides. */
  selectionSlotProps?: InspectorSlotProps
  /**
   * Options override props including business `propsSchema` from the matched
   * defineRender entry. Falls back to selectionSlotProps + null schema.
   */
  optionsSlotProps?: OptionsSlotProps
}>()

const emit = defineEmits<{
  selectPanel: []
  updateControl: [path: string, patch: ControlPatch]
  updateContainer: [path: string, patch: ContainerPatch]
  setOrientation: [orientation: "VerticalLayout" | "HorizontalLayout"]
  remove: [path: string]
}>()

const t = useTranslation()
const target = computed(() => resolveSelection(props.doc, props.selection))

const controlGroups = computed((): InspectorPropertyGroup[] => {
  if (target.value?.kind !== "control") return []
  return buildControlInspectorGroups({
    control: target.value.node,
    path: target.value.path,
    jsonSchema: props.doc.jsonSchema,
    messages: t.value,
  })
})

/** Explicit open state for collapsible advanced groups; resets on selection change. */
const groupOpen = ref<Partial<Record<InspectorGroupId, boolean>>>({})

watch(
  () => (target.value?.kind === "control" ? target.value.path : null),
  () => {
    groupOpen.value = {}
  },
)

function isGroupExpanded(group: InspectorPropertyGroup): boolean {
  if (!group.collapsible) return true
  const explicit = groupOpen.value[group.id]
  if (explicit !== undefined) return explicit
  return group.defaultCollapsed === false
}

function toggleGroup(group: InspectorPropertyGroup) {
  if (!group.collapsible) return
  groupOpen.value = {
    ...groupOpen.value,
    [group.id]: !isGroupExpanded(group),
  }
}

function fieldValue(field: InspectorFieldDef): string | boolean {
  if (target.value?.kind !== "control") return ""
  return readControlInspectorField(
    target.value.node,
    target.value.path,
    field.id,
  )
}

function setField(fieldId: InspectorFieldId, value: unknown) {
  if (target.value?.kind !== "control") return
  const patch = patchFromInspectorField(fieldId, value, {
    control: target.value.node,
    jsonSchema: props.doc.jsonSchema,
  })
  if (!patch) return
  emit("updateControl", target.value.path, patch)
}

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

const containerTypeItems = computed(() => [
  { label: "VerticalLayout", value: "VerticalLayout" },
  { label: "HorizontalLayout", value: "HorizontalLayout" },
  { label: t.value.group, value: "Group" },
])

const panelTypeItems = computed(() => [
  { label: t.value.orientationVertical, value: "VerticalLayout" },
  { label: t.value.orientationHorizontal, value: "HorizontalLayout" },
])
</script>

<template>
  <aside
    class="w-80 shrink-0 flex flex-col border-l border-default bg-default overflow-y-auto"
    data-testid="inspector-panel"
  >
    <div class="px-4 py-3 border-b border-default">
      <h2 class="text-sm font-semibold">{{ t.inspectorTitle }}</h2>
      <p class="text-xs text-muted mt-0.5">
        {{ target ? selectionLabel(target) : t.nothingSelected }}
      </p>
    </div>

    <div v-if="!target" class="p-4 space-y-3 text-sm text-muted">
      <p>{{ t.selectHint }}</p>
      <UButton size="sm" color="neutral" variant="soft" @click="emit('selectPanel')">
        {{ t.editPanelRoot }}
      </UButton>
    </div>

    <div v-else-if="target.kind === 'panel'" class="p-4 space-y-4">
      <UFormField :label="t.rootOrientation" class="w-full">
        <USelect
          v-model="panelType"
          :items="panelTypeItems"
          value-key="value"
          class="w-full"
        />
      </UFormField>
      <p class="text-xs text-muted">
        {{ translate(t, "panelRootMapsTo", { type: target.panel.type }) }}
      </p>
    </div>

    <div v-else-if="target.kind === 'container'" class="p-4 space-y-4">
      <UFormField :label="t.layoutType" class="w-full">
        <USelect
          v-model="containerType"
          :items="containerTypeItems"
          value-key="value"
          class="w-full"
        />
      </UFormField>
      <UFormField :label="t.labelGroup" class="w-full">
        <UInput
          v-model="containerLabel"
          :placeholder="t.optionalGroupLabel"
          class="w-full"
        />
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
        {{ t.removeFromPanel }}
      </UButton>
    </div>

    <div
      v-else-if="target.kind === 'control'"
      class="p-4 space-y-4"
      data-testid="inspector-control"
    >
      <section
        v-for="group in controlGroups"
        :key="group.id"
        class="rounded-md border border-default bg-elevated/30 p-3"
        :data-testid="`inspector-group-${group.id}`"
        :data-group-kind="group.kind"
        :data-object-key="group.objectKey ?? undefined"
        :data-collapsible="group.collapsible ? 'true' : undefined"
        :data-expanded="isGroupExpanded(group) ? 'true' : 'false'"
        :data-slot-override="
          (group.id === 'basic' && generalRenderer) ||
          (group.id === 'options' && optionsRenderer) ||
          (group.id === 'rule' && ruleRenderer)
            ? 'true'
            : undefined
        "
      >
        <header class="flex items-center gap-1 min-w-0">
          <button
            v-if="group.collapsible"
            type="button"
            class="flex min-w-0 flex-1 items-center gap-1.5 text-left rounded-sm hover:bg-elevated/60 -mx-1 px-1 py-0.5"
            :data-testid="`inspector-group-toggle-${group.id}`"
            :aria-expanded="isGroupExpanded(group)"
            @click="toggleGroup(group)"
          >
            <UIcon
              :name="
                isGroupExpanded(group)
                  ? 'i-lucide-chevron-down'
                  : 'i-lucide-chevron-right'
              "
              class="size-3.5 text-muted shrink-0"
            />
            <span
              class="min-w-0 truncate whitespace-nowrap text-xs font-semibold tracking-wide uppercase text-muted"
            >
              {{ group.title }}
              <span
                v-if="group.subtitle"
                class="ml-1.5 normal-case font-normal tracking-normal text-[11px]"
              >
                （{{ group.subtitle }}）
              </span>
            </span>
          </button>
          <h3
            v-else
            class="min-w-0 truncate whitespace-nowrap text-xs font-semibold tracking-wide uppercase text-muted"
          >
            {{ group.title }}
            <span
              v-if="group.subtitle"
              class="ml-1.5 normal-case font-normal tracking-normal text-[11px]"
            >
              （{{ group.subtitle }}）
            </span>
          </h3>
          <UTooltip
            v-if="group.description"
            :text="group.description"
            :delay-duration="120"
            :disable-hoverable-content="true"
            :content="{ side: 'bottom', sideOffset: 6, collisionPadding: 8 }"
            :ui="{
              content: 'pointer-events-none h-auto max-w-56 items-start py-1.5',
              text: 'whitespace-normal text-left leading-snug',
            }"
          >
            <button
              type="button"
              class="inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-muted/60 text-[10px] font-semibold leading-none text-muted hover:bg-elevated hover:text-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              :aria-label="t.groupDescriptionHelp"
              :data-testid="`inspector-group-help-${group.id}`"
              @click.stop.prevent
              @pointerdown.stop
              @mousedown.stop
              @keydown.enter.stop
              @keydown.space.stop
            >
              ?
            </button>
          </UTooltip>
        </header>

        <div
          v-show="isGroupExpanded(group)"
          class="mt-3 w-full space-y-3 [&>*]:w-full [&_[data-slot=root]]:w-full [&_button[role=combobox]]:w-full [&_input]:w-full [&_select]:w-full [&_textarea]:w-full"
        >
          <component
            :is="generalRenderer"
            v-if="group.id === 'basic' && generalRenderer && selectionSlotProps"
            v-bind="selectionSlotProps"
          />
          <component
            :is="optionsRenderer"
            v-else-if="
              group.id === 'options' &&
              optionsRenderer &&
              (optionsSlotProps || selectionSlotProps)
            "
            v-bind="
              optionsSlotProps ?? {
                ...selectionSlotProps!,
                propsSchema: null,
              }
            "
          />
          <component
            :is="ruleRenderer"
            v-else-if="group.id === 'rule' && ruleRenderer && selectionSlotProps"
            v-bind="selectionSlotProps"
          />
          <template v-else>
            <template v-for="field in group.fields" :key="field.id">
              <p
                v-if="field.control === 'hint'"
                class="text-xs text-muted rounded-md border border-default bg-default/60 px-2 py-1.5"
                :data-testid="field.testId"
              >
                {{ field.description ?? field.label }}
              </p>

              <UFormField
                v-else-if="field.control === 'readonly-text'"
                :label="field.label"
                class="w-full"
              >
                <p
                  v-if="field.description"
                  class="text-[11px] text-muted leading-snug mb-1"
                >
                  {{ field.description }}
                </p>
                <p
                  class="text-xs font-mono break-all text-muted"
                  :data-testid="field.testId"
                >
                  {{ fieldValue(field) }}
                </p>
              </UFormField>

              <UFormField
                v-else-if="field.control === 'select'"
                :label="field.label"
                class="w-full"
              >
                <p
                  v-if="field.description"
                  class="text-[11px] text-muted leading-snug mb-1"
                >
                  {{ field.description }}
                </p>
                <select
                  class="w-full rounded-md border border-default bg-default px-2 py-1.5 text-sm"
                  :value="String(fieldValue(field))"
                  :data-testid="field.testId"
                  @change="
                    setField(
                      field.id,
                      ($event.target as HTMLSelectElement).value,
                    )
                  "
                >
                  <option
                    v-for="option in field.options ?? []"
                    :key="`${field.id}:${option.value}`"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </option>
                </select>
              </UFormField>

              <UFormField
                v-else-if="field.control === 'text'"
                :label="field.label"
                class="w-full"
              >
                <p
                  v-if="field.description"
                  class="text-[11px] text-muted leading-snug mb-1"
                >
                  {{ field.description }}
                </p>
                <UInput
                  :model-value="String(fieldValue(field))"
                  :placeholder="field.placeholder"
                  class="w-full"
                  :data-testid="field.testId"
                  @update:model-value="setField(field.id, $event)"
                />
              </UFormField>

              <UFormField
                v-else-if="field.control === 'textarea'"
                :label="field.label"
                class="w-full"
              >
                <p
                  v-if="field.description"
                  class="text-[11px] text-muted leading-snug mb-1"
                >
                  {{ field.description }}
                </p>
                <UTextarea
                  :model-value="String(fieldValue(field))"
                  :rows="2"
                  autoresize
                  class="w-full"
                  :data-testid="field.testId"
                  @update:model-value="setField(field.id, $event)"
                />
              </UFormField>

              <div v-else-if="field.control === 'checkbox'" class="w-full space-y-1">
                <UCheckbox
                  :model-value="Boolean(fieldValue(field))"
                  :label="field.label"
                  :data-testid="field.testId"
                  @update:model-value="setField(field.id, $event === true)"
                />
                <p v-if="field.description" class="text-[11px] text-muted pl-6">
                  {{ field.description }}
                </p>
              </div>
            </template>
          </template>
        </div>
      </section>

      <UButton
        block
        color="error"
        variant="soft"
        icon="i-lucide-trash-2"
        data-testid="inspector-remove"
        @click="emit('remove', target.path)"
      >
        {{
          isDetailPath(target.path) ? t.removeFromArrayItem : t.removeFromPanel
        }}
      </UButton>
    </div>
  </aside>
</template>
