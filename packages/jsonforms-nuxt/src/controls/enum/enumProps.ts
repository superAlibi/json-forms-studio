import { propsToSchema } from "@jsonforms-studio/props-schema"

/**
 * Serializable designer options for the enum / oneOf-select control.
 * Founding scope (ADR-0016): no function props — only JSON-serializable fields.
 * Option labels come from the bound JSON Schema (`oneOf` const+title / `enum`).
 */
export interface EnumControlProps {}

/** Library export — after Vite transform, this value is the propsSchema. */
export const enumProps = propsToSchema<EnumControlProps>()
