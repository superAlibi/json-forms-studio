import { ensureControlDetail, getControlDetail } from "./array-detail.js"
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
  | {
      kind: "detail"
      /** Path of the owning array Control (`root/{i}` or `root/{i}/elements/{j}`). */
      controlPath: string
      index: number
    }

const DETAIL_PATH =
  /^(root\/\d+(?:\/elements\/\d+)?)\/detail\/(\d+)$/
const ROOT_PATH = /^root\/(\d+)$/
const INSIDE_PATH = /^root\/(\d+)\/elements\/(\d+)$/
const CONTROL_PATH_ONLY = /^root\/\d+(?:\/elements\/\d+)?$/

export function parsePath(path: string): ParsedPath | null {
  const detail = DETAIL_PATH.exec(path)
  if (detail) {
    return {
      kind: "detail",
      controlPath: detail[1]!,
      index: Number(detail[2]),
    }
  }
  const rootOnly = ROOT_PATH.exec(path)
  if (rootOnly) {
    return { kind: "root", index: Number(rootOnly[1]) }
  }
  const inside = INSIDE_PATH.exec(path)
  if (inside) {
    return {
      kind: "inside",
      containerIndex: Number(inside[1]),
      index: Number(inside[2]),
    }
  }
  return null
}

/** True when `path` selects a Control inside `options.detail`. */
export function isDetailPath(path: string): boolean {
  return parsePath(path)?.kind === "detail"
}

/** True when `path` is a panel Control/container path (not a detail child). */
export function isControlHostPath(path: string): boolean {
  return CONTROL_PATH_ONLY.test(path)
}

export function rootPath(index: number): string {
  return `root/${index}`
}

export function insidePath(containerIndex: number, index: number): string {
  return `root/${containerIndex}/elements/${index}`
}

export function detailPath(controlPath: string, index: number): string {
  return `${controlPath}/detail/${index}`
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

  if (parsed.kind === "inside") {
    const container = panel.elements[parsed.containerIndex]
    if (!container || !isContainerNode(container)) return undefined
    return container.elements[parsed.index]
  }

  // detail child
  const host = getNodeAtPath(panel, parsed.controlPath)
  if (!host || !isControlNode(host)) return undefined
  const detail = getControlDetail(host)
  if (!detail) return undefined
  return detail.elements[parsed.index]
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

  if (parsed.kind === "inside") {
    const container = panel.elements[parsed.containerIndex]
    if (!container || !isContainerNode(container)) return { ok: false }
    if (parsed.index < 0 || parsed.index >= container.elements.length) {
      return { ok: false }
    }
    const [removed] = container.elements.splice(parsed.index, 1)
    return { removed, ok: true }
  }

  const host = getNodeAtPath(panel, parsed.controlPath)
  if (!host || !isControlNode(host)) return { ok: false }
  const detail = getControlDetail(host)
  if (!detail) return { ok: false }
  if (parsed.index < 0 || parsed.index >= detail.elements.length) {
    return { ok: false }
  }
  const [removed] = detail.elements.splice(parsed.index, 1)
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

/**
 * Insert a Control into an array Control's `options.detail` elements list.
 */
export function insertIntoDetail(
  panel: PanelNode,
  controlPath: string,
  control: ControlNode,
  index?: number,
): boolean {
  const host = getNodeAtPath(panel, controlPath)
  if (!host || !isControlNode(host)) return false
  const detail = ensureControlDetail(host)
  if (index === undefined || index < 0 || index > detail.elements.length) {
    detail.elements.push(control)
  } else {
    detail.elements.splice(index, 0, control)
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
