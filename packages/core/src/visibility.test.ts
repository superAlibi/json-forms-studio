import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { createEmptyDocument } from "./document.ts"
import { addControl, updateControl } from "./commands.ts"
import {
  applyControlHide,
  controlIsHidden,
  createAlwaysHideRule,
  hasLegacyHideOptions,
  isAlwaysHideRule,
  stripLegacyHideOptions,
} from "./visibility.ts"

describe("control hide / JSON Forms rule mapping", () => {
  it("strips legacy hide/hidden option keys", () => {
    assert.deepEqual(
      stripLegacyHideOptions({ hide: true, readonly: true, hidden: true }),
      { readonly: true },
    )
    assert.equal(stripLegacyHideOptions({ hide: true }), undefined)
    assert.equal(hasLegacyHideOptions({ hidden: false }), true)
  })

  it("updateControl hide only sets rule, never options.hide", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { name: { type: "string" } },
    })
    doc = addControl(doc, "#/properties/name").doc
    doc = updateControl(doc, "root/0", { hide: true }).doc
    const node = doc.steps[0]!.panel.elements[0]
    assert.ok(node && node.type === "Control")
    assert.equal(node.options, undefined)
    assert.ok(isAlwaysHideRule(node.rule))
    assert.equal(controlIsHidden(node), true)

    doc = updateControl(doc, "root/0", { hide: false }).doc
    const cleared = doc.steps[0]!.panel.elements[0]
    assert.ok(cleared && cleared.type === "Control")
    assert.equal(cleared.rule, undefined)
    assert.equal(cleared.options, undefined)
    assert.equal(controlIsHidden(cleared), false)
  })

  it("migrates legacy options.hide into rule and strips the option", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { name: { type: "string" } },
    })
    doc = addControl(doc, "#/properties/name").doc
    // Simulate an old document that still had options.hide.
    const panel = doc.steps[0]!.panel
    const el = panel.elements[0]
    assert.ok(el && el.type === "Control")
    el.options = { hide: true, readonly: true }

    doc = updateControl(doc, "root/0", { options: { hide: true } }).doc
    const node = doc.steps[0]!.panel.elements[0]
    assert.ok(node && node.type === "Control")
    assert.equal(node.options?.hide, undefined)
    assert.equal(node.options?.hidden, undefined)
    assert.equal(node.options?.readonly, true)
    assert.deepEqual(node.rule, createAlwaysHideRule())
  })

  it("applyControlHide is reversible and strips legacy keys", () => {
    const node = {
      type: "Control" as const,
      scope: "#/properties/x",
      options: { hide: true, hidden: true, readonly: true },
    }
    applyControlHide(node, true)
    assert.equal(controlIsHidden(node), true)
    assert.equal(node.options?.hide, undefined)
    assert.equal(node.options?.hidden, undefined)
    assert.equal(node.options?.readonly, true)
    applyControlHide(node, false)
    assert.equal(controlIsHidden(node), false)
    assert.equal(node.rule, undefined)
  })
})
