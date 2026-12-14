/**
 * `@jfs/control-file-ref-nuxt-ui` — in-repo DEMO control (not a full UI library).
 *
 * Real business controls belong in consumer monorepos, built with the primary
 * product `@jfs/props-schema` (Vite plugin). Export contract:
 * - `component` — UI control (no JSON Forms tester)
 * - `propsSchema` — build-generated from `FileRefControlProps`
 *
 * Optional companion `@jfs/jsonforms-*` packages own tester ranking.
 */
export { default as component } from "./FileRefControl.vue"
export { default as FileRefControl } from "./FileRefControl.vue"
export type { FileRefControlCopy } from "./copy"

export { propsSchema } from "./generated/propsSchema"
export type { FileRefControlProps } from "./props"

export {
  parseFileRefs,
  readMaxUploads,
  serializeFileRefs,
} from "./fileRef"

export { cn } from "./cn"
export type { ClassValue } from "./cn"
