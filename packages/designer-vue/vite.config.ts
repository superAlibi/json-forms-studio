import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import ui from "@nuxt/ui/vite"
import { fileURLToPath, URL } from "node:url"

/**
 * Optional chrome-only Vite entry for local package smoke tests.
 * Multi-framework form preview lives in apps/playground (ADR-0007).
 */
export default defineConfig({
  plugins: [
    vue(),
    ui({
      router: false,
    }),
  ],
  resolve: {
    alias: {
      "@jfs/core": fileURLToPath(new URL("../core/src/index.ts", import.meta.url)),
    },
  },
  server: {
    port: 5174,
    host: "127.0.0.1",
  },
})
