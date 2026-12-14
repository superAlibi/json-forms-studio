import { fileURLToPath } from "node:url"
import { propsSchemaPlugin } from "@jsonforms-studio/props-schema/vite"

const workspaceRoot = fileURLToPath(new URL("../..", import.meta.url))
const jsonformsSrc = fileURLToPath(
  new URL("../../packages/jsonforms-nuxt/src", import.meta.url),
)

export default defineNuxtConfig({
  compatibilityDate: "2026-12-11",
  ssr: false,
  modules: ["@nuxt/ui"],
  css: ["~/assets/css/main.css"],
  devtools: { enabled: false },
  alias: {
    "@jsonforms-studio/core": fileURLToPath(
      new URL("../../packages/core/src/index.ts", import.meta.url),
    ),
    "@jsonforms-studio/vue": fileURLToPath(
      new URL("../../packages/vue/src/index.ts", import.meta.url),
    ),
    "@jsonforms-studio/vue-nuxt": fileURLToPath(
      new URL("../../packages/vue-nuxt/src/index.ts", import.meta.url),
    ),
    "@jsonforms-studio/jsonforms-nuxt": fileURLToPath(
      new URL("../../packages/jsonforms-nuxt/src/index.ts", import.meta.url),
    ),
  },
  build: {
    transpile: ["@jsonforms-studio/core", "@jsonforms-studio/vue", "@jsonforms-studio/vue-nuxt", "@jsonforms-studio/jsonforms-nuxt"],
  },
  devServer: {
    host: "127.0.0.1",
    port: 4340,
  },
  vite: {
    plugins: [
      // Scan the JSON Forms UI library directory (not a single SFC).
      // Cache defaults to this Nuxt app's node_modules/.props-schema.
      propsSchemaPlugin({
        input: jsonformsSrc,
      }),
    ],
    resolve: {
      dedupe: ["vue"],
    },
    server: {
      fs: { allow: [workspaceRoot] },
    },
  },
  app: {
    head: {
      title: "JSON Forms Studio · file-ref playground",
      htmlAttrs: { lang: "en" },
    },
  },
})
