import { createId } from "./ids.js"
import { getActiveStep, isStepEmpty } from "./document.js"
import { isContainerNode, isControlNode, validatePanelNesting } from "./nesting.js"
import { canDrop } from "./placement.js"
import {
  getActivePanel,
  getNodeAtPath,
  insertAtRoot,
  insertIntoContainer,
  insertIntoDetail,
  removeAtPath,
  parsePath,
} from "./paths.js"
import { mapPalettePropertyDrop } from "./property-mapping.js"
import type {
  ContainerNode,
  ContainerPatch,
  ControlPatch,
  DesignerDocument,
  DesignerIssue,
  DragPayload,
  DropTarget,
  JsonSchema,
  StepPatch,
} from "./types.js"
import {
  applyControlHide,
  hasLegacyHideOptions,
  stripLegacyHideOptions,
} from "./visibility.js"

export type CommandResult = {
  doc: DesignerDocument
  issues: DesignerIssue[]
}

/**
 * Deep-clone a DesignerDocument.
 * Prefer JSON round-trip over structuredClone: Vue reactive proxies (and some
 * host objects) throw in structuredClone, which broke addStep / applyDrop in
 * the designer UI.
 */
function cloneDoc(doc: DesignerDocument): DesignerDocument {
  return JSON.parse(JSON.stringify(doc)) as DesignerDocument
}

export function setActiveStep(
  doc: DesignerDocument,
  stepId: string,
): CommandResult {
  const next = cloneDoc(doc)
  if (!next.steps.some((s) => s.id === stepId)) {
    return {
      doc,
      issues: [
        {
          code: "STEP_NOT_FOUND",
          message: `Step "${stepId}" does not exist.`,
        },
      ],
    }
  }
  next.activeStepId = stepId
  return { doc: next, issues: [] }
}

export function addStep(
  doc: DesignerDocument,
  label?: string,
): CommandResult {
  const next = cloneDoc(doc)
  const name = label ?? `Step ${next.steps.length + 1}`
  const step = {
    id: createId("step"),
    label: name,
    title: name,
    panel: {
      type: "VerticalLayout" as const,
      elements: [],
    },
  }
  next.steps.push(step)
  next.activeStepId = step.id
  return { doc: next, issues: [] }
}

/** @deprecated Prefer `updateStep` — kept for callers that only change the name. */
export function renameStep(
  doc: DesignerDocument,
  stepId: string,
  label: string,
): CommandResult {
  return updateStep(doc, stepId, { title: label, label })
}

export function updateStep(
  doc: DesignerDocument,
  stepId: string,
  patch: StepPatch,
): CommandResult {
  const next = cloneDoc(doc)
  const step = next.steps.find((s) => s.id === stepId)
  if (!step) {
    return {
      doc,
      issues: [
        {
          code: "STEP_NOT_FOUND",
          message: `Step "${stepId}" does not exist.`,
        },
      ],
    }
  }

  if (patch.title !== undefined) {
    const title = patch.title.trim()
    if (!title) {
      return {
        doc,
        issues: [
          {
            code: "EMPTY_STEP_TITLE",
            message: "Step title cannot be empty.",
          },
        ],
      }
    }
    step.title = title
    step.label = patch.label?.trim() || title
  } else if (patch.label !== undefined) {
    const label = patch.label.trim()
    if (!label) {
      return {
        doc,
        issues: [
          {
            code: "EMPTY_STEP_TITLE",
            message: "Step label cannot be empty.",
          },
        ],
      }
    }
    step.label = label
    if (!step.title?.trim()) step.title = label
  }

  if ("description" in patch) {
    if (patch.description == null || patch.description.trim() === "") {
      delete step.description
    } else {
      step.description = patch.description.trim()
    }
  }

  if ("icon" in patch) {
    if (patch.icon == null || patch.icon.trim() === "") {
      delete step.icon
    } else {
      step.icon = patch.icon.trim()
    }
  }

  return { doc: next, issues: [] }
}

/**
 * Remove a step. Spec: non-empty panels should confirm in UI first.
 * Pass `{ force: true }` or ensure UI confirmed; core still allows removal.
 */
