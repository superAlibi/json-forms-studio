/**
 * Minimal JSON Schema subset emitted for control package propsSchema.
 * Only serializable scalar / object / array shapes — no functions, slots, or events.
 */
export type PropsJsonSchema = {
  $schema?: string
  $id?: string
  title?: string
  description?: string
  type: "object"
  properties: Record<string, PropsJsonSchemaProperty>
  required?: string[]
  additionalProperties?: boolean
}

/** oneOf entry for labeled enums (`const` + `title`), preferred over bare `enum`. */
export type PropsJsonSchemaOneOf = {
  const: string | number | boolean
  title?: string
  description?: string
  type?: "string" | "number" | "integer" | "boolean"
}

export type PropsJsonSchemaProperty = {
  type?: "string" | "number" | "integer" | "boolean" | "array" | "object"
  description?: string
  default?: unknown
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
  /** @deprecated Prefer `oneOf` with `const` + `title` for designer labels. */
  enum?: Array<string | number | boolean>
  oneOf?: PropsJsonSchemaOneOf[]
  items?: PropsJsonSchemaProperty
  properties?: Record<string, PropsJsonSchemaProperty>
  required?: string[]
}

export type GeneratePropsSchemaOptions = {
  /** Absolute or cwd-relative path to the TypeScript file that declares the props interface. */
  input: string
  /** Exported interface / type alias name to convert. */
  interfaceName: string
  /** Optional title for the root schema object. */
  title?: string
  /** Extra property names to skip even when they are serializable (e.g. modelValue). */
  excludeProps?: string[]
}

export type WritePropsSchemaOptions = GeneratePropsSchemaOptions & {
  /** Output path for the generated TypeScript module (exports `propsSchema`). */
  outFile: string
}
