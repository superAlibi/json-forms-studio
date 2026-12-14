import fs from "node:fs"
import path from "node:path"
import {
  applyPropsSchemaTransforms,
  scanPropsToSchemaExports,
  writeScannedPropsSchemas,
  type ScannedPropsSchema,
} from "./scan.js"

export type PropsSchemaVitePluginOptions = {
  /**
   * Library source **directory** to scan for `propsToSchema(...)` exports
   * (relative to the Vite root, or absolute). Not a single-file component entry.
   */
  input: string
  /**
   * Optional directory for build artifacts (`*.propsSchema.json`).
   * Debug / tooling only — do not re-export these as the public package API.
   */
  output?: string
  /** Extra prop names to skip even when serializable. */
  excludeProps?: string[]
  /** Plugin name shown in Vite logs. */
  name?: string
}

type VitePlugin = {
  name: string
  enforce?: "pre" | "post"
  configResolved?: (config: { root: string }) => void
  buildStart?: () => void | Promise<void>
  transform?: (
    code: string,
    id: string,
  ) => { code: string; map: null } | undefined
  watchChange?: (id: string) => void | Promise<void>
}

/**
 * Vite plugin for a UI **component library** package:
 * scans `input` (directory) for `export const x = propsToSchema<T>()`,
 * writes optional artifacts under `output`, and transforms call sites so the
 * exported value is the generated propsSchema.
 */
export function propsSchemaPlugin(
  options: PropsSchemaVitePluginOptions,
): VitePlugin {
  const name = options.name ?? "jfs-props-schema"
  let root = process.cwd()
  let cache = new Map<string, ScannedPropsSchema[]>()

  const scanDir = () => path.resolve(root, options.input)
  const outDir = () =>
    options.output ? path.resolve(root, options.output) : undefined

  const rescan = () => {
    const hits = scanPropsToSchemaExports(scanDir(), {
      excludeProps: options.excludeProps,
    })
    const next = new Map<string, ScannedPropsSchema[]>()
    for (const hit of hits) {
      const list = next.get(hit.filePath) ?? []
      list.push(hit)
      next.set(hit.filePath, list)
    }
    cache = next
    const output = outDir()
    if (output) writeScannedPropsSchemas(hits, output)
    return hits
  }

  return {
    name,
    enforce: "pre",
    configResolved(config) {
      root = config.root
    },
    buildStart() {
      const hits = rescan()
      console.log(
        `[${name}] scanned ${hits.length} propsToSchema export(s) under ${scanDir()}`,
      )
    },
    transform(code, id) {
      const filePath = id.split("?")[0] ?? id
      if (!cache.has(filePath) && filePath.startsWith(scanDir())) {
        // File may be new since last scan
        rescan()
      }
      const hits = cache.get(filePath)
      if (!hits?.length) return undefined
      return {
        code: applyPropsSchemaTransforms(code, hits),
        map: null,
      }
    },
    watchChange(id) {
      const filePath = path.resolve(id)
      if (
        filePath.startsWith(scanDir()) ||
        (outDir() && filePath.startsWith(outDir()!))
      ) {
        if (fs.existsSync(filePath) || filePath.startsWith(scanDir())) {
          rescan()
        }
      }
    },
  }
}

export default propsSchemaPlugin
