import { createContext, useContext } from "solid-js"
import type { JsonSchema, UISchemaElement } from "@jsonforms/core"

export type SolidJsonFormsContextValue = {
  schema: () => JsonSchema
  uischema: () => UISchemaElement
  data: () => Record<string, unknown>
  setData: (next: Record<string, unknown>) => void
  updateAt: (path: string, value: unknown) => void
}

export const SolidJsonFormsContext = createContext<SolidJsonFormsContextValue>()

export function useSolidJsonForms(): SolidJsonFormsContextValue {
  const ctx = useContext(SolidJsonFormsContext)
  if (!ctx) {
    throw new Error("SolidJsonFormsContext missing")
  }
  return ctx
}

/** Convert JSON Forms slash path (`/name` or `/address/street`) to dotted path. */
export function scopeToPath(scope: string): string {
  if (!scope || scope === "#") return ""
  const cleaned = scope.replace(/^#/, "").replace(/^\//, "")
  return cleaned.replace(/\//g, ".")
}

export function getAtPath(data: unknown, path: string): unknown {
  if (!path) return data
  const parts = path.split(".").filter(Boolean)
  let cur: unknown = data
  for (const part of parts) {
    if (cur == null || typeof cur !== "object") return undefined
    cur = (cur as Record<string, unknown>)[part]
  }
  return cur
}

export function setAtPath(
  data: Record<string, unknown>,
  path: string,
  value: unknown,
): Record<string, unknown> {
  if (!path) return (value as Record<string, unknown>) ?? {}
  const parts = path.split(".").filter(Boolean)
  const root: Record<string, unknown> = { ...data }
  let cur: Record<string, unknown> = root
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i]!
    const next = cur[key]
    const clone =
      next && typeof next === "object"
        ? Array.isArray(next)
          ? [...next]
          : { ...(next as Record<string, unknown>) }
        : {}
    cur[key] = clone
    cur = clone as Record<string, unknown>
  }
  cur[parts[parts.length - 1]!] = value
  return root
}

export function resolveSchema(
  root: JsonSchema,
  scope: string,
): JsonSchema | undefined {
  if (!scope || scope === "#") return root
  const path = scope.replace(/^#\/?/, "")
  const parts = path.split("/").filter(Boolean)
  let cur: unknown = root
  for (const part of parts) {
    if (part === "properties" || part === "items" || part === "definitions") {
      if (cur && typeof cur === "object") {
        cur = (cur as Record<string, unknown>)[part]
      } else {
        return undefined
      }
      continue
    }
    if (cur && typeof cur === "object") {
      cur = (cur as Record<string, unknown>)[part]
    } else {
      return undefined
    }
  }
  return cur as JsonSchema | undefined
}
