import { buildPropertyTree } from "../schema.js"
import { resolveSchemaAtPointer } from "../property-mapping.js"
import type {
  ControlNode,
  ControlRule,
  JsonSchema,
  SchemaPropertyNode,
} from "../types.js"

export const RULE_EFFECTS = ["HIDE", "SHOW", "ENABLE", "DISABLE"] as const
export type RuleEffect = (typeof RULE_EFFECTS)[number]

/** `eq` writes a const schema; `not` wraps that const. */
export type RuleConditionOperator = "eq" | "not"

export type RuleConditionField = {
  scope: string
  label: string
  schemaType?: string
  /** Present when the linked field is an enum / oneOf-const schema. */
  enumValues?: unknown[]
}

export type ControlRuleForm = {
  scope: string
  operator: RuleConditionOperator
  /** Display / edit string for the condition const. */
  constValue: string
  effect: RuleEffect | ""
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined
  return value as Record<string, unknown>
}

function schemaTypeOf(schema: JsonSchema | undefined): string | undefined {
  if (!schema) return undefined
  const t = schema.type
  if (typeof t === "string") return t
  if (Array.isArray(t) && typeof t[0] === "string") return t[0]
  return undefined
}

/** JSON Schema `enum`, or `oneOf` entries that each carry `const`. */
export function schemaEnumValues(schema: JsonSchema | undefined): unknown[] | undefined {
  if (!schema) return undefined
  if (Array.isArray(schema.enum) && schema.enum.length > 0) {
    return [...schema.enum]
  }
  if (!Array.isArray(schema.oneOf) || schema.oneOf.length === 0) return undefined
  const values: unknown[] = []
  for (const entry of schema.oneOf) {
    const rec = asRecord(entry)
    if (!rec || !("const" in rec)) return undefined
    values.push(rec.const)
  }
  return values.length > 0 ? values : undefined
}

function collectLeafFields(
  nodes: SchemaPropertyNode[],
  jsonSchema: JsonSchema,
  out: RuleConditionField[],
): void {
  for (const node of nodes) {
    if (node.leaf && node.draggable) {
      const schema = resolveSchemaAtPointer(jsonSchema, node.scope)
      out.push({
        scope: node.scope,
        label: node.title && node.title !== node.key ? `${node.title} (${node.key})` : node.key,
        schemaType: node.schemaType ?? schemaTypeOf(schema),
        enumValues: schemaEnumValues(schema),
      })
    }
    if (node.children) collectLeafFields(node.children, jsonSchema, out)
  }
}

/** Linked-field choices from the document JSON Schema (leaf properties). */
export function listRuleConditionFields(
  jsonSchema: JsonSchema,
): RuleConditionField[] {
  const fields: RuleConditionField[] = []
  collectLeafFields(buildPropertyTree(jsonSchema), jsonSchema, fields)
  return fields
}

export function findRuleConditionField(
  jsonSchema: JsonSchema,
  scope: string,
): RuleConditionField | undefined {
  return listRuleConditionFields(jsonSchema).find((field) => field.scope === scope)
}

export function isRuleEffect(value: unknown): value is RuleEffect {
  return (
    value === "HIDE" ||
    value === "SHOW" ||
    value === "ENABLE" ||
    value === "DISABLE"
  )
}

function constToDisplay(value: unknown): string {
  if (value === undefined) return ""
  if (typeof value === "string") return value
  if (typeof value === "number" || typeof value === "boolean") return String(value)
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

function parseConstValue(
  raw: string,
  field: RuleConditionField | undefined,
): unknown {
  if (field?.enumValues) {
    const match = field.enumValues.find((item) => constToDisplay(item) === raw)
    if (match !== undefined) return match
  }
  const type = field?.schemaType
  if (type === "boolean") {
    if (raw === "true") return true
    if (raw === "false") return false
  }
  if (type === "integer" || type === "number") {
    if (raw.trim() === "") return raw
    const n = Number(raw)
    if (Number.isFinite(n)) return type === "integer" ? Math.trunc(n) : n
  }
  return raw
}

function readConstSchema(schema: unknown): {
  operator: RuleConditionOperator
  constValue: string
} {
  const rec = asRecord(schema)
  if (!rec) return { operator: "eq", constValue: "" }
  if ("not" in rec) {
    const inner = asRecord(rec.not)
    if (inner && "const" in inner) {
      return { operator: "not", constValue: constToDisplay(inner.const) }
    }
    return { operator: "not", constValue: "" }
  }
  if ("const" in rec) {
    return { operator: "eq", constValue: constToDisplay(rec.const) }
  }
  return { operator: "eq", constValue: "" }
}

/** Read the inspector condition + effect form from a Control rule. */
export function readControlRuleForm(control: ControlNode): ControlRuleForm {
  const rule = control.rule
  if (!rule) {
    return { scope: "", operator: "eq", constValue: "", effect: "" }
  }
  const condition = rule.condition
  const scope =
    condition && typeof condition.scope === "string" && condition.scope !== "#"
      ? condition.scope
      : ""
  const parsed = readConstSchema(condition?.schema)
  return {
    scope,
    operator: parsed.operator,
    constValue: parsed.constValue,
    effect: isRuleEffect(rule.effect) ? rule.effect : "",
  }
}

/**
 * Build a JSON Forms Rule from the inspector form.
 * Returns `null` when no linked field is selected (clears the rule).
 */
export function buildControlRuleFromForm(
  form: ControlRuleForm,
  jsonSchema: JsonSchema,
): ControlRule | null {
  const scope = form.scope.trim()
  if (!scope) return null
  const effect: RuleEffect = isRuleEffect(form.effect) ? form.effect : "HIDE"
  const condition: ControlRule["condition"] = { scope }
  const field = findRuleConditionField(jsonSchema, scope)
  if (form.constValue !== "") {
    const constSchema = { const: parseConstValue(form.constValue, field) }
    condition.schema =
      form.operator === "not" ? { not: constSchema } : constSchema
  } else if (form.operator === "not") {
    // Keep the not wrapper visible before a const is chosen.
    condition.schema = { not: {} }
  }
  return { effect, condition }
}

export function applyRuleFormPatch(
  control: ControlNode,
  jsonSchema: JsonSchema,
  patch: Partial<ControlRuleForm>,
): ControlRule | null {
  const current = readControlRuleForm(control)
  const next: ControlRuleForm = { ...current, ...patch }
  if (patch.scope !== undefined && patch.scope !== current.scope) {
    next.operator = patch.operator ?? "eq"
    next.constValue = patch.constValue ?? ""
  }
  if (next.scope && !isRuleEffect(next.effect)) {
    next.effect = "HIDE"
  }
  const field = next.scope
    ? findRuleConditionField(jsonSchema, next.scope)
    : undefined
  if (!field?.enumValues || next.operator !== "not") {
    next.operator = "eq"
  }
  return buildControlRuleFromForm(next, jsonSchema)
}

export function enumConstOptionValue(value: unknown): string {
  return constToDisplay(value)
}
