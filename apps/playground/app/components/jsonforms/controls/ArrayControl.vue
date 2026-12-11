<script lang="ts">
import { defineComponent } from "vue"
import { rendererProps, DispatchRenderer } from "@jsonforms/vue"
import type { ControlElement, JsonSchema, UISchemaElement } from "@jsonforms/core"
import { playgroundMessages } from "../../../i18n/locale"
import { formatMessage } from "../../../i18n/messages"
import { useControlBinding } from "../useControl"

type ItemSchema = JsonSchema & {
  type?: string | string[]
  properties?: Record<string, JsonSchema>
  enum?: unknown[]
}

const DETAIL_LAYOUT_TYPES = new Set(["VerticalLayout", "HorizontalLayout", "Group"])

/**
 * Array renderer for the Nuxt UI preview.
 * - Primitive items (`items.type` string/number/integer/boolean, or enum) render
 *   one editable field per item at `path.index`.
 * - Object items render the control's `options.detail` layout (item-relative
 *   scopes, as the designer writes them) once per item, or a generated layout
 *   when the control has no detail.
 * Items can be added and removed; every edit writes back to the array data.
 */
export default defineComponent({
  name: "NuxtUiArrayControl",
  components: { DispatchRenderer },
  props: {
    ...rendererProps<ControlElement>(),
  },
  setup(props) {
    return useControlBinding(props as unknown as Record<string, unknown>)
  },
  computed: {
    items(): unknown[] {
      return Array.isArray(this.control?.data) ? this.control.data : []
    },
    itemSchema(): ItemSchema {
      const items = (this.control?.schema as { items?: unknown } | undefined)?.items
      if (items && typeof items === "object" && !Array.isArray(items)) {
        return items as ItemSchema
      }
      return { type: "string" }
    },
    itemType(): string {
      const type = this.itemSchema.type
      if (typeof type === "string") return type
      if (Array.isArray(type)) return type.find((t) => t !== "null") ?? "string"
      if (this.itemSchema.properties) return "object"
      return "string"
    },
    itemIsObject(): boolean {
      return this.itemType === "object"
    },
    itemHasEnum(): boolean {
      return Array.isArray(this.itemSchema.enum)
    },
    /** Detail layout for object items: the control's own detail, else generated. */
    detailUiSchema(): UISchemaElement {
      const raw = this.control?.uischema?.options?.detail as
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
      const props = this.itemSchema.properties ?? {}
      return {
        type: "VerticalLayout",
        elements: Object.entries(props).map(([key, child]) => ({
          type: "Control",
          scope: `#/properties/${key}`,
          label: typeof child?.title === "string" ? child.title : key,
        })),
      } as unknown as UISchemaElement
    },
    /** Per-item control for primitive items; `#` binds the item value itself. */
    primitiveUiSchema(): UISchemaElement {
      return { type: "Control", scope: "#", label: false } as unknown as UISchemaElement
    },
    addItemLabel(): string {
      return playgroundMessages.value.addItem
    },
    removeItemLabel(): string {
      return playgroundMessages.value.removeItem
    },
    copy() {
      return playgroundMessages.value
    },
  },
  methods: {
    itemLabel(index: number): string {
      return formatMessage(this.copy.itemLabel, { index: index + 1 })
    },
    itemPath(index: number): string {
      return `${this.control.path}.${index}`
    },
    defaultItem(): unknown {
      if (this.itemIsObject) return {}
      if (this.itemHasEnum) return this.itemSchema.enum?.[0] ?? ""
      switch (this.itemType) {
        case "number":
        case "integer":
          return 0
        case "boolean":
          return false
        default:
          return ""
      }
    },
    addItem() {
      const next = [...this.items, this.defaultItem()]
      this.handleChange(this.control.path, next)
    },
    removeItem(index: number) {
      const next = this.items.filter((_, i) => i !== index)
      this.handleChange(this.control.path, next)
    },
  },
})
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
