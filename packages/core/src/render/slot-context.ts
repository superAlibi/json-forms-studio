import { getActiveStep } from "../document.js"
import { buildControlInspectorGroupsFromDoc } from "../inspector/groups.js"
import { isContainerNode, isControlNode } from "../nesting.js"
import { getNodeAtPath, isDetailPath, parsePath } from "../paths.js"
import { resolveSchemaAtPointer } from "../property-mapping.js"
import {
  resolveSelection,
  selectionLabel,
  type SelectedTarget,
} from "../selection.js"
import type {
  ContainerNode,
  DesignerDocument,
  JsonSchema,
  SelectionPath,
} from "../types.js"
import type {
  DesignerRenderContext,
  DesignerRenderSlot,
  SelectedUiSchema,
} from "./types.js"

/** Container chips hosts may expose in a custom left palette. */
export type PaletteContainerInfo = {
  type: ContainerNode["type"]
  /** Human-readable label (English; hosts may i18n). */
  label: string
  /**
   * Where this container may be dropped (ADR-0003: only panel root —
   * never inside another grouping container).
   */
  dropTargets: ReadonlyArray<"root">
  description: string
}

/**
 * Framework-agnostic DnD contract for custom left panels (ADR-0004).
 * Hosts implement drag UI; core applies drops via `applyDrop` / DragPayload.
 */
export type PaletteDndGuide = {
  /** Short summary for demos / custom render tutorials. */
  summary: string
  /** Ordered rules custom palettes should honor. */
  rules: string[]
  /** Suggested HTML5 / dataTransfer MIME hint (designer-nuxt-ui uses this). */
  mimeType: string
  /** Payload `kind` values produced by palette / canvas drags. */
  dragPayloadKinds: ReadonlyArray<
    "palette-container" | "palette-property" | "panel-node"
  >
}

export const PALETTE_DND_MIME = "application/x-jfs-drag"

export const DEFAULT_PALETTE_CONTAINERS: readonly PaletteContainerInfo[] = [
  {
    type: "VerticalLayout",
    label: "Vertical layout",
    dropTargets: ["root"],
    description:
      "Grouping container; drops only at panel root (single nesting layer).",
  },
  {
    type: "HorizontalLayout",
    label: "Horizontal layout",
    dropTargets: ["root"],
    description:
      "Grouping container; drops only at panel root (single nesting layer).",
  },
  {
    type: "Group",
    label: "Group",
    dropTargets: ["root"],
    description:
      "Labeled grouping container; drops only at panel root (single nesting layer).",
  },
] as const

export const DEFAULT_PALETTE_DND_GUIDE: PaletteDndGuide = {
  summary:
    "Drag containers or schema properties into the design area. Designer packages only write ui-schema nodes; they never mutate the source json-schema.",
  rules: [
    "Containers (VerticalLayout / HorizontalLayout / Group) may only drop on the panel root — never inside another container (ADR-0003).",
    "Property leaves drop on the panel root or inside one existing container and become Control + scope.",
    "Object properties may expand into a Group (at root) or child Controls (inside a container).",
    "Array properties become Control with optional options.detail; array item rows in the tree are not draggable onto the panel.",
    "Duplicate scopes are allowed; default ScopePolicy is warn (still place, surface a warning).",
    "Encode drags as DragPayload (`palette-container` | `palette-property` | `panel-node`) and apply with core `applyDrop`.",
  ],
  mimeType: PALETTE_DND_MIME,
  dragPayloadKinds: ["palette-container", "palette-property", "panel-node"],
}

/** One level in the selection ancestry from panel root → current target. */
export type SelectionHierarchyLevel = {
  path: SelectionPath
  kind: "panel" | "container" | "control" | "detail-control"
  /** ui-schema `type` (e.g. VerticalLayout, Group, Control). */
  type: string
  label: string
}

function targetType(target: SelectedTarget): string {
  if (target.kind === "panel") return target.panel.type
  return target.node.type
}

