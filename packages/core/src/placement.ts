import { isContainerNode, isControlNode } from "./nesting.js"
import { getNodeAtPath, isControlHostPath, parsePath } from "./paths.js"
import type {
  DesignerIssue,
  DragPayload,
  DropTarget,
  PanelNode,
} from "./types.js"

const REJECT_NESTED_CONTAINER: DesignerIssue = {
  code: "NESTING_TOO_DEEP",
  message:
    "Containers can only be placed on the panel root — nested containers are not allowed.",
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

/**
 * Whether a drag payload may land on the given drop target (ADR-0003 / 0004 / 0009).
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

  if (payload.kind === "palette-container") {
    if (target.location !== "root") {
      return { ok: false, issue: REJECT_NESTED_CONTAINER }
    }
    return { ok: true }
  }

  if (payload.kind === "palette-property") {
    // Objects map to Group on root, or expand to Controls inside a container.
    // Arrays and leaves are always Controls and may land in either place.
    if (target.location === "root") return { ok: true }
    const container = panel.elements[target.containerIndex]
    if (!container || !isContainerNode(container)) {
      return {
        ok: false,
        issue: {
          code: "CONTAINER_NOT_FOUND",
          message: `No container at index ${target.containerIndex}.`,
        },
      }
    }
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

  if (isContainerNode(node)) {
    if (target.location !== "root") {
      return { ok: false, issue: REJECT_NESTED_CONTAINER }
    }
    return { ok: true }
  }

  // Control moves: root or into a container
  if (isControlNode(node)) {
    if (target.location === "root") return { ok: true }
    const container = panel.elements[target.containerIndex]
    if (!container || !isContainerNode(container)) {
      return {
        ok: false,
        issue: {
          code: "CONTAINER_NOT_FOUND",
          message: `No container at index ${target.containerIndex}.`,
        },
      }
    }
    return { ok: true }
  }

  return {
    ok: false,
    issue: { code: "INVALID_DROP", message: "Drop is not allowed." },
  }
}