export function removeStep(
  doc: DesignerDocument,
  stepId: string,
  options?: { force?: boolean },
): CommandResult {
  const next = cloneDoc(doc)
  if (next.steps.length <= 1) {
    return {
      doc,
      issues: [
        {
          code: "LAST_STEP",
          message: "Cannot remove the last step.",
        },
      ],
    }
  }
  const index = next.steps.findIndex((s) => s.id === stepId)
  if (index < 0) {
    return {
      doc,
      issues: [
        {
          code: "STEP_NOT_FOUND",
          message: `Step "${stepId}" does not exist.`,
        },
      ],
    }
  }
  const step = next.steps[index]!
  if (!options?.force && !isStepEmpty(step)) {
    return {
      doc,
      issues: [
        {
          code: "STEP_NOT_EMPTY",
          message:
            "Step panel is not empty. Confirm deletion in the UI, then retry with force.",
          path: `steps[${stepId}]`,
        },
      ],
    }
  }
  next.steps.splice(index, 1)
  if (next.activeStepId === stepId) {
    next.activeStepId = next.steps[Math.max(0, index - 1)]?.id
  }
  return { doc: next, issues: [] }
}

export function setJsonSchema(
  doc: DesignerDocument,
  jsonSchema: JsonSchema,
): CommandResult {
  const next = cloneDoc(doc)
  next.jsonSchema = jsonSchema
  return { doc: next, issues: [] }
}

export function addControl(
  doc: DesignerDocument,
  scope: string,
  options?: { containerIndex?: number; index?: number; label?: string | boolean },
): CommandResult {
  const payload: DragPayload = {
    kind: "palette-property",
    scope,
    label: options?.label,
  }
  const target: DropTarget =
    options?.containerIndex !== undefined
      ? {
          location: "container",
          containerIndex: options.containerIndex,
          index: options.index,
        }
      : { location: "root", index: options?.index }
  return applyDrop(doc, payload, target)
}

export function addContainer(
  doc: DesignerDocument,
  type: ContainerNode["type"] = "Group",
  label?: string,
  index?: number,
): CommandResult {
  return applyDrop(
    doc,
    { kind: "palette-container", containerType: type, label },
    { location: "root", index },
  )
}

export function moveNode(
  doc: DesignerDocument,
  fromPath: string,
  target: DropTarget,
): CommandResult {
  return applyDrop(doc, { kind: "panel-node", path: fromPath }, target)
}

export function removeNode(
  doc: DesignerDocument,
  pathOrIndex: string | number,
  childIndex?: number,
): CommandResult {
  const next = cloneDoc(doc)
  const panel = getActivePanel(next)
  if (!panel) {
    return { doc, issues: [{ code: "NO_ACTIVE_STEP", message: "No active step." }] }
  }

  let path: string
  if (typeof pathOrIndex === "number") {
    if (childIndex !== undefined) {
      path = `root/${pathOrIndex}/elements/${childIndex}`
    } else {
      path = `root/${pathOrIndex}`
    }
  } else {
    path = pathOrIndex
  }

  const result = removeAtPath(panel, path)
  if (!result.ok) {
    return {
      doc,
      issues: [
        {
          code: "INDEX_OUT_OF_RANGE",
          message: `No element at path "${path}".`,
        },
      ],
    }
  }
  return { doc: next, issues: [] }
}

export function setPanelOrientation(
  doc: DesignerDocument,
  orientation: "VerticalLayout" | "HorizontalLayout",
): CommandResult {
  const next = cloneDoc(doc)
  const step = getActiveStep(next)
  if (!step) {
    return { doc, issues: [{ code: "NO_ACTIVE_STEP", message: "No active step." }] }
  }
  step.panel.type = orientation
  return { doc: next, issues: [] }
}

/**
 * Apply a palette or panel-node drop onto a target (source of truth for DnD).
 */
