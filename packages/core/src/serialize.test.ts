import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { createEmptyDocument } from "./document.ts"
import { addControl } from "./commands.ts"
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

  it("rejects nested containers on import", () => {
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
    assert.equal(parsed.doc, undefined)
    assert.ok(parsed.issues.some((i) => i.code === "NESTING_TOO_DEEP"))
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
})
