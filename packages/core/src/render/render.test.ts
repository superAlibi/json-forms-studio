import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { addControl } from "../commands.js"
import { createEmptyDocument } from "../document.js"
import {
  buildSelectionRenderContext,
  createRenderRegistry,
  defineOptionsRender,
  defineRender,
  dispatchChildRenderer,
  dispatchRenderer,
  getSlotChildren,
  getSlotParent,
  isSlot,
  mergeRendererEntries,
  NOT_APPLICABLE,
  rankWith,
  resolvePanelSlotRenderers,
  schemaFormatIs,
  uiSchemaIsControl,
} from "./index.js"

describe("defineRender / registry", () => {
  it("defineOptionsRender requires propsSchema with tester + renderer", () => {
    const propsSchema = {
      type: "object",
      properties: { dragEnabled: { type: "boolean", default: true } },
    }
    const entry = defineOptionsRender({
      name: "ocr-options",
      renderer: "PropsSchemaOptions",
      propsSchema,
      tester: rankWith(5, isSlot("options")),
    })
    assert.equal(entry.propsSchema, propsSchema)
    assert.equal(entry.renderer, "PropsSchemaOptions")
  })

  it("defineRender returns the entry unchanged", () => {
    const entry = defineRender({
      name: "palette-default",
      renderer: "Palette",
      tester: rankWith(1, isSlot("palette")),
    })
    assert.equal(entry.name, "palette-default")
    assert.equal(entry.tester({ slot: "palette" }), 1)
    assert.equal(entry.tester({ slot: "inspector" }), NOT_APPLICABLE)
  })

  it("dispatch picks highest rank; ties prefer later", () => {
    const low = defineRender({
      name: "low",
      renderer: "A",
      tester: rankWith(1, isSlot("designArea")),
    })
    const high = defineRender({
      name: "high",
      renderer: "B",
      tester: rankWith(5, isSlot("designArea")),
    })
    const tieLater = defineRender({
      name: "tie-later",
      renderer: "C",
      tester: rankWith(5, isSlot("designArea")),
    })

    assert.equal(
      dispatchRenderer([low, high], { slot: "designArea" })?.name,
      "high",
    )
    assert.equal(
      dispatchRenderer([high, tieLater], { slot: "designArea" })?.name,
      "tie-later",
    )
  })

  it("registry register / listBySlot / get", () => {
    const registry = createRenderRegistry({
      initial: [
        defineRender({
          name: "palette-a",
          renderer: 1,
          tester: rankWith(1, isSlot("palette")),
        }),
      ],
    })
    registry.register(
      defineRender({
        name: "inspector-a",
        renderer: 2,
        tester: rankWith(1, isSlot("inspector")),
      }),
    )
    assert.equal(registry.listBySlot("palette").length, 1)
    assert.equal(registry.listBySlot("inspector").length, 1)
    assert.equal(registry.get("inspector-a")?.renderer, 2)
    assert.equal(registry.dispatch({ slot: "palette" })?.name, "palette-a")
  })

  it("mergeRendererEntries concatenates", () => {
    const a = [
      defineRender({
        name: "a",
        renderer: "a",
        tester: rankWith(1, isSlot("palette")),
      }),
    ]
    const b = [
      defineRender({
        name: "b",
        renderer: "b",
        tester: rankWith(2, isSlot("palette")),
      }),
    ]
    const merged = mergeRendererEntries(a, undefined, b)
    assert.deepEqual(
      merged.map((e) => e.name),
      ["a", "b"],
    )
  })

  it("ranks options override when resolved schema format matches", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: {
        avatar: { type: "string", format: "file-ref" },
        name: { type: "string" },
      },
    })
    doc = addControl(doc, "#/properties/avatar").doc
    doc = addControl(doc, "#/properties/name").doc

    const fileRefPropsSchema = {
      type: "object",
      properties: { maxUploads: { type: "number", default: 1 } },
    }
    const fileRefOptions = defineRender({
      name: "file-ref-options",
      renderer: "FileRefOptions",
      propsSchema: fileRefPropsSchema,
      tester: rankWith(
        10,
        isSlot("options"),
        uiSchemaIsControl(),
        schemaFormatIs("file-ref"),
      ),
    })
    const genericOptions = defineRender({
      name: "generic-options",
      renderer: "GenericOptions",
      tester: rankWith(1, isSlot("options")),
    })
    const entries = [genericOptions, fileRefOptions]

    const avatarCtx = buildSelectionRenderContext("options", doc, "root/0")
    assert.equal(avatarCtx.jsonSchema?.format, "file-ref")
    const matched = dispatchRenderer(entries, avatarCtx)
    assert.equal(matched?.name, "file-ref-options")
    assert.equal(matched?.propsSchema, fileRefPropsSchema)

    const nameCtx = buildSelectionRenderContext("options", doc, "root/1")
    assert.equal(nameCtx.jsonSchema?.format, undefined)
    assert.equal(dispatchRenderer(entries, nameCtx)?.name, "generic-options")

    assert.equal(
      fileRefOptions.tester({
        slot: "options",
        uiSchema: { type: "Control", scope: "#/properties/avatar" },
        jsonSchema: null,
      }),
      NOT_APPLICABLE,
    )
  })

  it("inspector tester can outrank using uiSchema + jsonSchema", () => {
    const entry = defineRender({
      name: "file-ref-inspector",
      renderer: "Inspector",
      tester: rankWith(
        8,
        isSlot("inspector"),
        uiSchemaIsControl(),
        schemaFormatIs("file-ref"),
      ),
    })
    assert.equal(
      entry.tester({
        slot: "inspector",
        uiSchema: { type: "Control", scope: "#/properties/avatar" },
        jsonSchema: { type: "string", format: "file-ref" },
      }),
      8,
    )
    assert.equal(
      entry.tester({
        slot: "inspector",
        uiSchema: { type: "Control", scope: "#/properties/name" },
        jsonSchema: { type: "string" },
      }),
      NOT_APPLICABLE,
    )
  })

  it("nested hierarchy: palette→container/property, inspector→general/options/rule", () => {
    assert.deepEqual([...getSlotChildren("palette")], ["container", "property"])
    assert.deepEqual(
      [...getSlotChildren("inspector")],
      ["general", "options", "rule"],
    )
    assert.equal(getSlotParent("container"), "palette")
    assert.equal(getSlotParent("property"), "palette")
    assert.equal(getSlotParent("general"), "inspector")
    assert.equal(getSlotParent("options"), "inspector")
    assert.equal(getSlotParent("rule"), "inspector")
    assert.equal(getSlotParent("palette"), undefined)
  })

  it("nested child rank wins when parent is default", () => {
    const low = defineRender({
      name: "property-low",
      renderer: "A",
      tester: rankWith(1, isSlot("property")),
    })
    const high = defineRender({
      name: "property-high",
      renderer: "B",
      tester: rankWith(9, isSlot("property")),
    })
    const entries = [low, high]
    const hit = dispatchChildRenderer(entries, "property", {}, {
      parentIsDefault: true,
    })
    assert.equal(hit?.name, "property-high")
  })

  it("whole inspector override deactivates general/options/rule children", () => {
    let doc = createEmptyDocument({
      type: "object",
      properties: { avatar: { type: "string", format: "file-ref" } },
    })
    doc = addControl(doc, "#/properties/avatar").doc
    const ctx = {
      selection: "root/0" as const,
      uiSchema: { type: "Control" as const, scope: "#/properties/avatar" },
      jsonSchema: { type: "string", format: "file-ref" },
    }

    const entries = [
      defineRender({
        name: "custom-inspector",
        renderer: "CustomInspector",
        tester: rankWith(5, isSlot("inspector")),
      }),
      defineRender({
        name: "custom-general",
        renderer: "General",
        tester: rankWith(5, isSlot("general")),
      }),
      defineRender({
        name: "custom-options",
        renderer: "Options",
        tester: rankWith(10, isSlot("options"), schemaFormatIs("file-ref")),
      }),
      defineRender({
        name: "custom-rule",
        renderer: "Rule",
        tester: rankWith(5, isSlot("rule")),
      }),
    ]

    const resolved = resolvePanelSlotRenderers(entries, "inspector", ctx)
    assert.equal(resolved.parentIsDefault, false)
    assert.equal(resolved.parent?.name, "custom-inspector")
    assert.equal(resolved.children.general, undefined)
    assert.equal(resolved.children.options, undefined)
    assert.equal(resolved.children.rule, undefined)

    assert.equal(
      dispatchChildRenderer(entries, "options", ctx, {
        parentIsDefault: false,
      }),
      undefined,
    )
  })

  it("whole palette override deactivates container/property children", () => {
    const entries = [
      defineRender({
        name: "custom-palette",
        renderer: "CustomPalette",
        tester: rankWith(5, isSlot("palette")),
      }),
      defineRender({
        name: "custom-containers",
        renderer: "Containers",
        tester: rankWith(5, isSlot("container")),
      }),
      defineRender({
        name: "custom-properties",
        renderer: "Properties",
        tester: rankWith(5, isSlot("property")),
      }),
    ]
    const resolved = resolvePanelSlotRenderers(entries, "palette", {})
    assert.equal(resolved.parentIsDefault, false)
    assert.equal(resolved.parent?.name, "custom-palette")
    assert.equal(resolved.children.container, undefined)
    assert.equal(resolved.children.property, undefined)
  })

  it("default parent still composes nested children", () => {
    const entries = [
      defineRender({
        name: "custom-general",
        renderer: "General",
        tester: rankWith(3, isSlot("general")),
      }),
      defineRender({
        name: "custom-container",
        renderer: "Containers",
        tester: rankWith(3, isSlot("container")),
      }),
    ]
    const inspector = resolvePanelSlotRenderers(entries, "inspector", {})
    assert.equal(inspector.parentIsDefault, true)
    assert.equal(inspector.children.general?.name, "custom-general")

    const palette = resolvePanelSlotRenderers(entries, "palette", {})
    assert.equal(palette.parentIsDefault, true)
    assert.equal(palette.children.container?.name, "custom-container")
    assert.equal(palette.children.property, undefined)
  })
})
