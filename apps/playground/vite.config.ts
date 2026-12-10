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
  },
  server: {
    port: 5173,
    host: "127.0.0.1",
    fs: {
      allow: [root],
    },
  },
})
