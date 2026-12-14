import { propsToSchema } from "@jsonforms-studio/props-schema"

/**
 * Serializable designer options for the unknown / fallback control.
 * Founding scope (ADR-0016): no function props — only JSON-serializable fields.
 */
export interface UnknownControlProps {}

/** Library export — after Vite transform, this value is the propsSchema. */
export const unknownProps = propsToSchema<UnknownControlProps>()
