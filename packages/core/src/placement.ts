import { isContainerNode, isControlNode } from "./nesting.js"
import { getNodeAtPath, parsePath } from "./paths.js"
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

/**
 * Whether a drag payload may land on the given drop target (ADR-0003 / 0004).
 */
export function canDrop(
  panel: PanelNode,
  payload: DragPayload,
  target: DropTarget,
): { ok: boolean; issue?: DesignerIssue } {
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
    // Prevent dropping a control into itself somehow — N/A for controls.
    return { ok: true }
  }

  return {
    ok: false,
    issue: { code: "INVALID_DROP", message: "Drop is not allowed." },
  }
}
