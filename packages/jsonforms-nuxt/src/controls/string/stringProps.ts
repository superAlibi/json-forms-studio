import { propsToSchema } from "@jsonforms-studio/props-schema"

/**
 * Serializable designer options for the string control.
 * Founding scope (ADR-0016): no function props — only JSON-serializable fields.
 * Currently no extra designer options beyond JSON Schema / uiSchema defaults.
 */
export interface StringControlProps {}

/** Library export — after Vite transform, this value is the propsSchema. */
export const stringProps = propsToSchema<StringControlProps>()
