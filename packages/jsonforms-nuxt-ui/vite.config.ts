import { defineConfig } from "vite"
import { propsSchemaPlugin } from "@jfs/props-schema/vite"

/**
 * JSON Forms UI library build — directory-oriented, not a single-file SFC.
 * `propsSchemaPlugin` scans `src` for `propsToSchema(...)` exports.
 */
export default defineConfig({
  plugins: [
    propsSchemaPlugin({
      input: "src",
      output: "src/.props-schema",
    }),
  ],
  build: {
    lib: {
      entry: "src/index.ts",
      name: "JfsJsonformsNuxtUi",
      formats: ["es"],
      fileName: "index",
    },
    rollupOptions: {
      external: [
        "vue",
        "@jsonforms/core",
        "@jsonforms/vue",
        "@nuxt/ui",
        "@jfs/props-schema",
        "clsx",
        "tailwind-merge",
      ],
    },
  },
})
