import type {
  DesignerDocument,
  DesignerIssue,
  PanelNode,
  Step,
} from "./types.js"
import { validateDocument } from "./validate.js"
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

  if (!isDesignerDocumentShape(parsed)) {
    return {
      issues: [
        {
          code: "INVALID_DOCUMENT",
          message: "JSON is not a v1 DesignerDocument.",
        },
      ],
    }
  }

  const nestingIssues: DesignerIssue[] = []
  for (const step of parsed.steps) {
    if (!isStepShape(step)) {
      return {
        issues: [
          {
            code: "INVALID_DOCUMENT",
            message: "Document contains an invalid step.",
          },
        ],
      }
    }
    nestingIssues.push(
      ...validatePanelNesting(step.panel).map((issue) => ({
        ...issue,
        path: `steps[${step.id}].${issue.path ?? "panel"}`,
      })),
    )
  }

  // Reject malformed layout shape on load (do not auto-repair).
  // Nested layouts, including deep ones, are valid documents.
  if (nestingIssues.some((i) => i.code === "INVALID_NODE_SHAPE")) {
    return { issues: nestingIssues }
  }

  const issues = validateDocument(parsed)
  const blocking = issues.filter((i) =>
    ["UNSUPPORTED_VERSION", "NO_STEPS", "DUPLICATE_STEP_ID"].includes(i.code),
  )
  if (blocking.length > 0) {
    return { issues }
  }

  return { doc: parsed, issues }
}

function isDesignerDocumentShape(value: unknown): value is DesignerDocument {
  if (!value || typeof value !== "object") return false
  const doc = value as Partial<DesignerDocument>
  return (
    doc.version === 1 &&
    typeof doc.jsonSchema === "object" &&
    doc.jsonSchema !== null &&
    Array.isArray(doc.steps)
  )
}

function isStepShape(value: unknown): value is Step {
  if (!value || typeof value !== "object") return false
  const step = value as Partial<Step>
  if (
    typeof step.id !== "string" ||
    typeof step.label !== "string" ||
    !step.panel ||
    typeof step.panel !== "object" ||
    (step.panel.type !== "VerticalLayout" &&
      step.panel.type !== "HorizontalLayout") ||
    !Array.isArray(step.panel.elements)
  ) {
    return false
  }
  if (step.title !== undefined && typeof step.title !== "string") return false
  if (step.description !== undefined && typeof step.description !== "string") {
    return false
  }
  if (step.icon !== undefined && typeof step.icon !== "string") return false
  return true
}

export type JsonFormsBundle = {
  schema: DesignerDocument["jsonSchema"]
  /** Per-step ui-schema (panel root) plus step chrome metadata. */
  uischemas: Array<{
    stepId: string
    label: string
    title?: string
    description?: string
    icon?: string
    uischema: PanelNode
  }>
  /**
   * Optional multi-step Categorization mapping (ADR-0002 / 0005).
   * Present when `asCategorization` is true or when multiple steps exist and option is defaulted on.
   */
  categorization?: {
    type: "Categorization"
    elements: Array<{
      type: "Category"
      label: string
      elements: PanelNode[]
    }>
  }
}

/**
 * Export a JSON Forms-consumable bundle.
 * Categorization is optional and does not block the per-step uischemas path.
 */
export function exportJsonFormsBundle(
  doc: DesignerDocument,
  options?: { asCategorization?: boolean },
): JsonFormsBundle {
  const uischemas = doc.steps.map((step) => {
    const entry: JsonFormsBundle["uischemas"][number] = {
      stepId: step.id,
      label: step.label,
      uischema: step.panel,
    }
    if (step.title) entry.title = step.title
    if (step.description) entry.description = step.description
    if (step.icon) entry.icon = step.icon
    return entry
  })

  const bundle: JsonFormsBundle = {
    schema: doc.jsonSchema,
    uischemas,
  }

  if (options?.asCategorization) {
    bundle.categorization = {
      type: "Categorization",
      elements: doc.steps.map((step) => ({
        type: "Category" as const,
        label: step.title?.trim() || step.label,
        elements: [step.panel],
      })),
    }
  }

  return bundle
}
