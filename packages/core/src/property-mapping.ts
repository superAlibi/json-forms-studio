import type {
  ContainerNode,
  ControlNode,
  JsonSchema,
  LayoutElement,
  SchemaPropertyNode,
} from "./types.js"

export type PalettePropertyKind = "leaf" | "object" | "array"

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

function unescapePointer(token: string): string {
  return token.replaceAll("~1", "/").replaceAll("~0", "~")
}

function escapePointer(token: string): string {
  return token.replaceAll("~", "~0").replaceAll("/", "~1")
}

/**
 * Resolve a `#/...` JSON Pointer against a schema document (best-effort).
 */
export function resolveSchemaAtPointer(
  root: JsonSchema,
  pointer: string,
): JsonSchema | undefined {
  if (!pointer.startsWith("#")) return undefined
  if (pointer === "#" || pointer === "#/") return root
  if (!pointer.startsWith("#/")) return undefined
  const parts = pointer
    .slice(2)
    .split("/")
    .map(unescapePointer)
  let current: unknown = root
  for (const part of parts) {
    if (!current || typeof current !== "object") return undefined
    current = (current as Record<string, unknown>)[part]
  }
  return asRecord(current)
}

/** Classify a schema node for palette drag mapping. */
export function classifyPropertySchema(
  schema: JsonSchema | undefined,
): PalettePropertyKind {
  if (!schema) return "leaf"
  const type = schemaTypeOf(schema)
  const props = asRecord(schema.properties)
  if (type === "array") return "array"
  if ((type === "object" || props) && props && Object.keys(props).length > 0) {
    return "object"
  }
  return "leaf"
}

export function classifyPropertyNode(
  node: Pick<SchemaPropertyNode, "leaf" | "schemaType">,
): PalettePropertyKind {
  if (node.schemaType === "array") return "array"
  if (!node.leaf && (node.schemaType === "object" || !node.schemaType)) {
    return "object"
  }
  if (!node.leaf) {
    // Non-leaf without clear type: treat expandable object-like nodes as object.
    return node.schemaType === "array" ? "array" : "object"
  }
  return "leaf"
}

/**
 * Collect layout children for an object Group.
 * Leaves and arrays become Controls. Nested objects become nested Groups
 * so schema nesting (for example Address → Coordinates) is preserved.
 */
export function collectObjectChildControls(
  objectSchema: JsonSchema,
  objectScope: string,
): LayoutElement[] {
  const props = asRecord(objectSchema.properties)
  if (!props) return []
  const children: LayoutElement[] = []
  for (const [key, raw] of Object.entries(props)) {
    const childSchema = asRecord(raw) ?? {}
    const childScope = `${objectScope}/properties/${escapePointer(key)}`
    const kind = classifyPropertySchema(childSchema)
    if (kind === "object") {
      children.push(buildObjectGroup(childSchema, childScope, titleOf(childSchema, key)))
      continue
    }
    if (kind === "array") {
      children.push(buildArrayControl(childSchema, childScope, titleOf(childSchema, key)))
      continue
    }
    const control: ControlNode = {
      type: "Control",
      scope: childScope,
    }
    const label = titleOf(childSchema, key)
    if (label !== key || childSchema.title) {
      control.label = titleOf(childSchema, key)
    } else {
      control.label = key
    }
    children.push(control)
  }
  return children
}

/**
 * JSON Forms array Control: scope points at the array; object items get an
 * inline `options.detail` VerticalLayout with **item-relative** scopes.
 */
export function buildArrayControl(
  arraySchema: JsonSchema,
  scope: string,
  label?: string | boolean,
): ControlNode {
  const control: ControlNode = {
    type: "Control",
    scope,
  }
  if (label !== undefined) {
    control.label = label
  } else {
    control.label = titleOf(arraySchema, scope.split("/").pop() || "array")
  }

  const items = asRecord(arraySchema.items)
  const itemProps = items ? asRecord(items.properties) : undefined
  if (itemProps && Object.keys(itemProps).length > 0) {
    control.options = {
      detail: {
        type: "VerticalLayout",
        elements: Object.entries(itemProps).map(([key, raw]) => {
          const child = asRecord(raw) ?? {}
          const el: ControlNode = {
            type: "Control",
            scope: `#/properties/${escapePointer(key)}`,
          }
          const title = titleOf(child, key)
          if (title) el.label = title
          return el
        }),
      },
    }
  }

  return control
}

export function buildObjectGroup(
  objectSchema: JsonSchema,
  scope: string,
  label?: string | boolean,
): ContainerNode {
  const fallback = scope.split("/").pop() || "Group"
  const groupLabel =
    typeof label === "string"
      ? label
      : label === false
        ? undefined
        : titleOf(objectSchema, fallback)
  const group: ContainerNode = {
    type: "Group",
    elements: collectObjectChildControls(objectSchema, scope),
  }
  if (groupLabel !== undefined) {
    group.label = groupLabel
  }
  return group
}

/**
 * Map a palette property drop to panel node(s).
 * - leaf → single Control
 * - object → Group with nested Groups for nested objects (`asGroup` defaults true)
 * - object → the same nested Groups when `asGroup` is false is no longer used;
 *   object drops keep schema nesting wherever they land
 * - array → single array Control with optional detail
 */
export function mapPalettePropertyDrop(
  jsonSchema: JsonSchema,
  scope: string,
  options?: {
    label?: string | boolean
    /** When true (default), wrap object props in a Group. */
    asGroup?: boolean
    propertyKind?: PalettePropertyKind
  },
): { nodes: Array<ContainerNode | ControlNode>; kind: PalettePropertyKind } {
  const schema = resolveSchemaAtPointer(jsonSchema, scope)
  const kind =
    options?.propertyKind ??
    classifyPropertySchema(schema)

  if (kind === "array" && schema) {
    return {
      kind,
      nodes: [buildArrayControl(schema, scope, options?.label)],
    }
  }

  if (kind === "object" && schema) {
    const asGroup = options?.asGroup !== false
    if (asGroup) {
      return { kind, nodes: [buildObjectGroup(schema, scope, options?.label)] }
    }
    return {
      kind,
      nodes: collectObjectChildControls(schema, scope),
    }
  }

  const control: ControlNode = {
    type: "Control",
    scope,
  }
  if (options?.label !== undefined) {
    control.label = options.label
  } else if (schema) {
    control.label = titleOf(schema, scope.split("/").pop() || scope)
  }
  return { kind: "leaf", nodes: [control] }
}