function targetKind(
  target: SelectedTarget,
  path: SelectionPath,
): SelectionHierarchyLevel["kind"] {
  if (target.kind === "panel") return "panel"
  if (target.kind === "container") return "container"
  if (isDetailPath(path)) return "detail-control"
  return "control"
}

/**
 * Ancestry from panel root through containers/controls to the selection.
 * Empty when nothing is selected.
 */
export function buildSelectionHierarchy(
  doc: DesignerDocument,
  selection: SelectionPath | null | undefined,
): SelectionHierarchyLevel[] {
  if (!selection) return []
  const target = resolveSelection(doc, selection)
  if (!target) return []

  const levels: SelectionHierarchyLevel[] = [
    {
      path: "panel",
      kind: "panel",
      type: getActiveStep(doc)?.panel.type ?? "VerticalLayout",
      label: selectionLabel({
        kind: "panel",
        panel: getActiveStep(doc)!.panel,
      }),
    },
  ]

  if (selection === "panel") return levels

  const parsed = parsePath(selection)
  const step = getActiveStep(doc)
  if (!parsed || !step) {
    levels.push({
      path: selection,
      kind: targetKind(target, selection),
      type: targetType(target),
      label: selectionLabel(target),
    })
    return levels
  }

  if (parsed.kind === "root") {
    levels.push({
      path: selection,
      kind: targetKind(target, selection),
      type: targetType(target),
      label: selectionLabel(target),
    })
    return levels
  }

  if (parsed.kind === "inside") {
    const containerPath = `root/${parsed.containerIndex}`
    const container = getNodeAtPath(step.panel, containerPath)
    if (container && isContainerNode(container)) {
      levels.push({
        path: containerPath,
        kind: "container",
        type: container.type,
        label: selectionLabel({
          kind: "container",
          path: containerPath,
          node: container,
        }),
      })
    }
    levels.push({
      path: selection,
      kind: targetKind(target, selection),
      type: targetType(target),
      label: selectionLabel(target),
    })
    return levels
  }

  // detail child: panel → (optional container) → array control → detail field
  const host = getNodeAtPath(step.panel, parsed.controlPath)
  const hostParsed = parsePath(parsed.controlPath)
  if (hostParsed?.kind === "inside") {
    const containerPath = `root/${hostParsed.containerIndex}`
    const container = getNodeAtPath(step.panel, containerPath)
    if (container && isContainerNode(container)) {
      levels.push({
        path: containerPath,
        kind: "container",
        type: container.type,
        label: selectionLabel({
          kind: "container",
          path: containerPath,
          node: container,
        }),
      })
    }
  }
  if (host && isControlNode(host)) {
    levels.push({
      path: parsed.controlPath,
      kind: "control",
      type: host.type,
      label: selectionLabel({
        kind: "control",
        path: parsed.controlPath,
        node: host,
      }),
    })
  }
  levels.push({
    path: selection,
    kind: "detail-control",
    type: targetType(target),
    label: selectionLabel(target),
  })
  return levels
}

/** Selected node type string, or null when nothing is selected. */
export function selectionTypeOf(
  doc: DesignerDocument,
  selection: SelectionPath | null | undefined,
): string | null {
  const target = resolveSelection(doc, selection)
  if (!target) return null
  return targetType(target)
}

/**
 * Selected ui-schema node for defineRender selection props / testers.
 * `null` when nothing is selected.
 */
export function resolveSelectedUiSchema(
  doc: DesignerDocument,
  selection: SelectionPath | null | undefined,
): SelectedUiSchema | null {
  const target = resolveSelection(doc, selection)
  if (!target) return null
  if (target.kind === "panel") return target.panel
  return target.node
}

function itemsSchemaOf(arraySchema: JsonSchema | undefined): JsonSchema | undefined {
  const items = arraySchema?.items
  if (!items || typeof items !== "object" || Array.isArray(items)) {
    return undefined
  }
  return items as JsonSchema
}

