/**
 * `@jfs/jsonforms-nuxt` — Nuxt UI **component library** for JSON Forms.
 *
 * A set of UI controls + layouts (directory), with `propsToSchema(...)` markers
 * scanned by `@jfs/props-schema`'s Vite plugin. Owns tester ranking via
 * `nuxtUiRenderers`. Separate from designer packages (`@jfs/vue*`,
 * `@jfs/react-shadcn`).
 */
export { nuxtUiRenderers } from "./renderers"
export type { JsonFormsRendererRegistryEntry as NuxtUiRendererEntry } from "@jsonforms/core"

export { default as StringControl } from "./controls/StringControl.vue"
export { default as NumberControl } from "./controls/NumberControl.vue"
export { default as BooleanControl } from "./controls/BooleanControl.vue"
export { default as EnumControl } from "./controls/EnumControl.vue"
export { default as FileRefField } from "./controls/FileRefField.vue"
export { default as FileRefControl } from "./controls/FileRefControl.vue"
export { default as ArrayControl } from "./controls/ArrayControl.vue"
export { default as UnknownControl } from "./controls/UnknownControl.vue"
export { default as LayoutRenderer } from "./layouts/LayoutRenderer.vue"

/** propsToSchema marker — Vite replaces this with the generated propsSchema. */
export { fileRefProps, type FileRefControlProps } from "./controls/fileRefProps"

export { cn } from "./cn"
export type { ClassValue } from "./cn"

export {
  useControlBinding,
  readFileRefOptions,
  readMaxUploads,
  parseFileRefs,
  reorderFileRefs,
  serializeFileRefs,
  type FileRefResolvedOptions,
} from "./useControl"

export { listSchemaEnumOptions, type SchemaEnumOption } from "./enumOptions"

export {
  setJsonFormsNuxtUiLocale,
  jsonFormsNuxtUiLocale,
  jsonFormsNuxtUiMessages,
  jsonFormsNuxtUiEn,
  jsonFormsNuxtUiZh,
  formatMessage,
  resolveEnumOptionLabel,
} from "./i18n"
export type {
  JsonFormsNuxtUiLocale,
  JsonFormsNuxtUiMessages,
} from "./i18n"
