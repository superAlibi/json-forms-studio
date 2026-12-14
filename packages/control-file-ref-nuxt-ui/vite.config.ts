import { defineConfig } from "vite"
import { propsSchemaPlugin } from "@jfs/props-schema/vite"

/**
 * Demo wiring for consumer monorepos: attach `@jfs/props-schema`'s Vite plugin
 * so `propsSchema` is generated at build time (never hand-written).
 *
 * This package is an in-repo **demo** control, not a full business UI library.
 */
export default defineConfig({
  plugins: [
    propsSchemaPlugin({
      input: "src/props.ts",
      interfaceName: "FileRefControlProps",
      outFile: "src/generated/propsSchema.ts",
      title: "FileRefControlProps",
    }),
  ],
})
