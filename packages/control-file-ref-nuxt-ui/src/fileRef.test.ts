import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { parseFileRefs, readMaxUploads, serializeFileRefs } from "./fileRef"
import { propsSchema } from "./generated/propsSchema"

describe("file-ref control helpers", () => {
  it("reads options.maxUploads and falls back to 1", () => {
    assert.equal(readMaxUploads(undefined), 1)
    assert.equal(readMaxUploads({ maxUploads: 3 }), 3)
    assert.equal(readMaxUploads({ maxUploads: 2.9 }), 2)
    assert.equal(readMaxUploads({ maxUploads: 0 }), 1)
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

  it("exposes build-generated propsSchema for designer options", () => {
    assert.equal(propsSchema.type, "object")
    assert.equal(propsSchema.properties.maxUploads?.type, "number")
    assert.equal(propsSchema.properties.maxUploads?.default, 1)
    assert.equal(propsSchema.properties.maxUploads?.minimum, 1)
    assert.equal(propsSchema.properties.maxUploads?.maximum, 20)
  })
})
