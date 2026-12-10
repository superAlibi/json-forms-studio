import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import ui from "@nuxt/ui/vite"
import { fileURLToPath, URL } from "node:url"

export default defineConfig({
  plugins: [
    vue(),
    ui({
      // Single-page designer tool — no vue-router (ADR-0006).
      router: false,
    }),
  ],
  resolve: {
    alias: {
      "@jfs/core": fileURLToPath(new URL("../core/src/index.ts", import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
})
