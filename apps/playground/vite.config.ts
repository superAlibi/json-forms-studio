import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import ui from "@nuxt/ui/vite"
import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../..", import.meta.url))

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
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
        find: "@jfs/vue",
        replacement: fileURLToPath(
          new URL("../../packages/vue/src/index.ts", import.meta.url),
        ),
      },
      {
        find: "@jfs/vue-nuxt-ui",
        replacement: fileURLToPath(
          new URL("../../packages/vue-nuxt-ui/src/index.ts", import.meta.url),
        ),
      },
    ],
    dedupe: ["vue"],
  },
  server: {
    fs: { allow: [root] },
  },
})
