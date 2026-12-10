import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { buildPropertyTree, collectLeafScopes } from "./schema.ts"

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
    assert.equal(tree[0]?.scope, "#/properties/name")
    assert.equal(tree[1]?.leaf, false)
    assert.equal(tree[1]?.children?.[0]?.scope, "#/properties/address/properties/city")
    assert.deepEqual(collectLeafScopes(tree).sort(), [
      "#/properties/address/properties/city",
      "#/properties/name",
    ])
  })
})
