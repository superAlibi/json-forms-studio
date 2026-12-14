import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { describe, it } from "node:test"
import {
  applyPropsSchemaTransforms,
  scanPropsToSchemaExports,
} from "./scan.js"

describe("scanPropsToSchemaExports", () => {
  it("finds propsToSchema<T>() exports in a library directory", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jfs-props-scan-"))
    const controls = path.join(dir, "controls")
    fs.mkdirSync(controls)
    fs.writeFileSync(
      path.join(controls, "fileRefProps.ts"),
      `
import { propsToSchema } from "@jsonforms-studio/props-schema"

export interface FileRefControlProps {
  /**
   * @default 1
   * @minimum 1
   * @maximum 20
   */
  maxUploads?: number
  onChange?: (value: string) => void
}

export const fileRefProps = propsToSchema<FileRefControlProps>()
`,
      "utf8",
    )

    const hits = scanPropsToSchemaExports(dir)
    assert.equal(hits.length, 1)
    assert.equal(hits[0]?.exportName, "fileRefProps")
    assert.equal(hits[0]?.interfaceName, "FileRefControlProps")
    assert.equal(hits[0]?.schema.properties.maxUploads?.type, "number")
    assert.ok(hits[0]?.schema.properties.maxUploads)
    assert.equal(hits[0]?.schema.properties.onChange, undefined)

    const source = fs.readFileSync(hits[0]!.filePath, "utf8")
    const transformed = applyPropsSchemaTransforms(source, hits)
    assert.match(transformed, /"maxUploads"/)
    assert.doesNotMatch(transformed, /propsToSchema\s*</)
  })
})
