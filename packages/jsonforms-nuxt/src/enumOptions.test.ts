import assert from "node:assert/strict"
import { describe, it } from "node:test"
import type { JsonSchema } from "@jsonforms/core"
import { listSchemaEnumOptions } from "./enumOptions"

describe("listSchemaEnumOptions", () => {
  it("prefers oneOf const + title over bare enum", () => {
    const schema = {
      oneOf: [
        { const: "card", title: "Card" },
        { const: "list", title: "List" },
      ],
      enum: ["card", "list"],
    } as JsonSchema

    assert.deepEqual(listSchemaEnumOptions(schema), [
      { label: "Card", value: "card" },
      { label: "List", value: "list" },
    ])
  })

  it("falls back to enum and optional enumTitles", () => {
    const schema = { type: "string", enum: ["a", "b"] } as JsonSchema
    assert.deepEqual(listSchemaEnumOptions(schema), [
      { label: "a", value: "a" },
      { label: "b", value: "b" },
    ])
    assert.deepEqual(
      listSchemaEnumOptions(schema, { enumTitles: ["Alpha", "Beta"] }),
      [
        { label: "Alpha", value: "a" },
        { label: "Beta", value: "b" },
      ],
    )
  })

  it("applies translateLabel after schema title", () => {
    const schema = {
      oneOf: [{ const: "card", title: "Card" }],
    } as JsonSchema
    assert.deepEqual(
      listSchemaEnumOptions(schema, {
        translateLabel: (value, title) =>
          value === "card" ? "卡片" : title,
      }),
      [{ label: "卡片", value: "card" }],
    )
  })
})
