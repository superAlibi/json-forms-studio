import { propsToSchema } from "@jsonforms-studio/props-schema"

/**
 * Serializable designer options for the boolean control.
 * Founding scope (ADR-0016): no function props — only JSON-serializable fields.
 * Currently no extra designer options beyond JSON Schema / uiSchema defaults.
 */
export interface BooleanControlProps {}

/** Library export — after Vite transform, this value is the propsSchema. */
export const booleanProps = propsToSchema<BooleanControlProps>()
