import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { createEmptyDocument } from "./document.ts"
import { addControl, updateControl } from "./commands.ts"
import {
  applyControlHide,
  coerceHideOption,
  controlIsHidden,
  createAlwaysHideRule,
  isAlwaysHideRule,
} from "./visibility.ts"

describe("control hide / JSON Forms rule mapping", () => {
  it("coerces stringy hide values to boolean", () => {
    assert.equal(coerceHideOption("true"), true)
    assert.equal(coerceHideOption("false"), false)
    assert.equal(coerceHideOption(true), true)
    assert.equal(coerceHideOption(undefined), undefined)
  })

  it("maps options.hide onto an always-HIDE rule", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { name: { type: "string" } },
    })
    doc = addControl(doc, "#/properties/name").doc
    doc = updateControl(doc, "root/0", { options: { hide: true } }).doc
    const node = doc.steps[0]!.panel.elements[0]
    assert.ok(node && node.type === "Control")
    assert.equal(node.options?.hide, true)
    assert.ok(isAlwaysHideRule(node.rule))
    assert.equal(controlIsHidden(node), true)

    doc = updateControl(doc, "root/0", { options: { hide: undefined } }).doc
    const cleared = doc.steps[0]!.panel.elements[0]
    assert.ok(cleared && cleared.type === "Control")
    assert.equal(cleared.options?.hide, undefined)
    assert.equal(cleared.rule, undefined)
    assert.equal(controlIsHidden(cleared), false)
  })

  it("accepts string hide from patch and stores boolean + rule", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { name: { type: "string" } },
    })
    doc = addControl(doc, "#/properties/name").doc
    doc = updateControl(doc, "root/0", {
      options: { hide: "true" as unknown as boolean },
    }).doc
    const node = doc.steps[0]!.panel.elements[0]
    assert.ok(node && node.type === "Control")
    assert.equal(node.options?.hide, true)
    assert.deepEqual(node.rule, createAlwaysHideRule())
  })

  it("applyControlHide is reversible", () => {
    const node = {
      type: "Control" as const,
      scope: "#/properties/x",
    }
    applyControlHide(node, true)
    assert.equal(controlIsHidden(node), true)
    applyControlHide(node, false)
    assert.equal(controlIsHidden(node), false)
    assert.equal(node.rule, undefined)
  })
})
