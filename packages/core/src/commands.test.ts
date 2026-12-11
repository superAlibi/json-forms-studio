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

  it("places containers on the root and inside another container", () => {
    let doc = createEmptyDocument()
    doc = addContainer(doc, "Group", "Group A").doc
    const panel = doc.steps[0]!.panel
    const intoContainer = canDrop(
      panel,
      { kind: "palette-container", containerType: "VerticalLayout" },
      { location: "container", containerIndex: 0 },
    )
    assert.equal(intoContainer.ok, true)

    const result = applyDrop(
      doc,
      { kind: "palette-container", containerType: "HorizontalLayout" },
      { location: "container", containerIndex: 0 },
    )
    assert.equal(
      result.issues.filter((i) => i.code === "NESTING_SELF_DESCENDANT").length,
      0,
    )
    const group = result.doc.steps[0]!.panel.elements[0]
    assert.ok(group && group.type === "Group")
    assert.equal(group.elements[0]?.type, "HorizontalLayout")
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

  it("drops an object property as a Group with child Controls on root", () => {
    let doc = createEmptyDocument(sampleSchema)
    doc = setJsonSchema(doc, sampleSchema).doc
    doc = applyDrop(
      doc,
      {
        kind: "palette-property",
        scope: "#/properties/address",
        label: "Address",
        propertyKind: "object",
      },
      { location: "root" },
    ).doc
    const panel = doc.steps[0]!.panel
    assert.equal(panel.elements.length, 1)
    const group = panel.elements[0]
    assert.ok(group && group.type === "Group")
    assert.equal(group.label, "Address")
    assert.deepEqual(
      group.elements.map((el) => el.scope),
      [
        "#/properties/address/properties/city",
      ],
    )
  })

  it("keeps an object as a nested Group when dropped into a container", () => {
    let doc = createEmptyDocument(sampleSchema)
    doc = setJsonSchema(doc, sampleSchema).doc
    doc = addContainer(doc, "VerticalLayout").doc
    doc = applyDrop(
      doc,
      {
        kind: "palette-property",
        scope: "#/properties/address",
        propertyKind: "object",
      },
      { location: "container", containerIndex: 0 },
    ).doc
    const layout = doc.steps[0]!.panel.elements[0]
    assert.ok(layout && layout.type === "VerticalLayout")
    assert.equal(layout.elements.length, 1)
    const group = layout.elements[0]
    assert.ok(group && group.type === "Group")
    assert.equal(
      group.elements[0]?.type === "Control" ? group.elements[0].scope : null,
      "#/properties/address/properties/city",
    )
  })

  it("drops an array property as a JSON Forms array Control", () => {
    const withArray = {
      ...sampleSchema,
      properties: {
        ...sampleSchema.properties,
        comments: {
          type: "array",
          title: "Comments",
          items: {
            type: "object",
            properties: {
              message: { type: "string", title: "Message" },
            },
          },
        },
      },
    }
    let doc = createEmptyDocument(withArray)
    doc = setJsonSchema(doc, withArray).doc
    doc = applyDrop(
      doc,
      {
        kind: "palette-property",
        scope: "#/properties/comments",
        label: "Comments",
        propertyKind: "array",
      },
      { location: "root" },
    ).doc
    const control = doc.steps[0]!.panel.elements[0]
    assert.ok(control && control.type === "Control")
    assert.equal(control.scope, "#/properties/comments")
    const detail = control.options?.detail as {
      type: string
      elements: Array<{ scope: string }>
    }
    assert.equal(detail.type, "VerticalLayout")
    assert.equal(detail.elements[0]?.scope, "#/properties/message")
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

  it("reorders sibling controls on the panel root by index", () => {
    let doc = createEmptyDocument(sampleSchema)
    doc = addControl(doc, "#/properties/name").doc
    doc = addControl(doc, "#/properties/age").doc
    doc = addControl(doc, "#/properties/address/properties/city").doc

    // Drag root/0 (name) to insert before former index 2 → ends at index 1.
    doc = moveNode(doc, "root/0", { location: "root", index: 2 }).doc
    const panel = doc.steps[0]!.panel
    assert.deepEqual(
      panel.elements.map((el) =>
        el.type === "Control" ? el.scope : el.type,
      ),
      [
        "#/properties/age",
        "#/properties/name",
        "#/properties/address/properties/city",
      ],
    )

    // Drag last item to the front.
    doc = moveNode(doc, "root/2", { location: "root", index: 0 }).doc
    assert.deepEqual(
      doc.steps[0]!.panel.elements.map((el) =>
        el.type === "Control" ? el.scope : el.type,
      ),
      [
        "#/properties/address/properties/city",
        "#/properties/age",
        "#/properties/name",
      ],
    )

    // No-op: drop on own index or immediate next slot.
    const before = doc.steps[0]!.panel.elements
    const same = moveNode(doc, "root/1", { location: "root", index: 1 })
    assert.equal(same.doc.steps[0]!.panel.elements, before)
    const next = moveNode(doc, "root/1", { location: "root", index: 2 })
    assert.equal(next.doc.steps[0]!.panel.elements, before)
  })

  it("reorders sibling controls inside a container by index", () => {
    let doc = createEmptyDocument(sampleSchema)
    doc = addContainer(doc, "Group", "Fields").doc
    doc = addControl(doc, "#/properties/name", { containerIndex: 0 }).doc
    doc = addControl(doc, "#/properties/age", { containerIndex: 0 }).doc
    doc = addControl(doc, "#/properties/address/properties/city", {
      containerIndex: 0,
    }).doc

    doc = moveNode(doc, "root/0/elements/0", {
      location: "container",
      containerIndex: 0,
      index: 2,
    }).doc
    const group = doc.steps[0]!.panel.elements[0]
    assert.ok(group && group.type === "Group")
    assert.deepEqual(
      group.elements.map((el) => el.scope),
      [
        "#/properties/age",
        "#/properties/name",
        "#/properties/address/properties/city",
      ],
    )

    doc = moveNode(doc, "root/0/elements/2", {
      location: "container",
      containerIndex: 0,
      index: 0,
    }).doc
    const regrouped = doc.steps[0]!.panel.elements[0]
    assert.ok(regrouped && regrouped.type === "Group")
    assert.deepEqual(
      regrouped.elements.map((el) => el.scope),
      [
        "#/properties/address/properties/city",
        "#/properties/age",
        "#/properties/name",
      ],
    )
  })

  it("reorders root containers relative to sibling controls", () => {
    let doc = createEmptyDocument(sampleSchema)
    doc = addControl(doc, "#/properties/name").doc
    doc = addContainer(doc, "VerticalLayout").doc
    doc = addControl(doc, "#/properties/age").doc

    doc = moveNode(doc, "root/1", { location: "root", index: 0 }).doc
    const panel = doc.steps[0]!.panel
    assert.equal(panel.elements[0]?.type, "VerticalLayout")
    assert.equal(
      panel.elements[1]?.type === "Control"
        ? panel.elements[1].scope
        : null,
      "#/properties/name",
    )
    assert.equal(
      panel.elements[2]?.type === "Control"
        ? panel.elements[2].scope
        : null,
      "#/properties/age",
    )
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
