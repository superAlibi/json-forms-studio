import { controlHasDetail, getControlDetail } from "../array-detail.js"
import { en } from "../i18n/en.js"
import { translate, type Translation } from "../i18n/index.js"
import { isDetailPath } from "../paths.js"
import {
  classifyPropertySchema,
  resolveSchemaAtPointer,
} from "../property-mapping.js"
import type {
  ControlNode,
  ControlOptions,
  ControlPatch,
  DesignerDocument,
  JsonSchema,
} from "../types.js"
import {
  applyRuleFormPatch,
  enumConstOptionValue,
  findRuleConditionField,
  isRuleEffect,
  listRuleConditionFields,
  readControlRuleForm,
  RULE_EFFECTS,
  type ControlRuleForm,
} from "./rule-form.js"
import type {
  InspectorFieldDef,
  InspectorFieldId,
  InspectorPropertyGroup,
} from "./types.js"

export type ControlInspectorContext = {
  control: ControlNode
  path: string
  /** Root designer json-schema (for resolving Control scopes). */
  jsonSchema: JsonSchema
  /** Optional catalog; defaults to English. */
  messages?: Translation
}

function schemaForControl(
  jsonSchema: JsonSchema,
  control: ControlNode,
): JsonSchema | undefined {
  return resolveSchemaAtPointer(jsonSchema, control.scope)
}

/** True when the selected Control binds to an array schema (not a detail child). */
export function controlIsArrayControl(
  ctx: Pick<ControlInspectorContext, "control" | "path" | "jsonSchema">,
): boolean {
  if (isDetailPath(ctx.path)) return false
  return classifyPropertySchema(schemaForControl(ctx.jsonSchema, ctx.control)) ===
    "array"
}

function basicGroup(
  ctx: ControlInspectorContext,
  m: Translation,
): InspectorPropertyGroup {
  const fields: InspectorFieldDef[] = [
    {
      id: "scope",
      label: m.fieldScope,
      control: "readonly-text",
    },
  ]
  fields.push({
    id: "path",
    label: m.fieldPath,
    control: "readonly-text",
  })
  if (isDetailPath(ctx.path)) {
    fields.push({
      id: "array-item-hint",
      label: m.fieldArrayItemHint,
      control: "hint",
      description: m.fieldArrayItemHintDescription,
      testId: "array-item-hint",
    })
  }
  fields.push(
    {
      id: "label",
      label: m.fieldLabel,
      control: "text",
      placeholder: m.fieldLabelPlaceholder,
    },
    {
      id: "description",
      label: m.fieldDescription,
      control: "textarea",
    },
  )
  return {
    id: "basic",
    title: m.groupBasicTitle,
    kind: "scalars",
    description: m.groupBasicDescription,
    fields,
  }
}

function optionsGroup(
  ctx: ControlInspectorContext,
  m: Translation,
): InspectorPropertyGroup {
  const isArray = controlIsArrayControl(ctx)
  const fields: InspectorFieldDef[] = [
    {
      id: "options.readonly",
      label: m.fieldOptionsReadonly,
      control: "checkbox",
      objectKey: "options",
      description: m.fieldOptionsReadonlyDescription,
    },
    {
      id: "options.showUnfocusedDescription",
      label: m.fieldOptionsShowUnfocusedDescription,
      control: "checkbox",
      objectKey: "options",
      description: m.fieldOptionsShowUnfocusedDescriptionDescription,
    },
  ]

  if (isArray) {
    fields.push(
      {
        id: "options.showSortButtons",
        label: m.fieldOptionsShowSortButtons,
        control: "checkbox",
        objectKey: "options",
        description: m.fieldOptionsShowSortButtonsDescription,
        testId: "options-show-sort-buttons",
      },
      {
        id: "options.elementLabelProp",
        label: m.fieldOptionsElementLabelProp,
        control: "text",
        objectKey: "options",
        placeholder: m.fieldOptionsElementLabelPropPlaceholder,
        description: m.fieldOptionsElementLabelPropDescription,
        testId: "options-element-label-prop",
      },
    )
    if (controlHasDetail(ctx.control)) {
      const detail = getControlDetail(ctx.control)
      const count = detail?.elements.length ?? 0
      fields.push({
        id: "options.detail",
        label: m.fieldOptionsDetail,
        control: "readonly-text",
        objectKey: "options",
        description: translate(m, "fieldOptionsDetailDescription", {
          count,
          plural: count === 1 ? "" : "s",
        }),
        testId: "options-detail-summary",
      })
    }
  }

  return {
    id: "options",
    title: m.groupOptionsTitle,
    kind: "object",
    objectKey: "options",
    description: isArray
      ? m.groupOptionsDescriptionArray
      : m.groupOptionsDescription,
    collapsible: true,
    defaultCollapsed: true,
    fields,
  }
}

