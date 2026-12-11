import { isContainerNode, isControlNode } from "./nesting.js"
import type {
  DesignerDocument,
  DesignerIssue,
  LayoutElement,
  PanelNode,
} from "./types.js"

/**
 * Collect every Control `scope` across all steps (global designer usage).
 * Order is stable by step order then panel DFS.
 */
export function collectUsedScopes(doc: DesignerDocument): string[] {
  const scopes: string[] = []
  for (const step of doc.steps) {
    walkPanelScopes(step.panel, (scope) => {
      scopes.push(scope)
    })
  }
  return scopes
}

/** Unique scopes that appear at least once in the document. */
export function collectUsedScopeSet(doc: DesignerDocument): Set<string> {
  return new Set(collectUsedScopes(doc))
}

/** How many times each scope appears across all steps. */
export function countScopeUsage(doc: DesignerDocument): Map<string, number> {
  const counts = new Map<string, number>()
  for (const scope of collectUsedScopes(doc)) {
    counts.set(scope, (counts.get(scope) ?? 0) + 1)
  }
  return counts
}

export function isScopeUsed(doc: DesignerDocument, scope: string): boolean {
  return collectUsedScopeSet(doc).has(scope)
}

/**
 * Scopes that appear more than once anywhere in the document.
 * ADR-0004 allows duplicates; these are for UI warn / optional policy.
 */
export function findDuplicateScopes(doc: DesignerDocument): string[] {
  const counts = countScopeUsage(doc)
  return [...counts.entries()]
    .filter(([, n]) => n > 1)
    .map(([scope]) => scope)
    .sort()
}

export type ScopePolicy = "allow" | "warn" | "block"

/**
 * Evaluate placing another Control with `scope` under the current policy.
 * Default product policy remains **allow** (ADR-0004) with **warn** for UX.
 */
export function evaluateScopePlacement(
  doc: DesignerDocument,
  scope: string,
  policy: ScopePolicy = "warn",
): { ok: boolean; alreadyUsed: boolean; count: number; issue?: DesignerIssue } {
  const count = countScopeUsage(doc).get(scope) ?? 0
  const alreadyUsed = count > 0
  if (!alreadyUsed || policy === "allow") {
    return { ok: true, alreadyUsed, count }
  }
  if (policy === "warn") {
    return {
      ok: true,
      alreadyUsed,
      count,
      issue: {
        code: "SCOPE_ALREADY_USED",
        message: `Scope "${scope}" is already used ${count} time(s) in the designer. Duplicate Controls are allowed.`,
      },
    }
  }
  // block
  return {
    ok: false,
    alreadyUsed,
    count,
    issue: {
      code: "SCOPE_DUPLICATE_BLOCKED",
      message: `Scope "${scope}" is already placed. Duplicate Controls are blocked by policy.`,
    },
  }
}

/** Non-blocking validation issues for duplicate scopes (export / status). */
export function validateDuplicateScopes(doc: DesignerDocument): DesignerIssue[] {
  return findDuplicateScopes(doc).map((scope) => {
    const count = countScopeUsage(doc).get(scope) ?? 0
    return {
      code: "SCOPE_DUPLICATE",
      message: `Scope "${scope}" appears ${count} times across steps.`,
      path: scope,
    }
  })
}

function walkElements(
  elements: LayoutElement[] | undefined,
  visit: (scope: string) => void,
): void {
  if (!Array.isArray(elements)) return
  for (const el of elements) {
    if (!el) continue
    if (isControlNode(el)) {
      visit(el.scope)
      continue
    }
    if (isContainerNode(el)) {
      walkElements(el.elements, visit)
    }
  }
}

function walkPanelScopes(
  panel: PanelNode,
  visit: (scope: string) => void,
): void {
  walkElements(panel.elements, visit)
}
