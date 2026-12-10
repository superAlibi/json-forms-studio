import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import solid from "vite-plugin-solid"
import ui from "@nuxt/ui/vite"
import { fileURLToPath, URL } from "node:url"

const root = fileURLToPath(new URL("../..", import.meta.url))
const solidInclude = /[/\\]src[/\\]preview[/\\]solid[/\\].*\.[tj]sx?$/

export default defineConfig({
  plugins: [
    vue(),
    // React preview uses createElement (.ts) — no React JSX plugin needed.
    solid({ include: solidInclude, solid: { generate: "dom" } }),
    ui({
      router: false,
    }),
  ],
  resolve: {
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
    ],
    dedupe: ["vue", "react", "react-dom", "solid-js"],
  },
  optimizeDeps: {
    include: [
      "vuetify",
      "vuetify/components",
      "vuetify/directives",
      "vuetify/labs/VTimePicker",
    ],
  },
  server: {
    port: 5173,
    host: "127.0.0.1",
    fs: {
      allow: [root],
    },
  },
})
