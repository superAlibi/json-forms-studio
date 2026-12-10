import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import ui from "@nuxt/ui/vite"
import { fileURLToPath, URL } from "node:url"

const core = fileURLToPath(new URL("../core/src/index.ts", import.meta.url))
const previewRegistry = fileURLToPath(
  new URL("../preview-registry/src/index.ts", import.meta.url),
)
const previewVueVanilla = fileURLToPath(
  new URL("../preview-vue/dist/vanilla.js", import.meta.url),
)
const previewVueVuetify = fileURLToPath(
  new URL("../preview-vue/dist/vuetify.js", import.meta.url),
)
const previewVue = fileURLToPath(
  new URL("../preview-vue/dist/index.js", import.meta.url),
)
const previewReact = fileURLToPath(
  new URL("../preview-react/dist/index.js", import.meta.url),
)
const previewSolid = fileURLToPath(
  new URL("../preview-solid/dist/index.js", import.meta.url),
)

export default defineConfig({
  plugins: [
    vue(),
    ui({
      // Single-page designer tool — no vue-router (ADR-0006).
      router: false,
    }),
  ],
  resolve: {
    // Subpath aliases must be listed before the package root alias so Vite
    // does not swallow `@jfs/preview-vue/vanilla` as `@jfs/preview-vue`.
    alias: [
      { find: "@jfs/core", replacement: core },
      { find: "@jfs/preview-registry", replacement: previewRegistry },
      { find: "@jfs/preview-vue/vanilla", replacement: previewVueVanilla },
      { find: "@jfs/preview-vue/vuetify", replacement: previewVueVuetify },
      { find: "@jfs/preview-vue", replacement: previewVue },
      { find: "@jfs/preview-react", replacement: previewReact },
      { find: "@jfs/preview-solid", replacement: previewSolid },
    ],
  },
  optimizeDeps: {
    exclude: [
      "@jfs/preview-vue",
      "@jfs/preview-vue/vanilla",
      "@jfs/preview-vue/vuetify",
      "@jfs/preview-react",
      "@jfs/preview-solid",
    ],
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "solid-js",
      "solid-js/web",
      "vuetify",
      "vuetify/components",
      "vuetify/directives",
      "@jsonforms/vue",
      "@jsonforms/vue-vanilla",
      "@jsonforms/vue-vuetify",
      "@jsonforms/react",
      "@jsonforms/vanilla-renderers",
      "@jsonforms/material-renderers",
      "@jsonforms/core",
    ],
  },
  server: {
    port: 5173,
    host: "127.0.0.1",
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("preview-react")) return "preview-react"
          if (id.includes("preview-solid")) return "preview-solid"
          if (id.includes("preview-vue")) return "preview-vue"
          return undefined
        },
      },
    },
  },
})
