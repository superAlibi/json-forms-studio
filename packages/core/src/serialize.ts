import type { DesignerDocument, DesignerIssue } from "./types.js"
import { validatePanelNesting } from "./nesting.js"

export function serializeDocument(doc: DesignerDocument): string {
  return JSON.stringify(doc, null, 2)
}

export function parseDocument(raw: string): {
  doc?: DesignerDocument
  issues: DesignerIssue[]
} {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw) as unknown
  } catch {
    return {
      issues: [{ code: "INVALID_JSON", message: "Document is not valid JSON." }],
    }
  }

  if (!isDesignerDocument(parsed)) {
    return {
      issues: [
        {
          code: "INVALID_DOCUMENT",
          message: "JSON is not a v1 DesignerDocument.",
        },
      ],
    }
  }

  const issues: DesignerIssue[] = []
  for (const step of parsed.steps) {
    issues.push(
      ...validatePanelNesting(step.panel).map((issue) => ({
        ...issue,
        path: `steps[${step.id}].${issue.path ?? "panel"}`,
      })),
    )
  }

  if (issues.some((i) => i.code === "NESTING_TOO_DEEP")) {
    return { issues }
  }

  return { doc: parsed, issues }
}

function isDesignerDocument(value: unknown): value is DesignerDocument {
  if (!value || typeof value !== "object") return false
  const doc = value as Partial<DesignerDocument>
  return (
    doc.version === 1 &&
    typeof doc.jsonSchema === "object" &&
    doc.jsonSchema !== null &&
    Array.isArray(doc.steps)
  )
}

/**
 * Optional JSON Forms bundle export (scaffold stub).
 * Full Categorization mapping is deferred (ADR-0002 / ADR-0005 open points).
 */
export function exportJsonFormsBundle(doc: DesignerDocument): {
  schema: DesignerDocument["jsonSchema"]
  uischemas: Array<{ stepId: string; label: string; uischema: unknown }>
} {
  return {
    schema: doc.jsonSchema,
    uischemas: doc.steps.map((step) => ({
      stepId: step.id,
      label: step.label,
      uischema: step.panel,
    })),
  }
}
