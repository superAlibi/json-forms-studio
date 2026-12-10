import { createId } from "./ids.js"
import { getActiveStep } from "./document.js"
import { isContainerNode, validatePanelNesting } from "./nesting.js"
import type {
  ContainerNode,
  ControlNode,
  DesignerDocument,
  DesignerIssue,
} from "./types.js"

export type CommandResult = {
  doc: DesignerDocument
  issues: DesignerIssue[]
}

function cloneDoc(doc: DesignerDocument): DesignerDocument {
  return structuredClone(doc)
}

export function setActiveStep(
  doc: DesignerDocument,
  stepId: string,
): CommandResult {
  const next = cloneDoc(doc)
  if (!next.steps.some((s) => s.id === stepId)) {
    return {
      doc,
      issues: [
        {
          code: "STEP_NOT_FOUND",
          message: `Step "${stepId}" does not exist.`,
        },
      ],
    }
  }
  next.activeStepId = stepId
  return { doc: next, issues: [] }
}

export function addStep(
  doc: DesignerDocument,
  label?: string,
): CommandResult {
  const next = cloneDoc(doc)
  const step = {
    id: createId("step"),
    label: label ?? `Step ${next.steps.length + 1}`,
    panel: {
      type: "VerticalLayout" as const,
      elements: [],
    },
  }
  next.steps.push(step)
  next.activeStepId = step.id
  return { doc: next, issues: [] }
}

export function removeStep(
  doc: DesignerDocument,
  stepId: string,
): CommandResult {
  const next = cloneDoc(doc)
  if (next.steps.length <= 1) {
    return {
      doc,
      issues: [
        {
          code: "LAST_STEP",
          message: "Cannot remove the last step.",
        },
      ],
    }
  }
  const index = next.steps.findIndex((s) => s.id === stepId)
  if (index < 0) {
    return {
      doc,
      issues: [
        {
          code: "STEP_NOT_FOUND",
          message: `Step "${stepId}" does not exist.`,
        },
      ],
    }
  }
  next.steps.splice(index, 1)
  if (next.activeStepId === stepId) {
    next.activeStepId = next.steps[Math.max(0, index - 1)]?.id
  }
  return { doc: next, issues: [] }
}

/**
 * Scaffold stub: append a Control to the active panel root (or a root-level container).
 * Full DnD placement / index targeting lands in a later PR.
 */
export function addControl(
  doc: DesignerDocument,
  scope: string,
  options?: { containerIndex?: number; label?: string | boolean },
): CommandResult {
  const next = cloneDoc(doc)
  const step = getActiveStep(next)
  if (!step) {
    return {
      doc,
      issues: [{ code: "NO_ACTIVE_STEP", message: "No active step." }],
    }
  }

  const control: ControlNode = {
    type: "Control",
    scope,
    label: options?.label,
  }

  if (options?.containerIndex !== undefined) {
    const target = step.panel.elements[options.containerIndex]
    if (!target || !isContainerNode(target)) {
      return {
        doc,
        issues: [
          {
            code: "CONTAINER_NOT_FOUND",
            message: `No container at index ${options.containerIndex}.`,
          },
        ],
      }
    }
    target.elements.push(control)
  } else {
    step.panel.elements.push(control)
  }

  return { doc: next, issues: validatePanelNesting(step.panel) }
}

/**
 * Scaffold stub: append a grouping container to the active panel root only.
 */
export function addContainer(
  doc: DesignerDocument,
  type: ContainerNode["type"] = "Group",
  label?: string,
): CommandResult {
  const next = cloneDoc(doc)
  const step = getActiveStep(next)
  if (!step) {
    return {
      doc,
      issues: [{ code: "NO_ACTIVE_STEP", message: "No active step." }],
    }
  }

  const container: ContainerNode = {
    type,
    label,
    elements: [],
  }
  step.panel.elements.push(container)
  return { doc: next, issues: validatePanelNesting(step.panel) }
}

/** Scaffold stub — no-op move until DnD lands. */
export function moveNode(
  doc: DesignerDocument,
  _fromPath: string,
  _toPath: string,
): CommandResult {
  return {
    doc,
    issues: [
      {
        code: "NOT_IMPLEMENTED",
        message: "moveNode is stubbed in the scaffold; full DnD comes later.",
      },
    ],
  }
}

/** Remove a direct child of the active panel root by index. */
export function removeNode(
  doc: DesignerDocument,
  elementIndex: number,
): CommandResult {
  const next = cloneDoc(doc)
  const step = getActiveStep(next)
  if (!step) {
    return {
      doc,
      issues: [{ code: "NO_ACTIVE_STEP", message: "No active step." }],
    }
  }
  if (elementIndex < 0 || elementIndex >= step.panel.elements.length) {
    return {
      doc,
      issues: [
        {
          code: "INDEX_OUT_OF_RANGE",
          message: `No element at index ${elementIndex}.`,
        },
      ],
    }
  }
  step.panel.elements.splice(elementIndex, 1)
  return { doc: next, issues: [] }
}

export function setPanelOrientation(
  doc: DesignerDocument,
  orientation: "VerticalLayout" | "HorizontalLayout",
): CommandResult {
  const next = cloneDoc(doc)
  const step = getActiveStep(next)
  if (!step) {
    return {
      doc,
      issues: [{ code: "NO_ACTIVE_STEP", message: "No active step." }],
    }
  }
  step.panel.type = orientation
  return { doc: next, issues: [] }
}
