import { describe, it } from "node:test"
import assert from "node:assert/strict"
import {
  buildPropertyTree,
  collectBindableScopes,
  collectLeafScopes,
} from "./schema.ts"

describe("buildPropertyTree", () => {
  it("exposes object properties with nested non-leaf objects", () => {
    const tree = buildPropertyTree({
      type: "object",
      properties: {
        name: { type: "string", title: "Name" },
        address: {
          type: "object",
          properties: {
            city: { type: "string" },
          },
        },
      },
    })
    assert.equal(tree.length, 2)
    assert.equal(tree[0]?.leaf, true)
    assert.equal(tree[0]?.draggable, true)
    assert.equal(tree[0]?.scope, "#/properties/name")
    assert.equal(tree[1]?.leaf, false)
    assert.equal(tree[1]?.draggable, true)
    assert.equal(tree[1]?.children?.[0]?.scope, "#/properties/address/properties/city")
    assert.deepEqual(collectLeafScopes(tree).sort(), [
      "#/properties/address/properties/city",
      "#/properties/name",
    ])
  })

  it("marks arrays draggable and item fields browse-only", () => {
    const tree = buildPropertyTree({
      type: "object",
      properties: {
        tags: { type: "array", items: { type: "string" } },
        comments: {
          type: "array",
          items: {
            type: "object",
            properties: {
              message: { type: "string" },
            },
          },
        },
      },
    })
    const tags = tree.find((n) => n.key === "tags")
    const comments = tree.find((n) => n.key === "comments")
    assert.equal(tags?.schemaType, "array")
    assert.equal(tags?.draggable, true)
    assert.equal(comments?.draggable, true)
    assert.equal(comments?.children?.[0]?.draggable, false)
    assert.deepEqual(collectBindableScopes(tree).sort(), [
      "#/properties/comments",
      "#/properties/tags",
    ])
  })
})
