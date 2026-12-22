import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  addControl,
  applyDrop,
  setJsonSchema,
  updateControl,
} from "../commands.js"
import { createEmptyDocument } from "../document.js"
import type { ControlNode, JsonSchema } from "../types.js"
import { zh } from "../i18n/zh.js"
import {
  buildControlInspectorGroups,
  controlIsArrayControl,
  patchFromInspectorField,
  readControlInspectorField,
} from "./groups.js"

const SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    name: { type: "string", title: "Full name" },
    tags: { type: "array", items: { type: "string" } },
    comments: {
      type: "array",
      items: {
        type: "object",
        properties: {
          message: { type: "string" },
          date: { type: "string" },
        },
      },
    },
  },
}

describe("inspector property groups", () => {
  it("puts scalar fields first, then options and rule object groups", () => {
    let doc = setJsonSchema(createEmptyDocument(), SCHEMA).doc
    doc = addControl(doc, "#/properties/name").doc
    const control = doc.steps[0]!.panel.elements[0] as ControlNode
    const groups = buildControlInspectorGroups({
      control,
      path: "root/0",
      jsonSchema: doc.jsonSchema,
    })

    assert.deepEqual(
      groups.map((g) => g.id),
      ["basic", "options", "rule"],
    )
    assert.equal(groups[0]!.kind, "scalars")
    assert.equal(groups[0]!.collapsible, undefined)
    assert.equal(groups[1]!.kind, "object")
    assert.equal(groups[1]!.objectKey, "options")
    assert.equal(groups[1]!.title, "Advanced options")
    assert.equal(groups[1]!.collapsible, true)
    assert.equal(groups[1]!.defaultCollapsed, true)
    assert.equal(groups[2]!.kind, "object")
    assert.equal(groups[2]!.objectKey, "rule")
    assert.equal(groups[2]!.title, "Conditional side effects")
    assert.equal(groups[2]!.subtitle, undefined)
    assert.equal(groups[2]!.collapsible, true)
    assert.equal(groups[2]!.defaultCollapsed, true)

    const basicIds = groups[0]!.fields.map((f) => f.id)
    assert.deepEqual(basicIds, ["scope", "path", "label", "description"])
    assert.equal(
      groups[0]!.fields.find((f) => f.id === "path")!.control,
      "readonly-text",
    )
    assert.equal(patchFromInspectorField("path", "root/9"), null)
    assert.ok(!basicIds.some((id) => id.startsWith("options.")))
    assert.ok(!basicIds.some((id) => id.startsWith("rule.")))

    // UI labels + help text drop options.* / rule.* dotted paths;
    // field ids keep them for patching.
    const dottedPath = /\b(?:options|rule)\.\w+/
    for (const group of groups.filter((g) => g.kind === "object")) {
      assert.ok(
        !dottedPath.test(group.title),
        `group title "${group.title}" must not use options./rule. paths`,
      )
      if (group.description) {
        assert.ok(
          !dottedPath.test(group.description),
          `group description must not use options./rule. paths: ${group.description}`,
        )
      }
      for (const field of group.fields) {
        assert.ok(
          field.id.startsWith(`${group.objectKey}.`),
          `field id ${field.id} should stay under ${group.objectKey}`,
        )
        assert.ok(
          !dottedPath.test(field.label),
          `label "${field.label}" must not use options./rule. paths`,
        )
        if (field.description) {
          assert.ok(
            !dottedPath.test(field.description),
            `description must not use options./rule. paths: ${field.description}`,
          )
        }
      }
    }
    const readonly = groups
      .find((g) => g.id === "options")!
      .fields.find((f) => f.id === "options.readonly")!
    assert.equal(readonly.label, "readonly")
    assert.equal(readonly.id, "options.readonly")
  })

  it("localizes inspector labels from messages while keeping field ids", () => {
    let doc = setJsonSchema(createEmptyDocument(), SCHEMA).doc
    doc = addControl(doc, "#/properties/name").doc
    const control = doc.steps[0]!.panel.elements[0] as ControlNode
    const groups = buildControlInspectorGroups({
      control,
      path: "root/0",
      jsonSchema: doc.jsonSchema,
      messages: zh,
    })
    assert.equal(groups[1]!.title, zh.groupOptionsTitle)
    assert.equal(groups[2]!.title, "条件副作用")
    assert.equal(groups[2]!.title, zh.groupRuleTitle)
    assert.equal(zh.groupRuleTitle, "条件副作用")
    const readonly = groups[1]!.fields.find((f) => f.id === "options.readonly")!
    assert.equal(readonly.id, "options.readonly")
    assert.equal(readonly.label, zh.fieldOptionsReadonly)
    assert.equal(
      groups[2]!.fields.find((f) => f.id === "rule.scope")!.label,
      zh.fieldRuleScope,
    )
    assert.equal(
      groups[2]!.fields.find((f) => f.id === "rule.effect")!.label,
      zh.fieldRuleEffect,
    )
  })

  it("exposes array options (showSortButtons, elementLabelProp, detail) for array Controls", () => {
    let doc = setJsonSchema(createEmptyDocument(), SCHEMA).doc
    doc = applyDrop(
      doc,
      {
        kind: "palette-property",
        scope: "#/properties/comments",
        propertyKind: "array",
      },
      { location: "root" },
    ).doc
    const control = doc.steps[0]!.panel.elements[0] as ControlNode
    assert.equal(
      controlIsArrayControl({
        control,
        path: "root/0",
        jsonSchema: doc.jsonSchema,
      }),
      true,
    )

    const groups = buildControlInspectorGroups({
      control,
      path: "root/0",
      jsonSchema: doc.jsonSchema,
    })
    const optionIds = groups.find((g) => g.id === "options")!.fields.map(
      (f) => f.id,
    )
    assert.ok(optionIds.includes("options.showSortButtons"))
    assert.ok(optionIds.includes("options.elementLabelProp"))
    assert.ok(optionIds.includes("options.detail"))
    assert.equal(
      readControlInspectorField(control, "root/0", "options.detail"),
      "VerticalLayout · 2 fields",
    )
  })

  it("does not treat detail children as array Controls", () => {
    let doc = setJsonSchema(createEmptyDocument(), SCHEMA).doc
    doc = applyDrop(
      doc,
      {
        kind: "palette-property",
        scope: "#/properties/comments",
        propertyKind: "array",
      },
      { location: "root" },
    ).doc
    const arrayControl = doc.steps[0]!.panel.elements[0] as ControlNode
    const detail = arrayControl.options?.detail
    assert.ok(detail && typeof detail === "object" && "elements" in detail)
    const child = (detail as { elements: ControlNode[] }).elements[0]!
    assert.equal(
      controlIsArrayControl({
        control: child,
        path: "root/0/detail/0",
        jsonSchema: doc.jsonSchema,
      }),
      false,
    )
    const detailGroups = buildControlInspectorGroups({
      control: child,
      path: "root/0/detail/0",
      jsonSchema: doc.jsonSchema,
    })
    assert.deepEqual(
      detailGroups.find((g) => g.id === "basic")!.fields.map((f) => f.id),
      ["scope", "path", "array-item-hint", "label", "description"],
    )
    const optionIds = detailGroups
      .find((g) => g.id === "options")!
      .fields.map((f) => f.id)
    assert.ok(!optionIds.includes("options.showSortButtons"))
  })

  it("maps field edits to ControlPatch (options + rule)", () => {
    assert.deepEqual(patchFromInspectorField("rule.hide", true), {
      hide: true,
    })
    assert.equal(patchFromInspectorField("rule.scope", "#/properties/name"), null)
    assert.deepEqual(patchFromInspectorField("options.showSortButtons", true), {
      options: { showSortButtons: true },
    })
    assert.deepEqual(
      patchFromInspectorField("options.elementLabelProp", "message"),
      { options: { elementLabelProp: "message" } },
    )
    assert.equal(patchFromInspectorField("options.detail", "x"), null)

    let doc = setJsonSchema(createEmptyDocument(), SCHEMA).doc
    doc = applyDrop(
      doc,
      {
        kind: "palette-property",
        scope: "#/properties/tags",
        propertyKind: "array",
      },
      { location: "root" },
    ).doc
    const patch = patchFromInspectorField("options.showSortButtons", true)!
    doc = updateControl(doc, "root/0", patch).doc
    const control = doc.steps[0]!.panel.elements[0] as ControlNode
    assert.equal(control.options?.showSortButtons, true)
    assert.equal(
      readControlInspectorField(control, "root/0", "options.showSortButtons"),
      true,
    )
  })

  it("builds a condition + effect rule from JSON Schema linked fields", () => {
    const schema: JsonSchema = {
      type: "object",
      properties: {
        name: { type: "string", title: "Full name" },
        category: {
          type: "string",
          title: "Category",
          enum: ["contract", "invoice", "other"],
        },
      },
    }
    let doc = setJsonSchema(createEmptyDocument(), schema).doc
    doc = addControl(doc, "#/properties/name").doc
    const control = doc.steps[0]!.panel.elements[0] as ControlNode
    const groups = buildControlInspectorGroups({
      control,
      path: "root/0",
      jsonSchema: doc.jsonSchema,
    })
    const ruleFields = groups.find((g) => g.id === "rule")!.fields
    assert.deepEqual(
      ruleFields.map((f) => f.id),
      ["rule.scope", "rule.effect"],
    )
    const scopeOptions = ruleFields.find((f) => f.id === "rule.scope")!.options!
    assert.ok(scopeOptions.some((o) => o.value === "#/properties/category"))
    assert.ok(!ruleFields.some((f) => /\b(?:options|rule)\.\w+/.test(f.label)))

    const ctx = { control, jsonSchema: doc.jsonSchema }
    const scopePatch = patchFromInspectorField(
      "rule.scope",
      "#/properties/category",
      ctx,
    )!
    doc = updateControl(doc, "root/0", scopePatch).doc
    let next = doc.steps[0]!.panel.elements[0] as ControlNode
    assert.equal(next.rule?.condition.scope, "#/properties/category")
    assert.equal(next.rule?.effect, "HIDE")
    assert.equal(next.rule?.condition.schema, undefined)

    const enumGroups = buildControlInspectorGroups({
      control: next,
      path: "root/0",
      jsonSchema: doc.jsonSchema,
    })
    const enumIds = enumGroups.find((g) => g.id === "rule")!.fields.map((f) => f.id)
    assert.deepEqual(enumIds, [
      "rule.scope",
      "rule.operator",
      "rule.const",
      "rule.effect",
    ])
    const operator = enumGroups
      .find((g) => g.id === "rule")!
      .fields.find((f) => f.id === "rule.operator")!
    assert.deepEqual(
      operator.options?.map((o) => o.value),
      ["eq", "not"],
    )
    assert.equal(
      readControlInspectorField(next, "root/0", "rule.operator"),
      "eq",
    )

    doc = updateControl(
      doc,
      "root/0",
      patchFromInspectorField("rule.const", "invoice", {
        control: next,
        jsonSchema: doc.jsonSchema,
      })!,
    ).doc
    next = doc.steps[0]!.panel.elements[0] as ControlNode
    assert.deepEqual(next.rule, {
      effect: "HIDE",
      condition: {
        scope: "#/properties/category",
        schema: { const: "invoice" },
      },
    })

    doc = updateControl(
      doc,
      "root/0",
      patchFromInspectorField("rule.operator", "not", {
        control: next,
        jsonSchema: doc.jsonSchema,
      })!,
    ).doc
    next = doc.steps[0]!.panel.elements[0] as ControlNode
    assert.deepEqual(next.rule?.condition.schema, {
      not: { const: "invoice" },
    })

    doc = updateControl(
      doc,
      "root/0",
      patchFromInspectorField("rule.operator", "eq", {
        control: next,
        jsonSchema: doc.jsonSchema,
      })!,
    ).doc
    next = doc.steps[0]!.panel.elements[0] as ControlNode
    assert.deepEqual(next.rule?.condition.schema, { const: "invoice" })

    doc = updateControl(
      doc,
      "root/0",
      patchFromInspectorField("rule.effect", "SHOW", {
        control: next,
        jsonSchema: doc.jsonSchema,
      })!,
    ).doc
    next = doc.steps[0]!.panel.elements[0] as ControlNode
    assert.equal(next.rule?.effect, "SHOW")
  })
})
