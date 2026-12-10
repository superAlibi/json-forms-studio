import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { addContainer, addControl, updateControl } from "../commands.js"
import { createEmptyDocument } from "../document.js"
import {
  buildAvailablePropertiesSchema,
  buildSelectionHierarchy,
  buildSelectionRenderContext,
  DEFAULT_PALETTE_CONTAINERS,
  DEFAULT_PALETTE_DND_GUIDE,
  resolveSelectedJsonSchema,
  resolveSelectedUiSchema,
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

  it("resolves uiSchema + jsonSchema pair for Control selection", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: {
        avatar: { type: "string", format: "file-ref", title: "Avatar" },
        missing: { type: "string" },
      },
    })
    doc = addControl(doc, "#/properties/avatar", { label: "Photo" }).doc

    assert.equal(resolveSelectedUiSchema(doc, null), null)
    assert.equal(resolveSelectedJsonSchema(doc, null), null)

    const panelUi = resolveSelectedUiSchema(doc, "panel")
    assert.equal(panelUi?.type, "VerticalLayout")
    assert.equal(resolveSelectedJsonSchema(doc, "panel"), null)

    const ui = resolveSelectedUiSchema(doc, "root/0")
    assert.equal(ui?.type, "Control")
    assert.ok(ui && "scope" in ui)
    assert.equal(ui.scope, "#/properties/avatar")
    assert.equal(
      (ui as { label?: string }).label,
      "Photo",
    )

    const schema = resolveSelectedJsonSchema(doc, "root/0")
    assert.equal(schema?.type, "string")
    assert.equal(schema?.format, "file-ref")

    const ctx = buildSelectionRenderContext("options", doc, "root/0")
    assert.equal(ctx.slot, "options")
    assert.equal(ctx.uiSchema?.type, "Control")
    assert.equal(ctx.jsonSchema?.format, "file-ref")
  })

  it("returns explicit null when Control scope cannot resolve", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { name: { type: "string" } },
    })
    doc = addControl(doc, "#/properties/gone").doc
    assert.equal(resolveSelectedUiSchema(doc, "root/0")?.type, "Control")
    assert.equal(resolveSelectedJsonSchema(doc, "root/0"), null)

    const ctx = buildSelectionRenderContext("inspector", doc, "root/0")
    assert.equal(ctx.jsonSchema, null)
    assert.ok("jsonSchema" in ctx)
  })

  it("resolves detail Control jsonSchema against array items", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: {
        comments: {
          type: "array",
          items: {
            type: "object",
            properties: {
              message: { type: "string", format: "file-ref" },
            },
          },
        },
      },
    })
    doc = addControl(doc, "#/properties/comments").doc
    const schema = resolveSelectedJsonSchema(doc, "root/0/detail/0")
    assert.equal(schema?.type, "string")
    assert.equal(schema?.format, "file-ref")
  })
})

type JsonSchemaLike = {
  const?: unknown
  properties?: Record<string, unknown>
}
