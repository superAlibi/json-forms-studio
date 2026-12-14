/**
 * `@jsonforms-studio/jsonforms-nuxt` — Nuxt UI **component library** for JSON Forms.
 *
 * A set of UI controls + layouts (directory per control), with `propsToSchema(...)`
 * markers scanned by `@jsonforms-studio/props-schema`'s Vite plugin. Owns tester ranking via
 * `nuxtUiRenderers`. Separate from designer packages (`@jsonforms-studio/vue*`,
 * `@jsonforms-studio/react-shadcn`).
 */
export { nuxtUiRenderers } from "./renderers"
export type { JsonFormsRendererRegistryEntry as NuxtUiRendererEntry } from "@jsonforms/core"

export {
  StringControl,
  stringProps,
  type StringControlProps,
} from "./controls/string"
export {
  NumberControl,
  numberProps,
  type NumberControlProps,
} from "./controls/number"
export {
  BooleanControl,
  booleanProps,
  type BooleanControlProps,
} from "./controls/boolean"
export {
  EnumControl,
  enumProps,
  type EnumControlProps,
} from "./controls/enum"
export {
  ArrayControl,
  arrayProps,
  type ArrayControlProps,
} from "./controls/array"
export {
  UnknownControl,
  unknownProps,
  type UnknownControlProps,
} from "./controls/unknown"
export {
  FileRefControl,
  FileRefField,
  fileRefProps,
  type FileRefControlProps,
  type FileRefControlCopy,
} from "./controls/file-ref"

export { default as LayoutRenderer } from "./layouts/LayoutRenderer.vue"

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
