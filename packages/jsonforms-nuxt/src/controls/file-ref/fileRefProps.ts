import { propsToSchema } from "@jsonforms-studio/props-schema"

/**
 * Serializable designer options for the file-ref control in this UI library.
 *
 * Oriented toward OCR capture flows: card presentation, drag add/reorder,
 * and OCR-related hints. Founding scope (ADR-0016): no function props /
 * runtime-memory bindings — only JSON-serializable fields written into
 * `uiSchema.options`.
 *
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

  /**
   * How file references are presented. Card is the primary OCR capture UI;
   * list is a compact fallback.
   * @default "card"
   */
  presentation?: "card" | "list"

  /**
   * Enable drag-and-drop to add files and reorder references.
   * @default true
   */
  dragEnabled?: boolean

  /**
   * Enable OCR-oriented capture UX (badge, framing hints). Hosts run OCR;
   * this only configures the control surface.
   * @default true
   */
  ocrEnabled?: boolean

  /**
   * Preferred OCR language hint stored with the control options.
   * @default "auto"
   */
  ocrLanguage?: "auto" | "zh" | "en"

  /**
   * Card aspect preset for OCR document framing.
   * @default "id-card"
   */
  cardAspect?: "auto" | "id-card" | "a4"

  /**
   * Comma-separated accept filter for the file picker (MIME / extensions).
   * OCR flows typically prefer images and PDF.
   * @default "image/*,application/pdf"
   */
  accept?: string

  /**
   * Show a stub preview tile in card presentation.
   * @default true
   */
  showPreview?: boolean
}

/** Library export — after Vite transform, this value is the propsSchema. */
export const fileRefProps = propsToSchema<FileRefControlProps>()
