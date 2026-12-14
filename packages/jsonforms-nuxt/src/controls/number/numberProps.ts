import { propsToSchema } from "@jsonforms-studio/props-schema"

/**
 * Serializable designer options for the number control.
 * Founding scope (ADR-0016): no function props — only JSON-serializable fields.
 * Currently no extra designer options beyond JSON Schema / uiSchema defaults.
 */
export interface NumberControlProps {}

/** Library export — after Vite transform, this value is the propsSchema. */
export const numberProps = propsToSchema<NumberControlProps>()
