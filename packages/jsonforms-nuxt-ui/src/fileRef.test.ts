import assert from "node:assert/strict"
import { describe, it } from "node:test"
import type { ControlElement } from "@jsonforms/core"
import { generatePropsSchema } from "@jfs/props-schema"
import { fileURLToPath } from "node:url"
import path from "node:path"
import {
  parseFileRefs,
  readMaxUploads,
  serializeFileRefs,
} from "./fileRef"

const propsFile = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "controls",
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
  })
})
