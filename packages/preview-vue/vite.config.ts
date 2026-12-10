import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import { resolve } from "node:path"

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, "src/index.ts"),
        vanilla: resolve(__dirname, "src/vanillaEntry.ts"),
        vuetify: resolve(__dirname, "src/vuetifyEntry.ts"),
      },
      formats: ["es"],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: (id) => {
        if (id.includes("?inline")) return false
        if (id === "vue") return true
        if (id === "@jsonforms/core") return true
        if (id === "@jsonforms/vue") return true
        if (id === "@jsonforms/vue-vanilla") return true
        if (id === "@jsonforms/vue-vanilla/vanilla.css") return true
        if (id === "@jsonforms/vue-vuetify") return true
        if (id === "@jfs/preview-registry") return true
        if (id === "ajv" || id === "dayjs" || id === "lodash" || id === "maska") {
          return true
        }
        if (id === "vuetify" || id.startsWith("vuetify/")) return true
        return false
      },
    },
    sourcemap: true,
    emptyOutDir: true,
    cssCodeSplit: true,
  },
})
