import path from "node:path"
import type { WritePropsSchemaOptions } from "./types.js"
import { writePropsSchemaModule } from "./generate.js"

export type PropsSchemaVitePluginOptions = Omit<
  WritePropsSchemaOptions,
  "input" | "outFile"
> & {
  /** Props interface source file (absolute, or relative to the Vite root). */
  input: string
  /** Generated module path (absolute, or relative to the Vite root). */
  outFile: string
  /** Plugin name shown in Vite logs. */
  name?: string
}

type VitePlugin = {
  name: string
  configResolved?: (config: { root: string }) => void
  buildStart?: () => void | Promise<void>
  watchChange?: (id: string) => void | Promise<void>
}

/**
 * Primary product entry: Vite / Rolldown build wrapper for consumer control
 * packages. Regenerates propsSchema from a TypeScript props interface on
 * build and whenever that input file changes.
 *
 * Wire this into the control package’s vite.config in the **consumer**
 * monorepo so propsSchema is never hand-written.
 */
export function propsSchemaPlugin(
  options: PropsSchemaVitePluginOptions,
): VitePlugin {
  const name = options.name ?? "jfs-props-schema"
  let root = process.cwd()

  const resolvePaths = () => ({
    input: path.resolve(root, options.input),
    outFile: path.resolve(root, options.outFile),
  })

  const regenerate = () => {
    const paths = resolvePaths()
    writePropsSchemaModule({
      input: paths.input,
      interfaceName: options.interfaceName,
      outFile: paths.outFile,
      title: options.title,
      excludeProps: options.excludeProps,
    })
  }

  return {
    name,
    configResolved(config) {
      root = config.root
    },
    buildStart() {
      regenerate()
    },
    watchChange(id) {
      if (path.resolve(id) === resolvePaths().input) regenerate()
    },
  }
}

export default propsSchemaPlugin
