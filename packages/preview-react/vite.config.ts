import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { resolve } from "node:path"

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      formats: ["es"],
      fileName: () => "index.js",
    },
    rollupOptions: {
      external: [
        "react",
        "react/jsx-runtime",
        "react-dom",
        "react-dom/client",
        "@jsonforms/core",
        "@jsonforms/react",
        "@jsonforms/vanilla-renderers",
        "@jsonforms/material-renderers",
        "@mui/material",
        "@mui/material/styles",
        "@mui/icons-material",
        "@mui/x-date-pickers",
        "@mui/x-date-pickers/AdapterDayjs",
        "@emotion/react",
        "@emotion/styled",
        "@jfs/preview-registry",
        "dayjs",
      ],
    },
    sourcemap: true,
    emptyOutDir: true,
  },
})
