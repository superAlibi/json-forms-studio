import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { createEmptyDocument } from "./document.ts"
import { addControl, addStep, setActiveStep } from "./commands.ts"
import {
  collectUsedScopeSet,
  countScopeUsage,
  evaluateScopePlacement,
  findDuplicateScopes,
} from "./scopes.ts"

describe("used scopes (global)", () => {
  it("tracks scopes across all steps", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: {
        name: { type: "string" },
        email: { type: "string" },
      },
    })
    doc = addControl(doc, "#/properties/name").doc
    const step1 = doc.activeStepId!
    doc = addStep(doc, "Two").doc
    doc = addControl(doc, "#/properties/email").doc
    doc = setActiveStep(doc, step1).doc
    doc = addControl(doc, "#/properties/name").doc

    const used = collectUsedScopeSet(doc)
    assert.equal(used.has("#/properties/name"), true)
    assert.equal(used.has("#/properties/email"), true)
    assert.equal(countScopeUsage(doc).get("#/properties/name"), 2)
    assert.deepEqual(findDuplicateScopes(doc), ["#/properties/name"])
  })

  it("warns but allows duplicates by default; block policy rejects", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { name: { type: "string" } },
    })
    doc = addControl(doc, "#/properties/name").doc

    const warn = evaluateScopePlacement(doc, "#/properties/name", "warn")
    assert.equal(warn.ok, true)
    assert.equal(warn.alreadyUsed, true)
    assert.equal(warn.issue?.code, "SCOPE_ALREADY_USED")

    const blocked = evaluateScopePlacement(doc, "#/properties/name", "block")
    assert.equal(blocked.ok, false)
    assert.equal(blocked.issue?.code, "SCOPE_DUPLICATE_BLOCKED")

    const fresh = evaluateScopePlacement(doc, "#/properties/other", "warn")
    assert.equal(fresh.ok, true)
    assert.equal(fresh.alreadyUsed, false)
  })
})
