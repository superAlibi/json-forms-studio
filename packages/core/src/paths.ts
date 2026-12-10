import { isContainerNode, isControlNode } from "./nesting.js"
import type {
  ContainerNode,
  ControlNode,
  DesignerDocument,
  PanelNode,
} from "./types.js"
import { getActiveStep } from "./document.js"

export type ParsedPath =
  | { kind: "root"; index: number }
  | { kind: "inside"; containerIndex: number; index: number }

export function parsePath(path: string): ParsedPath | null {
  const rootOnly = /^root\/(\d+)$/.exec(path)
  if (rootOnly) {
    return { kind: "root", index: Number(rootOnly[1]) }
  }
  const inside = /^root\/(\d+)\/elements\/(\d+)$/.exec(path)
  if (inside) {
    return {
      kind: "inside",
      containerIndex: Number(inside[1]),
      index: Number(inside[2]),
    }
  }
  return null
}

export function rootPath(index: number): string {
  return `root/${index}`
}

export function insidePath(containerIndex: number, index: number): string {
  return `root/${containerIndex}/elements/${index}`
}

export function getNodeAtPath(
  panel: PanelNode,
  path: string,
): ContainerNode | ControlNode | undefined {
  const parsed = parsePath(path)
  if (!parsed) return undefined
  if (parsed.kind === "root") {
    return panel.elements[parsed.index]
  }
  const container = panel.elements[parsed.containerIndex]
  if (!container || !isContainerNode(container)) return undefined
  return container.elements[parsed.index]
}

export function removeAtPath(
  panel: PanelNode,
  path: string,
): { removed?: ContainerNode | ControlNode; ok: boolean } {
  const parsed = parsePath(path)
  if (!parsed) return { ok: false }

  if (parsed.kind === "root") {
    if (parsed.index < 0 || parsed.index >= panel.elements.length) {
      return { ok: false }
    }
    const [removed] = panel.elements.splice(parsed.index, 1)
    return { removed, ok: true }
  }

  const container = panel.elements[parsed.containerIndex]
  if (!container || !isContainerNode(container)) return { ok: false }
  if (parsed.index < 0 || parsed.index >= container.elements.length) {
    return { ok: false }
  }
  const [removed] = container.elements.splice(parsed.index, 1)
  return { removed, ok: true }
}

export function insertAtRoot(
  panel: PanelNode,
  node: ContainerNode | ControlNode,
  index?: number,
): void {
  if (index === undefined || index < 0 || index > panel.elements.length) {
    panel.elements.push(node)
    return
  }
  panel.elements.splice(index, 0, node)
}

export function insertIntoContainer(
  panel: PanelNode,
  containerIndex: number,
  control: ControlNode,
  index?: number,
): boolean {
  const container = panel.elements[containerIndex]
  if (!container || !isContainerNode(container)) return false
  if (index === undefined || index < 0 || index > container.elements.length) {
    container.elements.push(control)
  } else {
    container.elements.splice(index, 0, control)
  }
  return true
}

export function getActivePanel(
  doc: DesignerDocument,
): PanelNode | undefined {
  return getActiveStep(doc)?.panel
}

export function isControlAtPath(panel: PanelNode, path: string): boolean {
  const node = getNodeAtPath(panel, path)
  return !!node && isControlNode(node)
}

export function isContainerAtPath(panel: PanelNode, path: string): boolean {
  const node = getNodeAtPath(panel, path)
  return !!node && isContainerNode(node)
}
