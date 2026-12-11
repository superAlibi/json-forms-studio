import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { createEmptyDocument } from "./document.ts"
import { addControl, updateStep } from "./commands.ts"
import {
  exportJsonFormsBundle,
  parseDocument,
  serializeDocument,
} from "./serialize.ts"

describe("serialize / parse / export", () => {
  it("round-trips a DesignerDocument", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { name: { type: "string" } },
    })
    doc = addControl(doc, "#/properties/name").doc
    const raw = serializeDocument(doc)
    const parsed = parseDocument(raw)
    assert.equal(
      parsed.issues.filter((i) => i.code === "NESTING_TOO_DEEP").length,
      0,
    )
    assert.ok(parsed.doc)
    assert.deepEqual(parsed.doc, doc)
  })

  it("imports nested layout documents", () => {
    const raw = JSON.stringify({
      version: 1,
      jsonSchema: {},
      steps: [
        {
          id: "s1",
          label: "One",
          panel: {
            type: "VerticalLayout",
            elements: [
              {
                type: "Group",
                elements: [{ type: "HorizontalLayout", elements: [] }],
              },
            ],
          },
        },
      ],
    })
    const parsed = parseDocument(raw)
    assert.ok(parsed.doc)
    const group = parsed.doc.steps[0]?.panel.elements[0]
    assert.ok(group && group.type === "Group")
    assert.equal(group.elements[0]?.type, "HorizontalLayout")
  })

  it("imports previously flattened object documents", () => {
    const raw = JSON.stringify({
      version: 1,
      jsonSchema: {
        type: "object",
        properties: {
          address: {
            type: "object",
            properties: {
              street: { type: "string" },
              geo: {
                type: "object",
                properties: { lat: { type: "number" } },
              },
            },
          },
        },
      },
      steps: [
        {
          id: "s1",
          label: "One",
          panel: {
            type: "VerticalLayout",
            elements: [
              {
                type: "Group",
                label: "Address",
                elements: [
                  {
                    type: "Control",
                    scope: "#/properties/address/properties/street",
                  },
                  {
                    type: "Control",
                    scope: "#/properties/address/properties/geo/properties/lat",
                  },
                ],
              },
            ],
          },
        },
      ],
    })
    const parsed = parseDocument(raw)
    assert.ok(parsed.doc)
    const group = parsed.doc.steps[0]?.panel.elements[0]
    assert.ok(group && group.type === "Group")
    assert.equal(group.elements.length, 2)
    assert.equal(group.elements[0]?.type, "Control")
    assert.equal(group.elements[1]?.type, "Control")
  })

  it("exports optional Categorization", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { name: { type: "string" } },
    })
    doc = addControl(doc, "#/properties/name").doc
    const bundle = exportJsonFormsBundle(doc, { asCategorization: true })
    assert.equal(bundle.uischemas.length, 1)
    assert.equal(bundle.categorization?.type, "Categorization")
    assert.equal(bundle.categorization?.elements[0]?.type, "Category")
    assert.equal(bundle.schema, doc.jsonSchema)
  })

  it("round-trips and exports step icon/title/description", () => {
    let doc = createEmptyDocument()
    doc = updateStep(doc, doc.steps[0]!.id, {
      title: "Contact",
      description: "How to reach you",
      icon: "i-lucide-mail",
    }).doc
    const parsed = parseDocument(serializeDocument(doc))
    assert.ok(parsed.doc)
    assert.equal(parsed.doc.steps[0]?.title, "Contact")
    assert.equal(parsed.doc.steps[0]?.description, "How to reach you")
    assert.equal(parsed.doc.steps[0]?.icon, "i-lucide-mail")

    const bundle = exportJsonFormsBundle(doc, { asCategorization: true })
    assert.equal(bundle.uischemas[0]?.title, "Contact")
    assert.equal(bundle.uischemas[0]?.description, "How to reach you")
    assert.equal(bundle.uischemas[0]?.icon, "i-lucide-mail")
    assert.equal(bundle.categorization?.elements[0]?.label, "Contact")
  })
})
