import { ensureControlDetail, getControlDetail } from "./array-detail.js"
import { isContainerNode, isControlNode } from "./nesting.js"
import type {
  ContainerNode,
  ControlNode,
  DesignerDocument,
  DropTarget,
  LayoutElement,
  PanelNode,
} from "./types.js"
import { getActiveStep } from "./document.js"

export type ParsedPath =
  | { kind: "node"; indices: number[] }
  | {
      kind: "detail"
      /** Path of the owning array Control. */
      controlPath: string
      index: number
    }

const DETAIL_PATH = /^(root\/\d+(?:\/elements\/\d+)*)\/detail\/(\d+)$/
const NODE_PATH = /^root\/\d+(?:\/elements\/\d+)*$/

export function parsePath(path: string): ParsedPath | null {
  const detail = DETAIL_PATH.exec(path)
  if (detail) {
    return {
      kind: "detail",
      controlPath: detail[1]!,
      index: Number(detail[2]),
    }
  }
  if (!NODE_PATH.test(path)) return null
  const parts = path.split("/")
  const indices: number[] = []
  // root / i / elements / j / elements / k ...
  if (parts[0] !== "root" || parts.length < 2) return null
  const rootIndex = Number(parts[1])
  if (!Number.isInteger(rootIndex) || rootIndex < 0) return null
  indices.push(rootIndex)
  for (let i = 2; i < parts.length; i += 2) {
    if (parts[i] !== "elements") return null
    const next = Number(parts[i + 1])
    if (!Number.isInteger(next) || next < 0) return null
    indices.push(next)
  }
  if (parts.length !== 2 + (indices.length - 1) * 2) return null
  return { kind: "node", indices }
}

/** True when `path` selects a Control inside `options.detail`. */
export function isDetailPath(path: string): boolean {
  return parsePath(path)?.kind === "detail"
}

/** True when `path` is a panel node path (not a detail child). */
export function isControlHostPath(path: string): boolean {
  return NODE_PATH.test(path)
}

export function rootPath(index: number): string {
  return `root/${index}`
}

export function insidePath(containerIndex: number, index: number): string {
  return `root/${containerIndex}/elements/${index}`
}

export function childPath(parentPath: string, index: number): string {
  if (parentPath === "panel" || parentPath === "") return rootPath(index)
  return `${parentPath}/elements/${index}`
}

export function detailPath(controlPath: string, index: number): string {
  return `${controlPath}/detail/${index}`
}

export function pathFromIndices(indices: number[]): string {
  if (indices.length === 0) return "panel"
  let path = rootPath(indices[0]!)
  for (let i = 1; i < indices.length; i += 1) {
    path = `${path}/elements/${indices[i]}`
  }
  return path
}

/** Resolve the container path for a drop target, including the root-index form. */
export function containerPathOf(
  target: Extract<DropTarget, { location: "container" }>,
): string | undefined {
  if (typeof target.containerPath === "string" && target.containerPath.length > 0) {
    return target.containerPath
  }
  if (typeof target.containerIndex === "number") {
    return rootPath(target.containerIndex)
  }
  return undefined
}

function listAt(
  panel: PanelNode,
  parentIndices: number[],
): LayoutElement[] | undefined {
  let list: LayoutElement[] = panel.elements
  for (const index of parentIndices) {
    const node = list[index]
    if (!node || !isContainerNode(node) || !Array.isArray(node.elements)) {
      return undefined
    }
    list = node.elements
  }
  return list
}

export function getNodeAtPath(
  panel: PanelNode,
  path: string,
): ContainerNode | ControlNode | undefined {
  const parsed = parsePath(path)
  if (!parsed) return undefined

  if (parsed.kind === "node") {
    const parent = listAt(panel, parsed.indices.slice(0, -1))
    if (!parent) return undefined
    return parent[parsed.indices[parsed.indices.length - 1]!]
  }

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

  if (parsed.kind === "node") {
    const parent = listAt(panel, parsed.indices.slice(0, -1))
    const index = parsed.indices[parsed.indices.length - 1]!
    if (!parent || index < 0 || index >= parent.length) return { ok: false }
    const [removed] = parent.splice(index, 1)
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
  containerRef: number | string,
  node: LayoutElement,
  index?: number,
): boolean {
  const path =
    typeof containerRef === "number" ? rootPath(containerRef) : containerRef
  const container = getNodeAtPath(panel, path)
  if (!container || !isContainerNode(container)) return false
  if (!Array.isArray(container.elements)) container.elements = []
  if (index === undefined || index < 0 || index > container.elements.length) {
    container.elements.push(node)
  } else {
    container.elements.splice(index, 0, node)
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

/**
 * Shift indices in `targetIndices` that point past a node removed from
 * the same parent list. Paths inside the removed subtree are left unchanged.
 */
export function adjustIndicesAfterRemoval(
  targetIndices: number[],
  removedIndices: number[],
): number[] {
  const parentLen = removedIndices.length - 1
  if (targetIndices.length <= parentLen) return targetIndices
  for (let i = 0; i < parentLen; i += 1) {
    if (targetIndices[i] !== removedIndices[i]) return targetIndices
  }
  const removedIndex = removedIndices[parentLen]!
  if (targetIndices[parentLen]! > removedIndex) {
    const next = targetIndices.slice()
    next[parentLen] = next[parentLen]! - 1
    return next
  }
  return targetIndices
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

/** Ancestor node paths from the outermost container down to the parent of `path`. */
export function ancestorPaths(path: string): string[] {
  const parsed = parsePath(path)
  if (!parsed) return []
  if (parsed.kind === "detail") {
    const host = parsePath(parsed.controlPath)
    const paths: string[] = []
    if (host?.kind === "node") {
      for (let i = 1; i < host.indices.length; i += 1) {
        paths.push(pathFromIndices(host.indices.slice(0, i)))
      }
    }
    paths.push(parsed.controlPath)
    return paths
  }
  const paths: string[] = []
  for (let i = 1; i < parsed.indices.length; i += 1) {
    paths.push(pathFromIndices(parsed.indices.slice(0, i)))
  }
  return paths
}
