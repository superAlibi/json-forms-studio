import { propsToSchema } from "@jfs/props-schema"

/**
 * Serializable designer options for the file-ref control in this UI library.
 *
 * Founding scope: no function props / runtime-memory bindings (ADR-0016).
 * Authors export `propsToSchema(...)`; the Vite plugin scans the library
 * directory and replaces the call with the generated propsSchema object.
 * Do not hand-export `from "./generated/propsSchema"`.
 */
export interface FileRefControlProps {
  /**
   * Maximum number of local file references this field may keep.
   * Written by designer options panels into `uiSchema.options.maxUploads`.
   * @default 1
   * @minimum 1
   * @maximum 20
   */
  maxUploads?: number
}

/** Library export — after Vite transform, this value is the propsSchema. */
export const fileRefProps = propsToSchema<FileRefControlProps>()
