import { useJsonFormsControl } from "@jsonforms/vue"

/** Shared control binding used by the Nuxt UI JSON Forms renderers. */
export function useControlBinding(props: Record<string, unknown>) {
  return useJsonFormsControl(props as never)
}

/** File-ref value helpers live on the business control package (Vue-free subpath). */
export {
  parseFileRefs,
  readMaxUploads,
  serializeFileRefs,
} from "@jfs/control-file-ref-nuxt-ui/file-ref"
