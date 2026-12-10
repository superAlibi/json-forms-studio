import type { ControlNode, ControlRule } from "./types.js"

/**
 * JSON Forms visibility is driven by `rule` (`HIDE` / `SHOW`), not by
 * `options.hide` / `options.hidden` (those are not honored by the runtime).
 * A condition with `schema: true` is always fulfilled, so HIDE always hides.
 */
export function createAlwaysHideRule(): ControlRule {
  return {
    effect: "HIDE",
    condition: {
      scope: "#",
      schema: true,
    },
  }
}

export function isAlwaysHideRule(rule: ControlRule | undefined): boolean {
  if (!rule || rule.effect !== "HIDE") return false
  const condition = rule.condition
  if (!condition || typeof condition !== "object") return false
  return (
    condition.scope === "#" &&
    (condition as { schema?: unknown }).schema === true
  )
}

/** Legacy designer flags that must never appear on exported Controls. */
const LEGACY_HIDE_OPTION_KEYS = ["hide", "hidden"] as const

export function stripLegacyHideOptions(
  options: Record<string, unknown> | undefined,
): Record<string, unknown> | undefined {
  if (!options) return undefined
  const next = { ...options }
  for (const key of LEGACY_HIDE_OPTION_KEYS) {
    delete next[key]
  }
  return Object.keys(next).length > 0 ? next : undefined
}

export function hasLegacyHideOptions(
  options: Record<string, unknown> | undefined,
): boolean {
  if (!options) return false
  return LEGACY_HIDE_OPTION_KEYS.some((key) => key in options)
}

export function controlIsHidden(node: ControlNode): boolean {
  return isAlwaysHideRule(node.rule)
}

/**
 * Apply designer hide toggle: only JSON Forms `rule`. Always strip legacy
 * `options.hide` / `options.hidden` so they never linger on the document.
 */
export function applyControlHide(node: ControlNode, hide: boolean): void {
  const cleaned = stripLegacyHideOptions(
    node.options as Record<string, unknown> | undefined,
  )
  if (cleaned) node.options = cleaned
  else delete node.options

  if (hide) {
    node.rule = createAlwaysHideRule()
    return
  }

  if (isAlwaysHideRule(node.rule)) {
    delete node.rule
  }
}
