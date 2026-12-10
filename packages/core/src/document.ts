import { createId } from "./ids.js"
import type { DesignerDocument, PanelNode, Step } from "./types.js"

export function createEmptyPanel(
  orientation: PanelNode["type"] = "VerticalLayout",
): PanelNode {
  return {
    type: orientation,
    elements: [],
  }
}

export function createStep(label = "Step 1"): Step {
  return {
    id: createId("step"),
    label,
    title: label,
    panel: createEmptyPanel(),
  }
}

/** Display title for tabs / headings (title → label fallback). */
export function stepDisplayTitle(step: Step): string {
  const title = step.title?.trim()
  if (title) return title
  return step.label
}

/** Boot a v1 DesignerDocument with one default step (Spec §4.4). */
export function createEmptyDocument(
  jsonSchema: DesignerDocument["jsonSchema"] = {},
): DesignerDocument {
  const step = createStep("Step 1")
  return {
    version: 1,
    jsonSchema,
    steps: [step],
    activeStepId: step.id,
  }
}

export function getActiveStep(doc: DesignerDocument): Step | undefined {
  if (doc.activeStepId) {
    return doc.steps.find((s) => s.id === doc.activeStepId)
  }
  return doc.steps[0]
}

export function isStepEmpty(step: Step): boolean {
  return step.panel.elements.length === 0
}
