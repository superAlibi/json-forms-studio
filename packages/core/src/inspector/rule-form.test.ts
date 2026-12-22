import assert from "node:assert/strict"
import { describe, it } from "node:test"
import type { ControlNode, JsonSchema } from "../types.js"
import {
  applyRuleFormPatch,
  buildControlRuleFromForm,
  listRuleConditionFields,
  readControlRuleForm,
  schemaEnumValues,
} from "./rule-form.js"

const SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    title: { type: "string", title: "Document title" },
    category: {
      type: "string",
      title: "Category",
      enum: ["contract", "invoice", "other"],
    },
    status: {
      type: "string",
      oneOf: [
        { const: "draft", title: "Draft" },
        { const: "published", title: "Published" },
      ],
    },
    address: {
      type: "object",
      properties: {
        city: { type: "string", title: "City" },
      },
    },
  },
}

describe("rule condition form", () => {
  it("lists leaf JSON Schema fields including nested object properties", () => {
    const fields = listRuleConditionFields(SCHEMA)
    assert.deepEqual(
      fields.map((f) => f.scope),
      [
        "#/properties/title",
        "#/properties/category",
        "#/properties/status",
        "#/properties/address/properties/city",
      ],
    )
    assert.deepEqual(
      fields.find((f) => f.scope === "#/properties/category")?.enumValues,
      ["contract", "invoice", "other"],
    )
    assert.deepEqual(schemaEnumValues(SCHEMA.properties && (SCHEMA.properties as Record<string, JsonSchema>).status), [
      "draft",
      "published",
    ])
  })

  it("writes const without not when the operator is equal", () => {
    const rule = buildControlRuleFromForm(
      {
        scope: "#/properties/category",
        operator: "eq",
        constValue: "invoice",
        effect: "HIDE",
      },
      SCHEMA,
    )
    assert.deepEqual(rule, {
      effect: "HIDE",
      condition: {
        scope: "#/properties/category",
        schema: { const: "invoice" },
      },
    })
  })

  it("wraps const in not when the operator is not", () => {
    const rule = buildControlRuleFromForm(
      {
        scope: "#/properties/category",
        operator: "not",
        constValue: "invoice",
        effect: "DISABLE",
      },
      SCHEMA,
    )
    assert.deepEqual(rule, {
      effect: "DISABLE",
      condition: {
        scope: "#/properties/category",
        schema: { not: { const: "invoice" } },
      },
    })
  })

  it("reads operator and const back from a written rule", () => {
    const control: ControlNode = {
      type: "Control",
      scope: "#/properties/title",
      rule: {
        effect: "SHOW",
        condition: {
          scope: "#/properties/category",
          schema: { not: { const: "other" } },
        },
      },
    }
    assert.deepEqual(readControlRuleForm(control), {
      scope: "#/properties/category",
      operator: "not",
      constValue: "other",
      effect: "SHOW",
    })
  })

  it("reads a const condition without not as equal", () => {
    const control: ControlNode = {
      type: "Control",
      scope: "#/properties/title",
      rule: {
        effect: "HIDE",
        condition: {
          scope: "#/properties/category",
          schema: { const: "invoice" },
        },
      },
    }
    assert.deepEqual(readControlRuleForm(control), {
      scope: "#/properties/category",
      operator: "eq",
      constValue: "invoice",
      effect: "HIDE",
    })
  })

  it("clears the rule when the linked field is emptied", () => {
    const control: ControlNode = {
      type: "Control",
      scope: "#/properties/title",
      rule: {
        effect: "HIDE",
        condition: { scope: "#/properties/category", schema: { const: "invoice" } },
      },
    }
    assert.equal(
      applyRuleFormPatch(control, SCHEMA, { scope: "" }),
      null,
    )
  })
})
