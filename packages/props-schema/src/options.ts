import type { PropsJsonSchema, PropsJsonSchemaProperty } from "./types.js"

export type { PropsJsonSchema, PropsJsonSchemaProperty }

/**
 * Read a single options value from a ui-schema `options` bag, applying
 * propsSchema defaults / clamping for number fields when possible.
 */
export function readOptionValue(
  options: Record<string, unknown> | undefined,
  key: string,
  property: PropsJsonSchemaProperty,
): unknown {
  const raw = options?.[key]
  if (raw === undefined || raw === null) {
    return property.default
  }
  if (property.type === "number" || property.type === "integer") {
    if (typeof raw !== "number" || !Number.isFinite(raw)) {
      return property.default
    }
    let next = property.type === "integer" ? Math.trunc(raw) : raw
    if (typeof property.minimum === "number") next = Math.max(property.minimum, next)
    if (typeof property.maximum === "number") next = Math.min(property.maximum, next)
    return next
  }
  if (property.type === "boolean") {
    return typeof raw === "boolean" ? raw : property.default
  }
  if (property.type === "string") {
    return typeof raw === "string" ? raw : property.default
  }
  return raw
}

/** List serializable option fields from a generated propsSchema (stable key order). */
export function listOptionFields(schema: PropsJsonSchema): Array<{
  key: string
  property: PropsJsonSchemaProperty
  required: boolean
}> {
  const required = new Set(schema.required ?? [])
  return Object.entries(schema.properties).map(([key, property]) => ({
    key,
    property,
    required: required.has(key),
  }))
}

/**
 * Coerce a designer panel input into a JSON-serializable options patch value.
 * Returns `undefined` when the value should not be written.
 */
export function coerceOptionInput(
  property: PropsJsonSchemaProperty,
  value: unknown,
): unknown {
  if (property.type === "number" || property.type === "integer") {
    const parsed = typeof value === "number" ? value : Number(value)
    if (!Number.isFinite(parsed)) return undefined
    let next = property.type === "integer" ? Math.round(parsed) : parsed
    if (typeof property.minimum === "number") next = Math.max(property.minimum, next)
    if (typeof property.maximum === "number") next = Math.min(property.maximum, next)
    return next
  }
  if (property.type === "boolean") {
    if (typeof value === "boolean") return value
    if (value === "true") return true
    if (value === "false") return false
    return undefined
  }
  if (property.type === "string") {
    return value == null ? undefined : String(value)
  }
  return value
}