/**
 * Resolve the JSON Schema fragment for the current selection's Control `scope`.
 *
 * - Non-Control / no selection → `null`
 * - Unresolvable scope → `null` (explicit; never omit on selection-scoped slots)
 * - Detail children → resolve against the host array Control's `items` schema
 */
export function resolveSelectedJsonSchema(
  doc: DesignerDocument,
  selection: SelectionPath | null | undefined,
): JsonSchema | null {
  const target = resolveSelection(doc, selection)
  if (!target || target.kind !== "control") return null

  if (isDetailPath(target.path)) {
    const parsed = parsePath(target.path)
    const step = getActiveStep(doc)
    if (parsed?.kind === "detail" && step) {
      const host = getNodeAtPath(step.panel, parsed.controlPath)
      if (host && isControlNode(host)) {
        const arraySchema = resolveSchemaAtPointer(doc.jsonSchema, host.scope)
        const items = itemsSchemaOf(arraySchema)
        if (items) {
          return resolveSchemaAtPointer(items, target.node.scope) ?? null
        }
      }
    }
  }

  return resolveSchemaAtPointer(doc.jsonSchema, target.node.scope) ?? null
}

/**
 * Build a dispatch context that always includes the selection pair
 * (`uiSchema` + resolved `jsonSchema`) for ranking / props.
 */
export function buildSelectionRenderContext(
  slot: DesignerRenderSlot,
  doc: DesignerDocument,
  selection: SelectionPath | null | undefined,
): DesignerRenderContext {
  return {
    slot,
    selection: selection ?? null,
    uiSchema: resolveSelectedUiSchema(doc, selection),
    jsonSchema: resolveSelectedJsonSchema(doc, selection),
  }
}

/**
 * JSON Schema describing properties a custom right panel may edit for the
 * current selection type (panel / container / control).
 */
export function buildAvailablePropertiesSchema(
  doc: DesignerDocument,
  selection: SelectionPath | null | undefined,
): JsonSchema | null {
  const target = resolveSelection(doc, selection)
  if (!target) return null

  if (target.kind === "panel") {
    return {
      type: "object",
      title: "Panel root",
      description: "Editable panel chrome for the active step.",
      properties: {
        type: {
          type: "string",
          title: "Orientation",
          enum: ["VerticalLayout", "HorizontalLayout"],
        },
      },
      required: ["type"],
    }
  }

  if (target.kind === "container") {
    return {
      type: "object",
      title: target.node.type,
      description: "Editable grouping container fields.",
      properties: {
        type: {
          type: "string",
          title: "Layout type",
          enum: ["VerticalLayout", "HorizontalLayout", "Group"],
        },
        label: {
          type: "string",
          title: "Label",
        },
      },
      required: ["type"],
    }
  }

  // Control — merge bound schema fragment + inspector field ids as a meta schema
  const bound = resolveSchemaAtPointer(doc.jsonSchema, target.node.scope)
  const groups = buildControlInspectorGroupsFromDoc(
    doc,
    target.path,
    target.node,
  )
  const inspectorProps: Record<string, JsonSchema> = {}
  for (const group of groups) {
    for (const field of group.fields) {
      inspectorProps[field.id] = {
        type: field.control === "checkbox" ? "boolean" : "string",
        title: field.label,
        description: field.description,
        readOnly:
          field.control === "readonly-text" || field.control === "hint"
            ? true
            : undefined,
      }
    }
  }

  return {
    type: "object",
    title: "Control",
    description:
      "Available inspector properties for this Control type, plus the bound json-schema fragment.",
    properties: {
      scope: { type: "string", readOnly: true, const: target.node.scope },
      boundSchema: bound ?? { type: "object", description: "Unresolved scope" },
      inspector: {
        type: "object",
        title: "Inspector fields",
        properties: inspectorProps,
      },
    },
  }
}
