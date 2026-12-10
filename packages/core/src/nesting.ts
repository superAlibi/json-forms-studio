import type { ContainerNode, ControlNode, PanelNode } from "./types.js"
import type { DesignerIssue } from "./types.js"

export function isControlNode(
  node: ContainerNode | ControlNode,
): node is ControlNode {
  return node.type === "Control"
}

export function isContainerNode(
  node: ContainerNode | ControlNode,
): node is ContainerNode {
  return node.type !== "Control"
}

/**
 * ADR-0003: besides the panel root, at most one grouping container level.
 * Containers may only hold Controls.
 */
export function validatePanelNesting(panel: PanelNode): DesignerIssue[] {
  const issues: DesignerIssue[] = []

  for (let i = 0; i < panel.elements.length; i += 1) {
    const child = panel.elements[i]
    if (!child) continue

    if (isControlNode(child)) continue

    for (let j = 0; j < child.elements.length; j += 1) {
      const grand = child.elements[j]
      if (!grand) continue
      if (grand.type !== "Control") {
        issues.push({
          code: "NESTING_TOO_DEEP",
          message:
            "Containers may only contain Controls; nested containers are not allowed.",
          path: `elements[${i}].elements[${j}]`,
        })
      }
    }
  }

  return issues
}

/** True when a new container may be placed as a direct child of the panel root. */
export function canPlaceContainerOnRoot(panel: PanelNode): boolean {
  return validatePanelNesting(panel).length === 0
}