export function applyDrop(
  doc: DesignerDocument,
  payload: DragPayload,
  target: DropTarget,
): CommandResult {
  const next = cloneDoc(doc)
  const panel = getActivePanel(next)
  if (!panel) {
    return { doc, issues: [{ code: "NO_ACTIVE_STEP", message: "No active step." }] }
  }

  const allowed = canDrop(panel, payload, target)
  if (!allowed.ok) {
    return { doc, issues: allowed.issue ? [allowed.issue] : [] }
  }

  if (payload.kind === "palette-container") {
    const container: ContainerNode = {
      type: payload.containerType,
      elements: [],
    }
    if (payload.label !== undefined) {
      container.label = payload.label
    }
    insertAtRoot(panel, container, target.location === "root" ? target.index : undefined)
    return { doc: next, issues: validatePanelNesting(panel) }
  }

  if (payload.kind === "palette-property") {
    // Object → Group on root; into an existing container → expand child Controls
    // (ADR-0003: no nested Groups). Array → JSON Forms array Control (+ detail).
    const mapped = mapPalettePropertyDrop(next.jsonSchema, payload.scope, {
      label: payload.label,
      propertyKind: payload.propertyKind,
      asGroup: target.location === "root",
    })

    if (target.location === "root") {
      let insertIndex = target.index
      for (const node of mapped.nodes) {
        insertAtRoot(panel, node, insertIndex)
        if (insertIndex !== undefined) insertIndex += 1
      }
    } else if (target.location === "container") {
      let insertIndex = target.index
      for (const node of mapped.nodes) {
        if (node.type !== "Control") {
          return {
            doc,
            issues: [
              {
                code: "NESTING_TOO_DEEP",
                message:
                  "Object Groups can only be placed on the panel root — nested containers are not allowed.",
              },
            ],
          }
        }
        const ok = insertIntoContainer(
          panel,
          target.containerIndex,
          node,
          insertIndex,
        )
        if (!ok) {
          return {
            doc,
            issues: [
              {
                code: "CONTAINER_NOT_FOUND",
                message: `No container at index ${target.containerIndex}.`,
              },
            ],
          }
        }
        if (insertIndex !== undefined) insertIndex += 1
      }
    } else {
      // detail — rejected by canDrop for palette payloads
      return {
        doc,
        issues: [
          allowed.issue ?? {
            code: "DETAIL_DROP_REJECTED",
            message: "Cannot drop palette items into array detail.",
          },
        ],
      }
    }
    return { doc: next, issues: validatePanelNesting(panel) }
  }

  // Move existing node — remove first, then insert (adjust indices).
  const from = parsePath(payload.path)
  if (!from) {
    return {
      doc,
      issues: [
        { code: "INVALID_PATH", message: `Invalid path "${payload.path}".` },
      ],
    }
  }

  // Array detail reorder (ADR-0009): stay inside the same options.detail list.
  if (from.kind === "detail") {
    if (target.location !== "detail" || target.controlPath !== from.controlPath) {
      return {
        doc,
        issues: [
          allowed.issue ?? {
            code: "DETAIL_SCOPE_LOCKED",
            message:
              "Array item fields can only be reordered within the same array detail.",
          },
        ],
      }
    }

    if (
      target.index === from.index ||
      target.index === from.index + 1
    ) {
      return { doc, issues: [] }
    }

    let insertIndex = target.index
    if (
      insertIndex !== undefined &&
      from.index < insertIndex
    ) {
      insertIndex -= 1
    }

    const removed = removeAtPath(panel, payload.path)
    if (!removed.ok || !removed.removed || !isControlNode(removed.removed)) {
      return {
        doc,
        issues: [
          {
            code: "NODE_NOT_FOUND",
            message: `No node at path "${payload.path}".`,
          },
        ],
      }
    }
    const ok = insertIntoDetail(
      panel,
      from.controlPath,
      removed.removed,
      insertIndex,
    )
    if (!ok) {
      return {
        doc,
        issues: [
          {
            code: "NODE_NOT_FOUND",
            message: `No array Control at path "${from.controlPath}".`,
          },
        ],
      }
    }
    return { doc: next, issues: [] }
  }

  // Adjust target index when removing from the same list before the insert point.
  let adjustedTarget = { ...target }
  if (
    from.kind === "root" &&
    target.location === "root" &&
    target.index !== undefined &&
    from.index < target.index
  ) {
    adjustedTarget = { location: "root", index: target.index - 1 }
  }
  if (
    from.kind === "inside" &&
    target.location === "container" &&
    target.containerIndex === from.containerIndex &&
    target.index !== undefined &&
    from.index < target.index
  ) {
    adjustedTarget = {
      location: "container",
      containerIndex: target.containerIndex,
      index: target.index - 1,
    }
  }

  // Moving a container onto itself / no-op
  if (
    from.kind === "root" &&
    target.location === "root" &&
    (target.index === from.index || target.index === from.index + 1)
  ) {
    return { doc, issues: [] }
  }

  const removed = removeAtPath(panel, payload.path)
  if (!removed.ok || !removed.removed) {
    return {
      doc,
      issues: [
        {
          code: "NODE_NOT_FOUND",
          message: `No node at path "${payload.path}".`,
        },
      ],
    }
  }

  const node = removed.removed

  // If we removed a root-level node before a container target index, shift containerIndex.
  if (
    from.kind === "root" &&
    adjustedTarget.location === "container" &&
    from.index < adjustedTarget.containerIndex
  ) {
    adjustedTarget = {
      ...adjustedTarget,
      containerIndex: adjustedTarget.containerIndex - 1,
    }
  }

  if (isContainerNode(node)) {
    if (adjustedTarget.location !== "root") {
      // Should have been rejected by canDrop — restore defensively.
      insertAtRoot(panel, node, from.kind === "root" ? from.index : undefined)
      return { doc, issues: [allowed.issue ?? {
        code: "NESTING_TOO_DEEP",
        message: "Cannot place a container inside another container.",
      }] }
    }
    insertAtRoot(panel, node, adjustedTarget.index)
  } else if (isControlNode(node)) {
    if (adjustedTarget.location === "root") {
      insertAtRoot(panel, node, adjustedTarget.index)
    } else if (adjustedTarget.location === "container") {
      const ok = insertIntoContainer(
        panel,
        adjustedTarget.containerIndex,
        node,
        adjustedTarget.index,
      )
      if (!ok) {
        insertAtRoot(panel, node)
        return {
          doc: next,
          issues: [
            {
              code: "CONTAINER_NOT_FOUND",
              message: `No container at index ${adjustedTarget.containerIndex}.`,
            },
          ],
        }
      }
    } else {
      // detail target should have been rejected by canDrop for non-detail sources
      insertAtRoot(panel, node, from.kind === "root" ? from.index : undefined)
      return {
        doc: next,
        issues: [
          allowed.issue ?? {
            code: "DETAIL_DROP_REJECTED",
            message: "Cannot move a panel Control into array detail.",
          },
        ],
      }
    }
  }

  return { doc: next, issues: validatePanelNesting(panel) }
}

