import { buildPropertyTree, collectLeafScopes } from "./schema.js"
import { isControlNode, isContainerNode, validatePanelNesting } from "./nesting.js"
import { collectNestingDepthWarnings } from "./nesting.js"
import type {
  DesignerDocument,
  DesignerIssue,
  LayoutElement,
  PanelNode,
} from "./types.js"

export function validateDocument(doc: DesignerDocument): DesignerIssue[] {
  const issues: DesignerIssue[] = []

  if (doc.version !== 1) {
    issues.push({
      code: "UNSUPPORTED_VERSION",
      message: `Unsupported document version ${String(doc.version)}.`,
    })
  }

  if (!Array.isArray(doc.steps) || doc.steps.length === 0) {
    issues.push({
      code: "NO_STEPS",
      message: "Document must contain at least one step.",
    })
    return issues
  }

  const ids = new Set<string>()
  for (const step of doc.steps) {
    if (ids.has(step.id)) {
      issues.push({
        code: "DUPLICATE_STEP_ID",
        message: `Duplicate step id "${step.id}".`,
        path: `steps[${step.id}]`,
      })
    }
    ids.add(step.id)
    issues.push(
      ...validatePanelNesting(step.panel).map((issue) => ({
        ...issue,
        path: `steps[${step.id}].${issue.path ?? "panel"}`,
      })),
    )
    issues.push(
      ...collectNestingDepthWarnings(step.panel).map((issue) => ({
        ...issue,
        path: `steps[${step.id}].${issue.path ?? "panel"}`,
      })),
    )
    issues.push(...validatePanelScopes(doc, step.panel, step.id))
  }

  if (doc.activeStepId && !ids.has(doc.activeStepId)) {
    issues.push({
      code: "ACTIVE_STEP_MISSING",
      message: `activeStepId "${doc.activeStepId}" does not match any step.`,
    })
  }

  return issues
}

function validatePanelScopes(
  doc: DesignerDocument,
  panel: PanelNode,
  stepId: string,
): DesignerIssue[] {
  const known = new Set(collectLeafScopes(buildPropertyTree(doc.jsonSchema)))
  // Also accept any pointer that exists as a property path even if tree is empty
  // (empty schema → all scopes dangling).
  const issues: DesignerIssue[] = []
  const schemaEmpty =
    !doc.jsonSchema ||
    Object.keys(doc.jsonSchema).length === 0 ||
    known.size === 0

  const checkControl = (scope: string, path: string) => {
    if (schemaEmpty) {
      issues.push({
        code: "SCOPE_DANGLING",
        message: `Scope "${scope}" has no matching json-schema property.`,
        path,
      })
      return
    }
    if (!known.has(scope) && !scopeExistsInSchema(doc.jsonSchema, scope)) {
      issues.push({
        code: "SCOPE_DANGLING",
        message: `Scope "${scope}" has no matching json-schema property.`,
        path,
      })
    }
  }

  const walk = (elements: LayoutElement[] | undefined, prefix: string) => {
    if (!Array.isArray(elements)) return
    elements.forEach((el, i) => {
      if (!el) return
      const path = `${prefix}[${i}]`
      if (isControlNode(el)) {
        checkControl(el.scope, path)
        return
      }
      if (isContainerNode(el)) {
        walk(el.elements, `${path}.elements`)
      }
    })
  }

  walk(panel.elements, `steps[${stepId}].elements`)

  return issues
}

/** Best-effort JSON Pointer walk for `#/properties/...` scopes. */
function scopeExistsInSchema(
  schema: Record<string, unknown>,
  scope: string,
): boolean {
  if (!scope.startsWith("#/")) return false
  const parts = scope
    .slice(2)
    .split("/")
    .map((p) => p.replaceAll("~1", "/").replaceAll("~0", "~"))
  let current: unknown = schema
  for (const part of parts) {
    if (!current || typeof current !== "object") return false
    current = (current as Record<string, unknown>)[part]
  }
  return current !== undefined
}
