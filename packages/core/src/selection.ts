import { getActiveStep } from "./document.js"
import { getNodeAtPath, isDetailPath, parsePath } from "./paths.js"
import { isContainerNode, isControlNode } from "./nesting.js"
import type {
  ContainerNode,
  ControlNode,
  DesignerDocument,
  PanelNode,
  SelectionPath,
} from "./types.js"

export type SelectedTarget =
  | { kind: "panel"; panel: PanelNode }
  | { kind: "control"; path: string; node: ControlNode }
  | { kind: "container"; path: string; node: ContainerNode }

export function resolveSelection(
  doc: DesignerDocument,
  path: SelectionPath | null | undefined,
): SelectedTarget | undefined {
  if (!path) return undefined
  const step = getActiveStep(doc)
  if (!step) return undefined

  if (path === "panel") {
    return { kind: "panel", panel: step.panel }
  }

  const node = getNodeAtPath(step.panel, path)
  if (!node) return undefined
  if (isControlNode(node)) {
    return { kind: "control", path, node }
  }
  if (isContainerNode(node)) {
    return { kind: "container", path, node }
  }
  return undefined
}

/** True when selection still points at a node in the active step. */
export function isSelectionValid(
  doc: DesignerDocument,
  path: SelectionPath | null | undefined,
): boolean {
  return resolveSelection(doc, path) !== undefined
}

/**
 * After structural edits, keep selection if still valid; otherwise clear.
 */
export function coerceSelection(
  doc: DesignerDocument,
  path: SelectionPath | null | undefined,
): SelectionPath | null {
  if (!path) return null
  return isSelectionValid(doc, path) ? path : null
}

export function selectionLabel(target: SelectedTarget): string {
  if (target.kind === "panel") return `Panel (${target.panel.type})`
  if (target.kind === "control") {
    const label =
      typeof target.node.label === "string"
        ? target.node.label
        : target.node.scope.split("/").pop()
    if (isDetailPath(target.path)) {
      return `Array item · ${label}`
    }
    return `Control · ${label}`
  }
  return `${target.node.type}${target.node.label ? ` · ${target.node.label}` : ""}`
}

export { parsePath }
