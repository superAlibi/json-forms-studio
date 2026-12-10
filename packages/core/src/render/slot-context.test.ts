import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { addContainer, addControl, updateControl } from "../commands.js"
import { createEmptyDocument } from "../document.js"
import {
  buildAvailablePropertiesSchema,
  buildSelectionHierarchy,
  DEFAULT_PALETTE_CONTAINERS,
  DEFAULT_PALETTE_DND_GUIDE,
  selectionTypeOf,
} from "./slot-context.js"

describe("slot-context helpers", () => {
  it("exposes containers + dnd guide for custom left panels", () => {
    assert.equal(DEFAULT_PALETTE_CONTAINERS.length, 3)
    assert.ok(DEFAULT_PALETTE_DND_GUIDE.rules.length >= 4)
    assert.equal(DEFAULT_PALETTE_DND_GUIDE.mimeType, "application/x-jfs-drag")
  })

  it("builds selection hierarchy panel → container → control", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { name: { type: "string", title: "Name" } },
    })
    doc = addContainer(doc, "Group", "Addr").doc
    doc = addControl(doc, "#/properties/name", {
      containerIndex: 0,
      label: "Full name",
    }).doc

    assert.deepEqual(
      buildSelectionHierarchy(doc, "panel").map((l) => l.kind),
      ["panel"],
    )
    assert.deepEqual(
      buildSelectionHierarchy(doc, "root/0").map((l) => [l.kind, l.type]),
      [
        ["panel", "VerticalLayout"],
        ["container", "Group"],
      ],
    )
    const controlLevels = buildSelectionHierarchy(doc, "root/0/elements/0")
    assert.deepEqual(
      controlLevels.map((l) => l.kind),
      ["panel", "container", "control"],
    )
    assert.equal(selectionTypeOf(doc, "root/0/elements/0"), "Control")
  })

  it("builds availablePropertiesSchema for panel / container / control", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { name: { type: "string", title: "Name" } },
    })
    doc = addContainer(doc, "Group", "Addr").doc
    doc = addControl(doc, "#/properties/name", { containerIndex: 0 }).doc
    doc = updateControl(doc, "root/0/elements/0", { label: "Full name" }).doc

    const panelSchema = buildAvailablePropertiesSchema(doc, "panel")
    assert.equal(panelSchema?.title, "Panel root")
    assert.ok(
      (panelSchema?.properties as Record<string, unknown>)?.type !== undefined,
    )

    const containerSchema = buildAvailablePropertiesSchema(doc, "root/0")
    assert.equal(containerSchema?.title, "Group")

    const controlSchema = buildAvailablePropertiesSchema(
      doc,
      "root/0/elements/0",
    )
    assert.equal(controlSchema?.title, "Control")
    const props = controlSchema?.properties as Record<string, JsonSchemaLike>
    assert.equal(props.scope?.const, "#/properties/name")
    assert.ok(props.inspector?.properties?.label)
    assert.equal(buildAvailablePropertiesSchema(doc, null), null)
  })
})

type JsonSchemaLike = {
  const?: unknown
  properties?: Record<string, unknown>
}