/** Patch a Control at path (label / description / options). */
export function updateControl(
  doc: DesignerDocument,
  path: string,
  patch: ControlPatch,
): CommandResult {
  const next = cloneDoc(doc)
  const panel = getActivePanel(next)
  if (!panel) {
    return { doc, issues: [{ code: "NO_ACTIVE_STEP", message: "No active step." }] }
  }
  const node = getNodeAtPath(panel, path)
  if (!node || !isControlNode(node)) {
    return {
      doc,
      issues: [
        {
          code: "NODE_NOT_FOUND",
          message: `No Control at path "${path}".`,
        },
      ],
    }
  }

  if ("label" in patch) {
    if (patch.label === null) delete node.label
    else if (patch.label !== undefined) node.label = patch.label
  }
  if ("description" in patch) {
    if (patch.description === null || patch.description === "") {
      delete node.description
    } else if (patch.description !== undefined) {
      node.description = patch.description
    }
  }
  let legacyHide: unknown
  if (hasLegacyHideOptions(node.options as Record<string, unknown> | undefined)) {
    legacyHide =
      (node.options as Record<string, unknown>).hide ??
      (node.options as Record<string, unknown>).hidden
  }

  if ("options" in patch) {
    if (patch.options === null) {
      delete node.options
    } else if (patch.options !== undefined) {
      const merged = {
        ...(node.options ?? {}),
        ...patch.options,
      } as Record<string, unknown>
      for (const [k, v] of Object.entries(merged)) {
        if (v === undefined) delete merged[k]
      }
      if ("hide" in merged || "hidden" in merged) {
        legacyHide = merged.hide ?? merged.hidden ?? legacyHide
      }
      const cleaned = stripLegacyHideOptions(merged)
      if (cleaned) node.options = cleaned
      else delete node.options
    }
  } else if (node.options) {
    const cleaned = stripLegacyHideOptions(
      node.options as Record<string, unknown>,
    )
    if (cleaned) node.options = cleaned
    else delete node.options
  }

  if ("hide" in patch && patch.hide !== undefined) {
    applyControlHide(node, patch.hide === true)
  } else if (legacyHide !== undefined) {
    // Migrate leftover options.hide / options.hidden into rule-only hide.
    applyControlHide(node, Boolean(legacyHide))
  }

  return { doc: next, issues: [] }
}

/** Patch a container at path (type / label). */
export function updateContainer(
  doc: DesignerDocument,
  path: string,
  patch: ContainerPatch,
): CommandResult {
  const next = cloneDoc(doc)
  const panel = getActivePanel(next)
  if (!panel) {
    return { doc, issues: [{ code: "NO_ACTIVE_STEP", message: "No active step." }] }
  }
  const parsed = parsePath(path)
  if (!parsed || parsed.kind !== "root") {
    return {
      doc,
      issues: [
        {
          code: "INVALID_PATH",
          message: "Containers can only be selected at panel root paths.",
        },
      ],
    }
  }
  const node = getNodeAtPath(panel, path)
  if (!node || !isContainerNode(node)) {
    return {
      doc,
      issues: [
        {
          code: "NODE_NOT_FOUND",
          message: `No container at path "${path}".`,
        },
      ],
    }
  }
  if (patch.type) node.type = patch.type
  if ("label" in patch) {
    if (patch.label === null || patch.label === "") delete node.label
    else if (patch.label !== undefined) node.label = patch.label
  }
  return { doc: next, issues: [] }
}
