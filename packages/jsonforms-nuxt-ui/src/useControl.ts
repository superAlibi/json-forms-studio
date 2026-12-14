import { useJsonFormsControl } from "@jsonforms/vue"

/** Shared control binding used by the Nuxt UI JSON Forms renderers. */
export function useControlBinding(props: Record<string, unknown>) {
  return useJsonFormsControl(props as never)
}

export {
  parseFileRefs,
  readMaxUploads,
  serializeFileRefs,
} from "./fileRef"
