/**
 * @jfs/jsonforms-nuxt-ui — JSON Forms adapter (Nuxt UI).
 * Owns tester ranking and renderer registration. Business controls such as
 * `@jfs/control-file-ref-nuxt-ui` export only `component` + `propsSchema`.
 * Separate from designer packages. Targets Tailwind CSS and exports `cn`.
 */
export { nuxtUiRenderers } from "./renderers"
export type { JsonFormsRendererRegistryEntry as NuxtUiRendererEntry } from "@jsonforms/core"

export { default as StringControl } from "./controls/StringControl.vue"
export { default as NumberControl } from "./controls/NumberControl.vue"
export { default as BooleanControl } from "./controls/BooleanControl.vue"
export { default as EnumControl } from "./controls/EnumControl.vue"
export { default as FileRefControl } from "./controls/FileRefControl.vue"
export { default as ArrayControl } from "./controls/ArrayControl.vue"
export { default as UnknownControl } from "./controls/UnknownControl.vue"
export { default as LayoutRenderer } from "./layouts/LayoutRenderer.vue"

export { cn } from "./cn"
export type { ClassValue } from "./cn"

export {
  useControlBinding,
  readMaxUploads,
  parseFileRefs,
  serializeFileRefs,
} from "./useControl"

export {
  setJsonFormsNuxtUiLocale,
  jsonFormsNuxtUiLocale,
  jsonFormsNuxtUiMessages,
  jsonFormsNuxtUiEn,
  jsonFormsNuxtUiZh,
  formatMessage,
} from "./i18n"
export type {
  JsonFormsNuxtUiLocale,
  JsonFormsNuxtUiMessages,
} from "./i18n"
