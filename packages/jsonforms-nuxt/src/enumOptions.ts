import type { JsonSchema } from "@jsonforms/core"

export type SchemaEnumOption = {
  label: string
  value: string | number | boolean
}

type OneOfLike = {
  const?: unknown
  title?: unknown
  description?: unknown
  enum?: unknown
}

function asOneOfList(schema: JsonSchema | undefined): OneOfLike[] {
  if (!schema || typeof schema !== "object") return []
  const record = schema as JsonSchema & {
    oneOf?: unknown
    anyOf?: unknown
  }
  if (Array.isArray(record.oneOf)) return record.oneOf as OneOfLike[]
  if (Array.isArray(record.anyOf)) return record.anyOf as OneOfLike[]
  return []
}

/**
 * Resolve select options from a JSON Schema property.
 * Prefers `oneOf` / `anyOf` entries with `const` + `title` (and description).
 * Falls back to bare `enum` (+ optional ui-schema `enumTitles`).
 */
export function listSchemaEnumOptions(
  schema: JsonSchema | undefined | null,
  options?: {
    /** uiSchema.options.enumTitles parallel to schema.enum */
    enumTitles?: unknown
    /** Locale-aware label override for a const value (after schema title). */
    translateLabel?: (value: string | number | boolean, title: string) => string
  },
): SchemaEnumOption[] {
  if (!schema) return []

  const combinators = asOneOfList(schema)
  if (combinators.length > 0) {
    const fromConst = combinators
      .map((entry) => {
        if (entry.const === undefined) return null
        const value = entry.const as string | number | boolean
        if (
          typeof value !== "string" &&
          typeof value !== "number" &&
          typeof value !== "boolean"
        ) {
          return null
        }
        const title =
          typeof entry.title === "string" && entry.title.trim() !== ""
            ? entry.title
            : String(value)
        const label = options?.translateLabel?.(value, title) ?? title
        return { label, value }
      })
      .filter((item): item is SchemaEnumOption => item != null)
    if (fromConst.length > 0) return fromConst
  }

  const values = schema.enum
  if (!Array.isArray(values) || values.length === 0) return []

  const titles = Array.isArray(options?.enumTitles)
    ? (options.enumTitles as unknown[])
    : []

  return values
    .map((raw, index) => {
      if (
        typeof raw !== "string" &&
        typeof raw !== "number" &&
        typeof raw !== "boolean"
      ) {
        return null
      }
      const titled =
        typeof titles[index] === "string" && String(titles[index]).trim() !== ""
          ? String(titles[index])
          : String(raw)
      const label = options?.translateLabel?.(raw, titled) ?? titled
      return { label, value: raw }
    })
    .filter((item): item is SchemaEnumOption => item != null)
}
