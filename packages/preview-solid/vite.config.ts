import { defineConfig } from "vite"
import solid from "vite-plugin-solid"
import { resolve } from "node:path"

export default defineConfig({
  plugins: [solid()],
  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      formats: ["es"],
      fileName: () => "index.js",
    },
    rollupOptions: {
      external: [
        "solid-js",
        "solid-js/web",
        "@jsonforms/core",
        "@jfs/preview-registry",
      ],
    },
    sourcemap: true,
    emptyOutDir: true,
  },
})
