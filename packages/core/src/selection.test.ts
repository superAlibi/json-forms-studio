import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { createEmptyDocument } from "./document.ts"
import { addContainer, addControl, updateControl, updateContainer } from "./commands.ts"
import { resolveSelection, coerceSelection } from "./selection.ts"

describe("selection + inspector patches", () => {
  it("resolves panel / control / container selection", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { name: { type: "string" } },
    })
    doc = addContainer(doc, "Group", "Addr").doc
    doc = addControl(doc, "#/properties/name", { containerIndex: 0 }).doc

    assert.equal(resolveSelection(doc, "panel")?.kind, "panel")
    assert.equal(resolveSelection(doc, "root/0")?.kind, "container")
    assert.equal(resolveSelection(doc, "root/0/elements/0")?.kind, "control")
  })

  it("updates control label and options", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { name: { type: "string" } },
    })
    doc = addControl(doc, "#/properties/name").doc
    doc = updateControl(doc, "root/0", {
      label: "Full name",
      description: "Legal name",
      options: { readonly: true },
    }).doc
    const sel = resolveSelection(doc, "root/0")
    assert.ok(sel?.kind === "control")
    assert.equal(sel.node.label, "Full name")
    assert.equal(sel.node.description, "Legal name")
    assert.equal(sel.node.options?.readonly, true)
  })

  it("updates container type/label and coerces stale selection", () => {
    let doc = createEmptyDocument()
    doc = addContainer(doc, "Group", "G").doc
    doc = updateContainer(doc, "root/0", {
      type: "HorizontalLayout",
      label: "Row",
    }).doc
    const sel = resolveSelection(doc, "root/0")
    assert.ok(sel?.kind === "container")
    assert.equal(sel.node.type, "HorizontalLayout")
    assert.equal(sel.node.label, "Row")
    assert.equal(coerceSelection(doc, "root/9"), null)
  })

  it("cycles container layout types used by the inspector", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: {
        a: { type: "string" },
        b: { type: "string" },
      },
    })
    doc = addContainer(doc, "Group", "Block").doc
    doc = addControl(doc, "#/properties/a", { containerIndex: 0 }).doc
    doc = addControl(doc, "#/properties/b", { containerIndex: 0 }).doc

    for (const type of ["HorizontalLayout", "VerticalLayout", "Group"] as const) {
      doc = updateContainer(doc, "root/0", { type }).doc
      const node = doc.steps[0]!.panel.elements[0]
      assert.ok(node && node.type !== "Control")
      assert.equal(node.type, type)
      assert.equal(node.elements.length, 2)
    }
  })
})
