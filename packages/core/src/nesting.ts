import type {
  ContainerNode,
  ControlNode,
  DesignerIssue,
  LayoutElement,
  PanelNode,
} from "./types.js"

/**
 * Container depth that counts as unreasonably deep.
 * Panel root is depth 0; a container placed on the root is depth 1.
 * Depth 4 or greater warns. The design stays editable.
 */
export const NESTING_WARN_DEPTH = 4

export function isControlNode(
  node: ContainerNode | ControlNode | LayoutElement,
): node is ControlNode {
  return node.type === "Control"
}

export function isContainerNode(
  node: ContainerNode | ControlNode | LayoutElement,
): node is ContainerNode {
  return (
    node.type === "VerticalLayout" ||
    node.type === "HorizontalLayout" ||
    node.type === "Group"
  )
}

function isLayoutType(type: unknown): boolean {
  return (
    type === "VerticalLayout" || type === "HorizontalLayout" || type === "Group"
  )
}

/**
 * Structural check for nested layouts.
 * Deep nesting is allowed; malformed container `elements` are reported.
 */
export function validatePanelNesting(panel: PanelNode): DesignerIssue[] {
  const issues: DesignerIssue[] = []

  const walk = (elements: unknown, path: string) => {
    if (!Array.isArray(elements)) {
      issues.push({
        code: "INVALID_NODE_SHAPE",
        message: "Layout elements must be an array.",
        path,
      })
      return
    }
    elements.forEach((child, index) => {
      if (!child || typeof child !== "object") return
      const node = child as { type?: unknown; elements?: unknown }
      if (node.type === "Control") return
      if (!isLayoutType(node.type)) return
      walk(node.elements, `${path}.elements[${index}]`)
    })
  }

  walk(panel.elements, "panel")
  return issues
}

/** Deepest grouping-container depth in the panel (root children start at 1). */
export function maxContainerDepth(panel: PanelNode): number {
  let max = 0
  const walk = (elements: LayoutElement[] | undefined, depth: number) => {
    if (!Array.isArray(elements)) return
    for (const child of elements) {
      if (!child || !isContainerNode(child)) continue
      if (depth > max) max = depth
      walk(child.elements, depth + 1)
    }
  }
  walk(panel.elements, 1)
  return max
}

export function panelHasDeepNesting(panel: PanelNode): boolean {
  return maxContainerDepth(panel) >= NESTING_WARN_DEPTH
}

/** Non-blocking warning when layout nesting reaches {@link NESTING_WARN_DEPTH}. */
export function collectNestingDepthWarnings(panel: PanelNode): DesignerIssue[] {
  if (!panelHasDeepNesting(panel)) return []
  return [
    {
      code: "NESTING_DEPTH_WARNING",
      message: `This design is not reasonable enough: layout nesting reaches depth ${NESTING_WARN_DEPTH} or more. Editing is still allowed.`,
      path: "panel",
    },
  ]
}
