<script setup lang="ts">
import { computed } from "vue"
import { rendererProps, DispatchRenderer } from "@jsonforms/vue"
import type { ControlElement, JsonSchema, UISchemaElement } from "@jsonforms/core"
import { formatMessage, jsonFormsNuxtUiMessages } from "../../i18n"
import { useControlBinding } from "../../useControl"

defineOptions({ name: "NuxtUiArrayControl" })

type ItemSchema = JsonSchema & {
  type?: string | string[]
  properties?: Record<string, JsonSchema>
  enum?: unknown[]
}

const DETAIL_LAYOUT_TYPES = new Set(["VerticalLayout", "HorizontalLayout", "Group"])

/**
 * Array renderer for the Nuxt UI preview.
 * - Primitive items render one editable field per item at `path.index`.
 * - Object items render `options.detail` (or a generated layout) per item.
 */
const props = defineProps({
  ...rendererProps<ControlElement>(),
})

const { control, handleChange } = useControlBinding(
  props as unknown as Record<string, unknown>,
)

const items = computed(() =>
  Array.isArray(control.value?.data) ? control.value.data : [],
)

const itemSchema = computed((): ItemSchema => {
  const schemaItems = (control.value?.schema as { items?: unknown } | undefined)
    ?.items
  if (schemaItems && typeof schemaItems === "object" && !Array.isArray(schemaItems)) {
    return schemaItems as ItemSchema
  }
  return { type: "string" }
})

const itemType = computed(() => {
  const type = itemSchema.value.type
  if (typeof type === "string") return type
  if (Array.isArray(type)) return type.find((t) => t !== "null") ?? "string"
  if (itemSchema.value.properties) return "object"
  return "string"
})

const itemIsObject = computed(() => itemType.value === "object")
const itemHasEnum = computed(() => Array.isArray(itemSchema.value.enum))

/** Detail layout for object items: the control's own detail, else generated. */
const detailUiSchema = computed((): UISchemaElement => {
  const raw = control.value?.uischema?.options?.detail as
    | { type?: unknown; elements?: unknown }
    | undefined
  if (
    raw &&
    typeof raw === "object" &&
    typeof raw.type === "string" &&
    DETAIL_LAYOUT_TYPES.has(raw.type) &&
    Array.isArray(raw.elements)
  ) {
    return raw as unknown as UISchemaElement
  }
  const properties = itemSchema.value.properties ?? {}
  return {
    type: "VerticalLayout",
    elements: Object.entries(properties).map(([key, child]) => ({
      type: "Control",
      scope: `#/properties/${key}`,
      label: typeof child?.title === "string" ? child.title : key,
    })),
  } as unknown as UISchemaElement
})

/** Per-item control for primitive items; `#` binds the item value itself. */
const primitiveUiSchema = computed(
  () =>
    ({ type: "Control", scope: "#", label: false }) as unknown as UISchemaElement,
)

const addItemLabel = computed(() => jsonFormsNuxtUiMessages.value.addItem)
const removeItemLabel = computed(() => jsonFormsNuxtUiMessages.value.removeItem)
const copy = computed(() => jsonFormsNuxtUiMessages.value)

function itemLabel(index: number): string {
  return formatMessage(copy.value.itemLabel, { index: index + 1 })
}

function itemPath(index: number): string {
  return `${control.value.path}.${index}`
}

function defaultItem(): unknown {
  if (itemIsObject.value) return {}
  if (itemHasEnum.value) return itemSchema.value.enum?.[0] ?? ""
  switch (itemType.value) {
    case "number":
    case "integer":
      return 0
    case "boolean":
      return false
    default:
      return ""
  }
}

function addItem() {
  handleChange(control.value.path, [...items.value, defaultItem()])
}

function removeItem(index: number) {
  handleChange(
    control.value.path,
    items.value.filter((_, i) => i !== index),
  )
}
</script>

<template>
  <div
    v-if="control.visible"
    class="w-full space-y-2"
    data-testid="nuxt-array-control"
    :data-path="control.path"
    :data-item-kind="itemIsObject ? 'object' : 'primitive'"
    :data-item-count="String(items.length)"
  >
    <p class="text-sm font-medium">
      {{ control.label }}<span v-if="control.required" class="text-error"> *</span>
    </p>
    <p v-if="control.description" class="text-xs text-muted">{{ control.description }}</p>
    <div
      v-for="(_item, index) in items"
      :key="`${control.path}-${index}`"
      class="space-y-2 rounded-md border border-default p-2"
      data-testid="nuxt-array-item"
      :data-index="String(index)"
    >
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs text-muted" data-testid="nuxt-array-item-label">
          {{ itemLabel(index) }}
        </span>
        <UButton
          size="xs"
          color="neutral"
          variant="ghost"
          :disabled="!control.enabled"
          data-testid="nuxt-array-remove-item"
          @click="removeItem(index)"
        >
          {{ removeItemLabel }}
        </UButton>
      </div>
      <DispatchRenderer
        v-if="itemIsObject"
        :schema="itemSchema"
        :uischema="detailUiSchema"
        :path="itemPath(index)"
        :enabled="control.enabled"
        :renderers="control.renderers"
        :cells="control.cells"
      />
      <DispatchRenderer
        v-else
        :schema="itemSchema"
        :uischema="primitiveUiSchema"
        :path="itemPath(index)"
        :enabled="control.enabled"
        :renderers="control.renderers"
        :cells="control.cells"
      />
    </div>
    <UButton
      size="xs"
      color="neutral"
      variant="soft"
      :disabled="!control.enabled"
      data-testid="nuxt-array-add-item"
      @click="addItem"
    >
      {{ addItemLabel }}
    </UButton>
  </div>
</template>
