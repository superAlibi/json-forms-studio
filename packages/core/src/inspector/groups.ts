import { controlHasDetail, getControlDetail } from "../array-detail.js"
import { isDetailPath } from "../paths.js"
import {
  classifyPropertySchema,
  resolveSchemaAtPointer,
} from "../property-mapping.js"
import { controlIsHidden } from "../visibility.js"
import type {
  ControlNode,
  ControlOptions,
  ControlPatch,
  DesignerDocument,
  JsonSchema,
} from "../types.js"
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

function basicGroup(ctx: ControlInspectorContext): InspectorPropertyGroup {
  const fields: InspectorFieldDef[] = [
    {
      id: "scope",
      label: "Scope",
      control: "readonly-text",
    },
  ]
  if (isDetailPath(ctx.path)) {
    fields.push({
      id: "array-item-hint",
      label: "Array item field",
      control: "hint",
      description:
        "Array item field (`options.detail`) — scope is relative to each array item, not the panel root.",
      testId: "array-item-hint",
    })
  }
  fields.push(
    {
      id: "label",
      label: "Label",
      control: "text",
      placeholder: "Default from schema title",
    },
    {
      id: "description",
      label: "Description",
      control: "textarea",
    },
    {
      id: "path",
      label: "Path",
      control: "readonly-text",
    },
  )
  return {
    id: "basic",
    title: "Control",
    kind: "scalars",
    description: "Top-level Control fields (non-object).",
    fields,
  }
}

function optionsGroup(ctx: ControlInspectorContext): InspectorPropertyGroup {
  const isArray = controlIsArrayControl(ctx)
  const fields: InspectorFieldDef[] = [
    {
      id: "options.readonly",
      label: "readonly",
      control: "checkbox",
      objectKey: "options",
      description: "JSON Forms `options.readonly`.",
    },
    {
      id: "options.showUnfocusedDescription",
      label: "showUnfocusedDescription",
      control: "checkbox",
      objectKey: "options",
      description: "Show description even when the control is not focused.",
    },
  ]

  if (isArray) {
    fields.push(
      {
        id: "options.showSortButtons",
        label: "showSortButtons",
        control: "checkbox",
        objectKey: "options",
        description: "Show up/down buttons to reorder array items.",
        testId: "options-show-sort-buttons",
      },
      {
        id: "options.elementLabelProp",
        label: "elementLabelProp",
        control: "text",
        objectKey: "options",
        placeholder: "e.g. message",
        description:
          "Property used as the label for each array item (JSON Forms).",
        testId: "options-element-label-prop",
      },
    )
    if (controlHasDetail(ctx.control)) {
      const detail = getControlDetail(ctx.control)
      const count = detail?.elements.length ?? 0
      fields.push({
        id: "options.detail",
        label: "detail",
        control: "readonly-text",
        objectKey: "options",
        description: `Inline item UI schema (${count} field${count === 1 ? "" : "s"}). Edit fields on the canvas.`,
        testId: "options-detail-summary",
      })
    }
  }

  return {
    id: "options",
    title: "Advanced options",
    kind: "object",
    objectKey: "options",
    description: isArray
      ? "JSON Forms Control `options` — advanced renderer settings (includes array options)."
      : "JSON Forms Control `options` — advanced renderer settings.",
    collapsible: true,
    defaultCollapsed: true,
    fields,
  }
}

function ruleGroup(): InspectorPropertyGroup {
  return {
    id: "rule",
    title: "Side-effect conditions",
    subtitle: "副作用条件",
    kind: "object",
    objectKey: "rule",
    description:
      "When / how side effects apply (e.g. always Hide → `rule.effect = HIDE`). Not mixed with basic fields; never writes `options.hide`.",
    collapsible: true,
    defaultCollapsed: true,
    fields: [
      {
        id: "rule.hide",
        label: "Hide in form",
        control: "checkbox",
        objectKey: "rule",
        description:
          "Applies the HIDE effect via JSON Forms `rule` (not `options.hide`).",
        testId: "control-hide",
      },
    ],
  }
}

/**
 * Ordered Inspector groups for a Control.
 * Scalars (`basic`) always first; deep objects `options` then `rule` below.
 */
export function buildControlInspectorGroups(
  ctx: ControlInspectorContext,
): InspectorPropertyGroup[] {
  return [basicGroup(ctx), optionsGroup(ctx), ruleGroup()]
}

/** Convenience: build groups from a document + selection path. */
export function buildControlInspectorGroupsFromDoc(
  doc: DesignerDocument,
  path: string,
  control: ControlNode,
): InspectorPropertyGroup[] {
  return buildControlInspectorGroups({
    control,
    path,
    jsonSchema: doc.jsonSchema,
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
      return "Array item field (`options.detail`)"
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
    case "rule.hide":
      return controlIsHidden(control)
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
export function patchFromInspectorField(
  fieldId: InspectorFieldId,
  value: unknown,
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
    default: {
      const _exhaustive: never = fieldId
      return _exhaustive
    }
  }
}
