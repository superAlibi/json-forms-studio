import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import ui from "@nuxt/ui/vite"
import { fileURLToPath, URL } from "node:url"

const root = fileURLToPath(new URL("../..", import.meta.url))

export default defineConfig({
  plugins: [
    vue(),
    ui({
      router: false,
    }),
  ],
  resolve: {
    // Subpath aliases before package roots so Vite does not swallow them.
    alias: [
      {
        find: "@jfs/core",
        replacement: fileURLToPath(
          new URL("../../packages/core/src/index.ts", import.meta.url),
        ),
      },
      {
        find: "@jfs/designer-vue",
        replacement: fileURLToPath(
          new URL("../../packages/designer-vue/src/index.ts", import.meta.url),
        ),
      },
      {
        find: "@jfs/preview-registry",
        replacement: fileURLToPath(
          new URL("../../packages/preview-registry/src/index.ts", import.meta.url),
        ),
      },
      {
        find: "@jfs/preview-vue/vanilla",
        replacement: fileURLToPath(
          new URL("../../packages/preview-vue/dist/vanilla.js", import.meta.url),
        ),
      },
      {
        find: "@jfs/preview-vue/vuetify",
        replacement: fileURLToPath(
          new URL("../../packages/preview-vue/dist/vuetify.js", import.meta.url),
        ),
      },
      {
        find: "@jfs/preview-vue",
        replacement: fileURLToPath(
          new URL("../../packages/preview-vue/dist/index.js", import.meta.url),
        ),
      },
      {
        find: "@jfs/preview-react",
        replacement: fileURLToPath(
          new URL("../../packages/preview-react/dist/index.js", import.meta.url),
        ),
      },
      {
        find: "@jfs/preview-solid",
        replacement: fileURLToPath(
          new URL("../../packages/preview-solid/dist/index.js", import.meta.url),
        ),
      },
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
    fs: {
      allow: [root],
    },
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
