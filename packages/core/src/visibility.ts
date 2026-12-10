import type { ControlNode, ControlRule } from "./types.js"

/**
 * JSON Forms ignores `options.hide`. Visibility comes from `rule` + `RuleEffect.HIDE`.
 * A condition with `schema: true` is always fulfilled, so HIDE always hides the control.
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

/** Coerce inspector / imported values to a real boolean. */
export function coerceHideOption(value: unknown): boolean | undefined {
  if (value === undefined) return undefined
  if (value === null) return false
  if (typeof value === "boolean") return value
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase()
    if (normalized === "true" || normalized === "1") return true
    if (normalized === "false" || normalized === "0" || normalized === "") {
      return false
    }
  }
  if (typeof value === "number") return value !== 0
  return Boolean(value)
}

export function controlIsHidden(node: ControlNode): boolean {
  if (isAlwaysHideRule(node.rule)) return true
  return coerceHideOption(node.options?.hide) === true
}

/**
 * Apply designer "hide" toggle onto a Control: keep `options.hide` for the
 * inspector, and mirror it to a JSON Forms always-HIDE rule for preview/runtime.
 */
export function applyControlHide(
  node: ControlNode,
  hide: boolean | undefined,
): void {
  if (hide) {
    node.options = { ...(node.options ?? {}), hide: true }
    node.rule = createAlwaysHideRule()
    return
  }

  if (node.options && "hide" in node.options) {
    delete node.options.hide
    if (Object.keys(node.options).length === 0) delete node.options
  }
  if (isAlwaysHideRule(node.rule)) {
    delete node.rule
  }
}