function ruleGroup(
  ctx: ControlInspectorContext,
  m: Translation,
): InspectorPropertyGroup {
  const form = readControlRuleForm(ctx.control)
  const linked = form.scope
    ? findRuleConditionField(ctx.jsonSchema, form.scope)
    : undefined
  const fields: InspectorFieldDef[] = [
    {
      id: "rule.scope",
      label: m.fieldRuleScope,
      control: "select",
      objectKey: "rule",
      description: m.fieldRuleScopeDescription,
      testId: "rule-scope",
      options: [
        { value: "", label: m.fieldRuleScopeEmpty },
        ...listRuleConditionFields(ctx.jsonSchema).map((field) => ({
          value: field.scope,
          label: field.label,
        })),
      ],
    },
  ]

  if (linked?.enumValues) {
    fields.push({
      id: "rule.operator",
      label: m.fieldRuleOperator,
      control: "select",
      objectKey: "rule",
      description: m.fieldRuleOperatorDescription,
      testId: "rule-operator",
      options: [
        { value: "", label: m.fieldRuleOperatorEmpty },
        { value: "eq", label: m.fieldRuleOperatorEqual },
        { value: "not", label: m.fieldRuleOperatorNot },
      ],
    })
    fields.push({
      id: "rule.const",
      label: m.fieldRuleConst,
      control: "select",
      objectKey: "rule",
      description: m.fieldRuleConstDescription,
      testId: "rule-const",
      options: [
        { value: "", label: m.fieldRuleConstEmpty },
        ...linked.enumValues.map((value) => ({
          value: enumConstOptionValue(value),
          label: enumConstOptionValue(value),
        })),
      ],
    })
  } else if (form.scope) {
    fields.push({
      id: "rule.const",
      label: m.fieldRuleConst,
      control: "text",
      objectKey: "rule",
      placeholder: m.fieldRuleConstPlaceholder,
      description: m.fieldRuleConstDescription,
      testId: "rule-const",
    })
  }

  fields.push({
    id: "rule.effect",
    label: m.fieldRuleEffect,
    control: "select",
    objectKey: "rule",
    description: m.fieldRuleEffectDescription,
    testId: "rule-effect",
    options: [
      { value: "", label: m.fieldRuleEffectEmpty },
      ...RULE_EFFECTS.map((effect) => ({ value: effect, label: effect })),
    ],
  })

  return {
    id: "rule",
    title: m.groupRuleTitle,
    subtitle: m.groupRuleSubtitle || undefined,
    kind: "object",
    objectKey: "rule",
    description: m.groupRuleDescription,
    collapsible: true,
    defaultCollapsed: true,
    fields,
  }
}

/**
 * Ordered Inspector groups for a Control.
 * Scalars (`basic`) always first; deep objects `options` then `rule` below.
 * Pass {@link ControlInspectorContext.messages} (or rely on English default)
 * so UI labels follow the host locale; `field.id` paths stay stable for patching.
 */
export function buildControlInspectorGroups(
  ctx: ControlInspectorContext,
): InspectorPropertyGroup[] {
  const m = ctx.messages ?? en
  return [basicGroup(ctx, m), optionsGroup(ctx, m), ruleGroup(ctx, m)]
}

/** Convenience: build groups from a document + selection path. */
export function buildControlInspectorGroupsFromDoc(
  doc: DesignerDocument,
  path: string,
  control: ControlNode,
  messages?: Translation,
): InspectorPropertyGroup[] {
  return buildControlInspectorGroups({
    control,
    path,
    jsonSchema: doc.jsonSchema,
    messages,
  })
}

function optionString(value: unknown): string {
  if (typeof value === "string") return value
  if (Array.isArray(value)) return value.map(String).join(".")
  return ""
}

function detailSummary(control: ControlNode): string {
  const detail = getControlDetail(control)
  if (!detail) return "(none)"
  const n = detail.elements.length
  return `${detail.type} · ${n} field${n === 1 ? "" : "s"}`
}

