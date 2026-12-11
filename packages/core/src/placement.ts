import { isContainerNode, isControlNode } from "./nesting.js"
import {
  containerPathOf,
  getNodeAtPath,
  isControlHostPath,
  parsePath,
} from "./paths.js"
import type {
  DesignerIssue,
  DragPayload,
  DropTarget,
  PanelNode,
} from "./types.js"

const REJECT_SELF_DESCENDANT: DesignerIssue = {
  code: "NESTING_SELF_DESCENDANT",
  message: "A container cannot be dropped into itself or one of its descendants.",
}

const REJECT_DETAIL_EXTERNAL: DesignerIssue = {
  code: "DETAIL_DROP_REJECTED",
  message:
    "Array item fields cannot accept palette drops or panel nodes from outside. Reorder existing item fields only.",
}

const REJECT_DETAIL_LEAVE: DesignerIssue = {
  code: "DETAIL_SCOPE_LOCKED",
  message:
    "Array item fields use item-relative scopes and can only be reordered within the same array detail.",
}

function containerTargetIssue(
  panel: PanelNode,
  target: Extract<DropTarget, { location: "container" }>,
): DesignerIssue | undefined {
  const path = containerPathOf(target)
  if (!path) {
    return {
      code: "CONTAINER_NOT_FOUND",
      message: "Container drop target is missing a path.",
    }
  }
  const container = getNodeAtPath(panel, path)
  if (!container || !isContainerNode(container)) {
    return {
      code: "CONTAINER_NOT_FOUND",
      message: `No container at path "${path}".`,
    }
  }
  return undefined
}

function dropsIntoSelfOrDescendant(
  fromPath: string,
  target: DropTarget,
): boolean {
  if (target.location !== "container") return false
  const containerPath = containerPathOf(target)
  if (!containerPath) return false
  return (
    containerPath === fromPath || containerPath.startsWith(`${fromPath}/`)
  )
}

/**
 * Whether a drag payload may land on the given drop target (ADR-0003 / 0004 / 0009).
 * Nested layouts are allowed. Deep nesting warns after the drop and does not reject it.
 */
export function canDrop(
  panel: PanelNode,
  payload: DragPayload,
  target: DropTarget,
): { ok: boolean; issue?: DesignerIssue } {
  // Detail slots: only reorder of siblings already in that detail.
  if (target.location === "detail") {
    if (!isControlHostPath(target.controlPath)) {
      return {
        ok: false,
        issue: {
          code: "INVALID_PATH",
          message: `Invalid array control path "${target.controlPath}".`,
        },
      }
    }
    const host = getNodeAtPath(panel, target.controlPath)
    if (!host || !isControlNode(host)) {
      return {
        ok: false,
        issue: {
          code: "NODE_NOT_FOUND",
          message: `No array Control at path "${target.controlPath}".`,
        },
      }
    }
    if (payload.kind !== "panel-node") {
      return { ok: false, issue: REJECT_DETAIL_EXTERNAL }
    }
    const from = parsePath(payload.path)
    if (!from || from.kind !== "detail") {
      return { ok: false, issue: REJECT_DETAIL_EXTERNAL }
    }
    if (from.controlPath !== target.controlPath) {
      return { ok: false, issue: REJECT_DETAIL_LEAVE }
    }
    return { ok: true }
  }

  if (target.location === "container") {
    const missing = containerTargetIssue(panel, target)
    if (missing) return { ok: false, issue: missing }
  }

  if (payload.kind === "palette-container") {
    return { ok: true }
  }

  if (payload.kind === "palette-property") {
    return { ok: true }
  }

  // Moving an existing panel node
  const from = parsePath(payload.path)
  if (!from) {
    return {
      ok: false,
      issue: { code: "INVALID_PATH", message: `Invalid path "${payload.path}".` },
    }
  }

  // Detail children cannot leave their detail layout (item-relative scopes).
  if (from.kind === "detail") {
    return { ok: false, issue: REJECT_DETAIL_LEAVE }
  }

  const node = getNodeAtPath(panel, payload.path)
  if (!node) {
    return {
      ok: false,
      issue: {
        code: "NODE_NOT_FOUND",
        message: `No node at path "${payload.path}".`,
      },
    }
  }

  if (isContainerNode(node) && dropsIntoSelfOrDescendant(payload.path, target)) {
    return { ok: false, issue: REJECT_SELF_DESCENDANT }
  }

  if (isContainerNode(node) || isControlNode(node)) {
    return { ok: true }
  }

  return {
    ok: false,
    issue: { code: "INVALID_DROP", message: "Drop is not allowed." },
  }
}
