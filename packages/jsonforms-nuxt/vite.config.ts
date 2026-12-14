import { defineConfig } from "vite"

/**
 * JSON Forms UI library build — directory-oriented, not a single-file SFC.
 * `propsSchemaPlugin` belongs on **consumer** Vite configs (e.g. playground),
 * which scan this package's `src` and cache under the consumer's
 * `node_modules/.props-schema`.
 */
export default defineConfig({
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
        "@jsonforms-studio/props-schema",
        "clsx",
        "tailwind-merge",
      ],
    },
  },
})
