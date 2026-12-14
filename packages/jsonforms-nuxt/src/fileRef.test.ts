import assert from "node:assert/strict"
import { describe, it } from "node:test"
import type { ControlElement } from "@jsonforms/core"
import { generatePropsSchema } from "@jsonforms-studio/props-schema"
import { fileURLToPath } from "node:url"
import path from "node:path"
import {
  parseFileRefs,
  readFileRefOptions,
  readMaxUploads,
  reorderFileRefs,
  serializeFileRefs,
} from "./fileRef"

const propsFile = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "controls",
  "file-ref",
  "fileRefProps.ts",
)

describe("file-ref helpers + propsToSchema source", () => {
  it("reads options.maxUploads and falls back to 1", () => {
    assert.equal(readMaxUploads(undefined), 1)
    assert.equal(
      readMaxUploads(
        ({ type: "Control", scope: "#", options: { maxUploads: 3 } } as ControlElement)
          .options as Record<string, unknown>,
      ),
      3,
    )
    assert.equal(
      readMaxUploads(
        ({ type: "Control", scope: "#", options: { maxUploads: 2.9 } } as ControlElement)
          .options as Record<string, unknown>,
      ),
      2,
    )
    assert.equal(
      readMaxUploads(
        ({ type: "Control", scope: "#", options: { maxUploads: 0 } } as ControlElement)
          .options as Record<string, unknown>,
      ),
      1,
    )
  })

  it("resolves OCR / card / drag options with defaults", () => {
    const defaults = readFileRefOptions(undefined)
    assert.equal(defaults.presentation, "card")
    assert.equal(defaults.dragEnabled, true)
    assert.equal(defaults.ocrEnabled, true)
    assert.equal(defaults.ocrLanguage, "auto")
    assert.equal(defaults.cardAspect, "id-card")
    assert.equal(defaults.accept, "image/*,application/pdf")
    assert.equal(defaults.showPreview, true)

    const custom = readFileRefOptions({
      presentation: "list",
      dragEnabled: false,
      ocrEnabled: false,
      ocrLanguage: "zh",
      cardAspect: "a4",
      accept: "image/png",
      showPreview: false,
      maxUploads: 4,
    })
    assert.equal(custom.presentation, "list")
    assert.equal(custom.dragEnabled, false)
    assert.equal(custom.ocrEnabled, false)
    assert.equal(custom.ocrLanguage, "zh")
    assert.equal(custom.cardAspect, "a4")
    assert.equal(custom.accept, "image/png")
    assert.equal(custom.showPreview, false)
    assert.equal(custom.maxUploads, 4)

    assert.equal(
      readFileRefOptions({ presentation: "grid", ocrLanguage: "fr" }).presentation,
      "card",
    )
  })

  it("parses and serializes file references against the upload limit", () => {
    assert.deepEqual(parseFileRefs("local:a.txt"), ["local:a.txt"])
    assert.deepEqual(parseFileRefs(JSON.stringify(["local:a.txt", "local:b.txt"])), [
      "local:a.txt",
      "local:b.txt",
    ])
    assert.equal(serializeFileRefs(["local:a.txt", "local:b.txt"], 1), "local:a.txt")
    assert.equal(
      serializeFileRefs(["local:a.txt", "local:b.txt", "local:c.txt"], 2),
      JSON.stringify(["local:a.txt", "local:b.txt"]),
    )
  })

  it("reorders file references for drag", () => {
    assert.deepEqual(reorderFileRefs(["a", "b", "c"], 0, 2), ["b", "c", "a"])
    assert.deepEqual(reorderFileRefs(["a", "b", "c"], 2, 0), ["c", "a", "b"])
    assert.deepEqual(reorderFileRefs(["a", "b"], 1, 1), ["a", "b"])
  })

  it("derives propsSchema from FileRefControlProps (propsToSchema source)", () => {
    const schema = generatePropsSchema({
      input: propsFile,
      interfaceName: "FileRefControlProps",
      title: "FileRefControlProps",
    })
    assert.equal(schema.properties.maxUploads?.type, "number")
    assert.equal(schema.properties.maxUploads?.default, 1)
    assert.equal(schema.properties.maxUploads?.minimum, 1)
    assert.equal(schema.properties.maxUploads?.maximum, 20)

    assert.deepEqual(schema.properties.presentation?.oneOf, [
      { const: "card", title: "Card", type: "string" },
      { const: "list", title: "List", type: "string" },
    ])
    assert.equal(schema.properties.presentation?.default, "card")
    assert.equal(schema.properties.dragEnabled?.type, "boolean")
    assert.equal(schema.properties.dragEnabled?.default, true)
    assert.equal(schema.properties.ocrEnabled?.type, "boolean")
    assert.equal(schema.properties.ocrEnabled?.default, true)
    assert.deepEqual(
      schema.properties.ocrLanguage?.oneOf?.map((entry) => entry.const),
      ["auto", "zh", "en"],
    )
    assert.deepEqual(
      schema.properties.cardAspect?.oneOf?.map((entry) => entry.const),
      ["auto", "id-card", "a4"],
    )
    assert.equal(
      schema.properties.cardAspect?.oneOf?.find((entry) => entry.const === "id-card")
        ?.title,
      "Id Card",
    )
    assert.equal(schema.properties.accept?.type, "string")
    assert.equal(schema.properties.showPreview?.type, "boolean")
  })
})
