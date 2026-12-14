import fs from "node:fs"
import path from "node:path"
import {
  applyPropsSchemaTransforms,
  scanPropsToSchemaExports,
  writeScannedPropsSchemas,
  type ScannedPropsSchema,
} from "./scan.js"

/** Default cache dir under the consuming Vite project root (not package `src/`). */
export const DEFAULT_PROPS_SCHEMA_CACHE = "node_modules/.props-schema"

export type PropsSchemaVitePluginOptions = {
  /**
   * Library source **directory** to scan for `propsToSchema(...)` exports
   * (relative to the Vite root, or absolute). Not a single-file component entry.
   */
  input: string
  /**
   * Artifact directory for `*.propsSchema.json` (relative to Vite root, or absolute).
   * Defaults to {@link DEFAULT_PROPS_SCHEMA_CACHE} (`node_modules/.props-schema`).
   * Pass `false` to skip writing artifacts.
   */
  output?: string | false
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
 * caches optional artifacts under the **consuming project**
 * (`node_modules/.props-schema` by default), and transforms call sites so the
 * exported value is the generated propsSchema.
 */
export function propsSchemaPlugin(
  options: PropsSchemaVitePluginOptions,
): VitePlugin {
  const name = options.name ?? "jfs-props-schema"
  let root = process.cwd()
  let cache = new Map<string, ScannedPropsSchema[]>()

  const scanDir = () => path.resolve(root, options.input)
  const outDir = () => {
    if (options.output === false) return undefined
    return path.resolve(root, options.output ?? DEFAULT_PROPS_SCHEMA_CACHE)
  }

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
      const output = outDir()
      console.log(
        `[${name}] scanned ${hits.length} propsToSchema export(s) under ${scanDir()}` +
          (output ? `; cache → ${output}` : ""),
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
      const output = outDir()
      if (
        filePath.startsWith(scanDir()) ||
        (output && filePath.startsWith(output))
      ) {
        if (fs.existsSync(filePath) || filePath.startsWith(scanDir())) {
          rescan()
        }
      }
    },
  }
}

export default propsSchemaPlugin