/** Read the display value for an Inspector field. */
export function readControlInspectorField(
  control: ControlNode,
  path: string,
  fieldId: InspectorFieldId,
): string | boolean {
  switch (fieldId) {
    case "scope":
      return control.scope
    case "label": {
      if (control.label === false) return ""
      if (typeof control.label === "string") return control.label
      return ""
    }
    case "description":
      return control.description ?? ""
    case "path":
      return path
    case "array-item-hint":
      return "Array item field (detail layout)"
    case "options.readonly":
      return Boolean(control.options?.readonly)
    case "options.showUnfocusedDescription":
      return Boolean(control.options?.showUnfocusedDescription)
    case "options.showSortButtons":
      return Boolean(control.options?.showSortButtons)
    case "options.elementLabelProp":
      return optionString(control.options?.elementLabelProp)
    case "options.detail":
      return detailSummary(control)
    case "rule.hide": {
      const form = readControlRuleForm(control)
      return form.effect === "HIDE" && form.scope === ""
    }
    case "rule.scope":
      return readControlRuleForm(control).scope
    case "rule.operator": {
      const operator = readControlRuleForm(control).operator
      return operator === "not" ? "not" : ""
    }
    case "rule.const":
      return readControlRuleForm(control).constValue
    case "rule.effect":
      return readControlRuleForm(control).effect
    default: {
      const _exhaustive: never = fieldId
      return _exhaustive
    }
  }
}

function clearableOption(
  key: keyof ControlOptions,
  value: boolean | string | undefined,
): ControlOptions {
  if (value === false || value === "" || value === undefined) {
    return { [key]: undefined }
  }
  return { [key]: value }
}

/**
 * Map an Inspector field edit to a {@link ControlPatch}.
 * Returns null for read-only / hint fields.
 */
export type InspectorPatchContext = {
  control: ControlNode
  jsonSchema: JsonSchema
}

function asText(value: unknown): string {
  if (typeof value === "string") return value
  if (value == null) return ""
  return String(value)
}

function normalizeOperator(value: unknown): "" | "not" {
  return value === "not" ? "not" : ""
}

export function patchFromInspectorField(
  fieldId: InspectorFieldId,
  value: unknown,
  ctx?: InspectorPatchContext,
): ControlPatch | null {
  switch (fieldId) {
    case "scope":
    case "path":
    case "array-item-hint":
    case "options.detail":
      return null
    case "label": {
      const text = typeof value === "string" ? value.trim() : ""
      return { label: text === "" ? null : text }
    }
    case "description":
      return {
        description:
          typeof value === "string" ? value : value == null ? null : String(value),
      }
    case "options.readonly":
      return { options: clearableOption("readonly", Boolean(value)) }
    case "options.showUnfocusedDescription":
      return {
        options: clearableOption(
          "showUnfocusedDescription",
          Boolean(value),
        ),
      }
    case "options.showSortButtons":
      return {
        options: clearableOption("showSortButtons", Boolean(value)),
      }
    case "options.elementLabelProp": {
      const text = typeof value === "string" ? value.trim() : ""
      return {
        options: clearableOption(
          "elementLabelProp",
          text === "" ? undefined : text,
        ),
      }
    }
    case "rule.hide":
      return { hide: value === true }
    case "rule.scope": {
      if (!ctx) return null
      return {
        rule: applyRuleFormPatch(ctx.control, ctx.jsonSchema, {
          scope: asText(value),
        }),
      }
    }
    case "rule.operator": {
      if (!ctx) return null
      return {
        rule: applyRuleFormPatch(ctx.control, ctx.jsonSchema, {
          operator: normalizeOperator(value),
        }),
      }
    }
    case "rule.const": {
      if (!ctx) return null
      return {
        rule: applyRuleFormPatch(ctx.control, ctx.jsonSchema, {
          constValue: asText(value),
        }),
      }
    }
    case "rule.effect": {
      if (!ctx) return null
      const effect = asText(value)
      const nextEffect: ControlRuleForm["effect"] = isRuleEffect(effect)
        ? effect
        : ""
      return {
        rule: applyRuleFormPatch(ctx.control, ctx.jsonSchema, {
          effect: nextEffect,
        }),
      }
    }
    default: {
      const _exhaustive: never = fieldId
      return _exhaustive
    }
  }
}
