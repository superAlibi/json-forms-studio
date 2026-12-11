import { describe, it } from "node:test"
import assert from "node:assert/strict"
import {
  buildArrayControl,
  buildObjectGroup,
  classifyPropertySchema,
  mapPalettePropertyDrop,
  resolveSchemaAtPointer,
} from "./property-mapping.ts"

const schema = {
  type: "object",
  properties: {
    name: { type: "string", title: "Name" },
    address: {
      type: "object",
      title: "Address",
      properties: {
        street: { type: "string", title: "Street" },
        city: { type: "string", title: "City" },
        geo: {
          type: "object",
          title: "Geo",
          properties: {
            lat: { type: "number", title: "Lat" },
          },
        },
      },
    },
    tags: {
      type: "array",
      title: "Tags",
      items: { type: "string" },
    },
    comments: {
      type: "array",
      title: "Comments",
      items: {
        type: "object",
        properties: {
          message: { type: "string", title: "Message" },
          date: { type: "string", title: "Date" },
        },
      },
    },
  },
}

describe("property mapping (object / array drag-in)", () => {
  it("resolves schema pointers and classifies kinds", () => {
    const address = resolveSchemaAtPointer(schema, "#/properties/address")
    assert.equal(classifyPropertySchema(address), "object")
    assert.equal(
      classifyPropertySchema(
        resolveSchemaAtPointer(schema, "#/properties/comments"),
      ),
      "array",
    )
    assert.equal(
      classifyPropertySchema(
        resolveSchemaAtPointer(schema, "#/properties/name"),
      ),
      "leaf",
    )
  })

  it("maps object → Group with nested Groups for nested objects", () => {
    const group = buildObjectGroup(
      resolveSchemaAtPointer(schema, "#/properties/address")!,
      "#/properties/address",
    )
    assert.equal(group.type, "Group")
    assert.equal(group.label, "Address")
    assert.equal(group.elements[0]?.type, "Control")
    assert.equal(group.elements[1]?.type, "Control")
    const nested = group.elements[2]
    assert.ok(nested && nested.type === "Group")
    assert.equal(nested.label, "Geo")
    assert.deepEqual(
      nested.elements.map((el) => (el.type === "Control" ? el.scope : el.type)),
      ["#/properties/address/properties/geo/properties/lat"],
    )
  })

  it("maps array of objects → Control with relative detail layout", () => {
    const control = buildArrayControl(
      resolveSchemaAtPointer(schema, "#/properties/comments")!,
      "#/properties/comments",
      "Comments",
    )
    assert.equal(control.type, "Control")
    assert.equal(control.scope, "#/properties/comments")
    assert.equal(control.label, "Comments")
    const detail = control.options?.detail as {
      type: string
      elements: Array<{ scope: string }>
    }
    assert.equal(detail.type, "VerticalLayout")
    assert.deepEqual(
      detail.elements.map((el) => el.scope),
      ["#/properties/message", "#/properties/date"],
    )
  })

  it("maps primitive array → Control without detail", () => {
    const control = buildArrayControl(
      resolveSchemaAtPointer(schema, "#/properties/tags")!,
      "#/properties/tags",
    )
    assert.equal(control.scope, "#/properties/tags")
    assert.equal(control.options?.detail, undefined)
  })

  it("keeps nested Groups when asGroup is false", () => {
    const mapped = mapPalettePropertyDrop(schema, "#/properties/address", {
      asGroup: false,
    })
    assert.equal(mapped.kind, "object")
    assert.equal(mapped.nodes.length, 3)
    assert.equal(mapped.nodes[2]?.type, "Group")
  })

  it("maps leaf to a single Control", () => {
    const mapped = mapPalettePropertyDrop(schema, "#/properties/name", {
      label: "Name",
    })
    assert.equal(mapped.kind, "leaf")
    assert.equal(mapped.nodes.length, 1)
    assert.equal(mapped.nodes[0]?.type, "Control")
    if (mapped.nodes[0]?.type === "Control") {
      assert.equal(mapped.nodes[0].scope, "#/properties/name")
    }
  })
})
