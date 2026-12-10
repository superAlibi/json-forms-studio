import { dispatchRenderer } from "./dispatch.js"
import type {
  DesignerRenderContext,
  DesignerRenderSlot,
  DesignerRendererEntry,
} from "./types.js"

/**
 * Parent → child slot tree for designer chrome (json-schema-editor style).
 *
 * Child slots are composed **only** by the default parent panel implementation.
 * When a host overrides the parent (`palette` / `inspector`), that parent's
 * children are inactive and must not be dispatched for composition.
 */
export const PANEL_SLOT_CHILDREN = {
  palette: ["container", "property"],
  designArea: [],
  inspector: ["general", "options", "rule"],
  container: [],
  property: [],
  general: [],
  options: [],
  rule: [],
} as const satisfies Record<DesignerRenderSlot, readonly DesignerRenderSlot[]>

/** Child → parent (undefined for top-level panes). */
export const PANEL_SLOT_PARENT: Partial<
  Record<DesignerRenderSlot, DesignerRenderSlot>
> = {
  container: "palette",
  property: "palette",
  general: "inspector",
  options: "inspector",
  rule: "inspector",
}

export type PanelParentSlot = "palette" | "inspector"

export function getSlotParent(
  slot: DesignerRenderSlot,
): DesignerRenderSlot | undefined {
  return PANEL_SLOT_PARENT[slot]
}

export function getSlotChildren(
  slot: DesignerRenderSlot,
): readonly DesignerRenderSlot[] {
  return PANEL_SLOT_CHILDREN[slot]
}

export function isNestedSlot(slot: DesignerRenderSlot): boolean {
  return getSlotParent(slot) !== undefined
}

/**
 * Whether a child slot may be composed for the current shell.
 * Nested overrides apply only when the parent panel uses the default chrome.
 */
export function isChildSlotActive(
  childSlot: DesignerRenderSlot,
  parentIsDefault: boolean,
): boolean {
  if (!parentIsDefault) return false
  return isNestedSlot(childSlot)
}

/**
 * Dispatch a nested (child) slot renderer **only** when the parent panel is
 * still the package default. Returns `undefined` when the parent was overridden
 * or no child entry matches.
 */
export function dispatchChildRenderer<TComponent = unknown>(
  entries: readonly DesignerRendererEntry<TComponent>[],
  childSlot: DesignerRenderSlot,
  ctx: Omit<DesignerRenderContext, "slot">,
  options: { parentIsDefault: boolean },
): DesignerRendererEntry<TComponent> | undefined {
  if (!isChildSlotActive(childSlot, options.parentIsDefault)) {
    return undefined
  }
  const parent = getSlotParent(childSlot)
  if (!parent) return undefined
  const allowed = getSlotChildren(parent) as readonly DesignerRenderSlot[]
  if (!allowed.includes(childSlot)) return undefined

  return dispatchRenderer(entries, { ...ctx, slot: childSlot })
}

/**
 * Resolve parent + child renderers for a panel tree.
 * Children are `undefined` whenever the parent entry won (custom parent).
 */
export function resolvePanelSlotRenderers<TComponent = unknown>(
  entries: readonly DesignerRendererEntry<TComponent>[],
  parentSlot: PanelParentSlot,
  ctx: Omit<DesignerRenderContext, "slot">,
): {
  parent: DesignerRendererEntry<TComponent> | undefined
  parentIsDefault: boolean
  children: Partial<
    Record<DesignerRenderSlot, DesignerRendererEntry<TComponent> | undefined>
  >
} {
  const parent = dispatchRenderer(entries, { ...ctx, slot: parentSlot })
  const parentIsDefault = parent === undefined
  const children: Partial<
    Record<DesignerRenderSlot, DesignerRendererEntry<TComponent> | undefined>
  > = {}
  for (const child of getSlotChildren(parentSlot)) {
    children[child] = dispatchChildRenderer(entries, child, ctx, {
      parentIsDefault,
    })
  }
  return { parent, parentIsDefault, children }
}
