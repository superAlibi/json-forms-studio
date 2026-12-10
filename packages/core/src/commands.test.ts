import { describe, it, beforeEach } from "node:test"
import assert from "node:assert/strict"
import { createEmptyDocument, stepDisplayTitle } from "./document.ts"
import {
  addContainer,
  addControl,
  addStep,
  applyDrop,
  moveNode,
  removeNode,
  removeStep,
  setJsonSchema,
  setPanelOrientation,
  updateStep,
} from "./commands.ts"
import { __resetIdCounter } from "./ids.ts"
import { canDrop } from "./placement.ts"
import { countScopeUsage } from "./scopes.ts"

const sampleSchema = {
  type: "object",
  properties: {
    name: { type: "string", title: "Name" },
    age: { type: "number" },
    address: {
      type: "object",
      properties: {
        city: { type: "string" },
      },
    },
  },
}

describe("commands + placement", () => {
  beforeEach(() => {
    __resetIdCounter()
  })

  it("starts with one vertical step", () => {
    const doc = createEmptyDocument(sampleSchema)
    assert.equal(doc.version, 1)
    assert.equal(doc.steps.length, 1)
    assert.equal(doc.steps[0]?.panel.type, "VerticalLayout")
  })

  it("adds independent steps and switches orientation per step", () => {
    let doc = createEmptyDocument()
    doc = addStep(doc, "Billing").doc
    assert.equal(doc.steps.length, 2)
    assert.equal(doc.steps[1]?.title, "Billing")
    doc = setPanelOrientation(doc, "HorizontalLayout").doc
    const active = doc.steps.find((s) => s.id === doc.activeStepId)
    assert.equal(active?.panel.type, "HorizontalLayout")
    assert.equal(doc.steps[0]?.panel.type, "VerticalLayout")
  })

  it("updates step icon, title, and description", () => {
    let doc = createEmptyDocument()
    const id = doc.steps[0]!.id
    doc = updateStep(doc, id, {
      title: "Profile",
      description: "About you",
      icon: "i-lucide-user",
    }).doc
    const step = doc.steps[0]!
    assert.equal(step.title, "Profile")
    assert.equal(step.label, "Profile")
    assert.equal(step.description, "About you")
    assert.equal(step.icon, "i-lucide-user")
    assert.equal(stepDisplayTitle(step), "Profile")

    doc = updateStep(doc, id, {
      title: "Profile",
      description: null,
      icon: null,
    }).doc
    assert.equal(doc.steps[0]?.description, undefined)
    assert.equal(doc.steps[0]?.icon, undefined)

    const empty = updateStep(doc, id, { title: "   " })
    assert.equal(empty.issues[0]?.code, "EMPTY_STEP_TITLE")
  })

  it("rejects removing the last step", () => {
    const doc = createEmptyDocument()
    const result = removeStep(doc, doc.steps[0]!.id, { force: true })
    assert.equal(result.issues[0]?.code, "LAST_STEP")
  })

  it("requires force to remove a non-empty step", () => {
    let doc = createEmptyDocument(sampleSchema)
    doc = addControl(doc, "#/properties/name").doc
    const id = doc.steps[0]!.id
    doc = addStep(doc).doc
    const blocked = removeStep(doc, id)
    assert.equal(blocked.issues[0]?.code, "STEP_NOT_EMPTY")
    const removed = removeStep(doc, id, { force: true })
    assert.equal(removed.issues.length, 0)
    assert.equal(removed.doc.steps.length, 1)
  })

  it("places containers only on the root", () => {
    let doc = createEmptyDocument()
    doc = addContainer(doc, "Group", "Group A").doc
    const panel = doc.steps[0]!.panel
    const intoContainer = canDrop(
      panel,
      { kind: "palette-container", containerType: "VerticalLayout" },
      { location: "container", containerIndex: 0 },
    )
    assert.equal(intoContainer.ok, false)
    assert.equal(intoContainer.issue?.code, "NESTING_TOO_DEEP")

    const result = applyDrop(
      doc,
      { kind: "palette-container", containerType: "HorizontalLayout" },
      { location: "container", containerIndex: 0 },
    )
    assert.equal(result.issues[0]?.code, "NESTING_TOO_DEEP")
    assert.equal(result.doc, doc)
  })

  it("places property leaves on root or inside one container", () => {
    let doc = createEmptyDocument(sampleSchema)
    doc = setJsonSchema(doc, sampleSchema).doc
    doc = addContainer(doc, "Group").doc
    doc = addControl(doc, "#/properties/name").doc
    doc = addControl(doc, "#/properties/age", { containerIndex: 0 }).doc
    const panel = doc.steps[0]!.panel
    assert.equal(panel.elements.length, 2)
    assert.equal(panel.elements[1]?.type, "Control")
    const group = panel.elements[0]
    assert.ok(group && group.type === "Group")
    assert.equal(group.elements[0]?.scope, "#/properties/age")
  })

  it("moves a control into a container", () => {
    let doc = createEmptyDocument(sampleSchema)
    doc = addControl(doc, "#/properties/name").doc
    doc = addContainer(doc, "HorizontalLayout").doc
    doc = moveNode(doc, "root/0", {
      location: "container",
      containerIndex: 1,
    }).doc
    const panel = doc.steps[0]!.panel
    assert.equal(panel.elements.length, 1)
    assert.equal(panel.elements[0]?.type, "HorizontalLayout")
    if (panel.elements[0] && panel.elements[0].type !== "Control") {
      assert.equal(panel.elements[0].elements[0]?.scope, "#/properties/name")
    }
  })

  it("removes controls and frees used scopes for other steps", () => {
    let doc = createEmptyDocument(sampleSchema)
    doc = addControl(doc, "#/properties/name").doc
    assert.equal(countScopeUsage(doc).get("#/properties/name"), 1)

    doc = removeNode(doc, "root/0").doc
    assert.equal(doc.steps[0]!.panel.elements.length, 0)
    assert.equal(countScopeUsage(doc).get("#/properties/name"), undefined)

    doc = addStep(doc, "Step 2").doc
    doc = addControl(doc, "#/properties/name").doc
    assert.equal(countScopeUsage(doc).get("#/properties/name"), 1)
  })

  it("removes a container and its nested controls from used scopes", () => {
    let doc = createEmptyDocument(sampleSchema)
    doc = addContainer(doc, "Group").doc
    doc = addControl(doc, "#/properties/age", { containerIndex: 0 }).doc
    assert.equal(countScopeUsage(doc).get("#/properties/age"), 1)

    doc = removeNode(doc, "root/0").doc
    assert.equal(doc.steps[0]!.panel.elements.length, 0)
    assert.equal(countScopeUsage(doc).get("#/properties/age"), undefined)
  })
})
