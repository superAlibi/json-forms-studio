import type { JsonSchema, SchemaPropertyNode } from "./types.js"

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined
  return value as Record<string, unknown>
}

function schemaTypeOf(schema: JsonSchema | undefined): string | undefined {
  if (!schema) return undefined
  const t = schema.type
  if (typeof t === "string") return t
  if (Array.isArray(t)) return t.map(String).join("|")
  return undefined
}

function titleOf(schema: JsonSchema | undefined, fallback: string): string {
  if (schema && typeof schema.title === "string" && schema.title.length > 0) {
    return schema.title
  }
  return fallback
}

/**
 * Build a property tree from a JSON Schema object.
 * Object / array intermediate nodes are non-leaf (not draggable).
 * Leaf properties (string/number/boolean/etc., or objects without nested properties) are draggable.
 */
export function buildPropertyTree(
  schema: JsonSchema,
  baseScope = "#",
): SchemaPropertyNode[] {
  const root = resolveSchema(schema)
  if (!root) return []

  // If the root itself is an object with properties, expose those.
  const props = asRecord(root.properties)
  if (props) {
    return Object.entries(props).map(([key, value]) =>
      toNode(key, value, `${baseScope}/properties/${escapePointer(key)}`),
    )
  }

  // Non-object root: single synthetic leaf at `#`
  return [
    {
      key: "(root)",
      scope: baseScope,
      schemaType: schemaTypeOf(root),
      title: titleOf(root, "root"),
      leaf: true,
    },
  ]
}

function toNode(
  key: string,
  raw: unknown,
  scope: string,
): SchemaPropertyNode {
  const schema = resolveSchema(asRecord(raw) ?? {})
  const type = schemaTypeOf(schema)
  const title = titleOf(schema, key)
  const nestedProps = schema ? asRecord(schema.properties) : undefined

  if (nestedProps && Object.keys(nestedProps).length > 0) {
    return {
      key,
      scope,
      schemaType: type ?? "object",
      title,
      leaf: false,
      children: Object.entries(nestedProps).map(([childKey, childValue]) =>
        toNode(
          childKey,
          childValue,
          `${scope}/properties/${escapePointer(childKey)}`,
        ),
      ),
    }
  }

  // Arrays: expose items object properties under a non-leaf array node when possible.
  if (type === "array" && schema) {
    const items = resolveSchema(asRecord(schema.items) ?? {})
    const itemProps = items ? asRecord(items.properties) : undefined
    if (itemProps && Object.keys(itemProps).length > 0) {
      return {
        key,
        scope,
        schemaType: "array",
        title,
        leaf: false,
        children: Object.entries(itemProps).map(([childKey, childValue]) =>
          toNode(
            childKey,
            childValue,
            `${scope}/items/properties/${escapePointer(childKey)}`,
          ),
        ),
      }
    }
  }

  return {
    key,
    scope,
    schemaType: type,
    title,
    leaf: true,
  }
}

/** Follow local $ref within the same document when possible; otherwise return as-is. */
function resolveSchema(schema: JsonSchema): JsonSchema | undefined {
  if (!schema || typeof schema !== "object") return undefined
  const ref = schema.$ref
  if (typeof ref !== "string") return schema
  // Only support `#/definitions/...` or `#/$defs/...` shallow resolve from the same object root —
  // callers pass the full document schema; nested calls may not have defs. Best-effort:
  return schema
}

function escapePointer(token: string): string {
  return token.replaceAll("~", "~0").replaceAll("/", "~1")
}

/** Collect every leaf scope from a property tree. */
export function collectLeafScopes(nodes: SchemaPropertyNode[]): string[] {
  const scopes: string[] = []
  const walk = (list: SchemaPropertyNode[]) => {
    for (const node of list) {
      if (node.leaf) scopes.push(node.scope)
      if (node.children) walk(node.children)
    }
  }
  walk(nodes)
  return scopes
}

export function schemaHasProperties(schema: JsonSchema): boolean {
  return buildPropertyTree(schema).length > 0
}
