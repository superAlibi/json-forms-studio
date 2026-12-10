import type { ArrayDetailLayout, ControlNode } from "./types.js"

const DETAIL_LAYOUT_TYPES = new Set([
  "VerticalLayout",
  "HorizontalLayout",
  "Group",
])

/**
 * Read JSON Forms `options.detail` on an array Control (object items).
 * Returns undefined for primitive arrays or malformed detail.
 */
export function getControlDetail(
  control: ControlNode,
): ArrayDetailLayout | undefined {
  const raw = control.options?.detail
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined
  const detail = raw as Record<string, unknown>
  if (typeof detail.type !== "string" || !DETAIL_LAYOUT_TYPES.has(detail.type)) {
    return undefined
  }
  if (!Array.isArray(detail.elements)) return undefined
  return detail as ArrayDetailLayout
}

/** True when the Control carries an editable array-item detail layout. */
export function controlHasDetail(control: ControlNode): boolean {
  const detail = getControlDetail(control)
  return !!detail && detail.elements.length >= 0
}

/**
 * Ensure `options.detail` exists as a mutable layout (creates empty VerticalLayout).
 * Used when inserting into detail after the last item was removed.
 */
export function ensureControlDetail(control: ControlNode): ArrayDetailLayout {
  const existing = getControlDetail(control)
  if (existing) return existing
  const detail: ArrayDetailLayout = {
    type: "VerticalLayout",
    elements: [],
  }
  control.options = {
    ...(control.options ?? {}),
    detail,
  }
  return detail
}
