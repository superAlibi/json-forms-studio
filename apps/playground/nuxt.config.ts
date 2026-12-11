import { fileURLToPath } from "node:url"

const workspaceRoot = fileURLToPath(new URL("../..", import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: "2026-12-11",
  ssr: false,
  modules: ["@nuxt/ui"],
  css: ["~/assets/css/main.css"],
  devtools: { enabled: false },
  alias: {
    "@jfs/core": fileURLToPath(
      new URL("../../packages/core/src/index.ts", import.meta.url),
    ),
    "@jfs/vue": fileURLToPath(
      new URL("../../packages/vue/src/index.ts", import.meta.url),
    ),
    "@jfs/vue-nuxt-ui": fileURLToPath(
      new URL("../../packages/vue-nuxt-ui/src/index.ts", import.meta.url),
    ),
    "@jfs/jsonforms-nuxt-ui": fileURLToPath(
      new URL("../../packages/jsonforms-nuxt-ui/src/index.ts", import.meta.url),
    ),
  },
  build: {
    transpile: ["@jfs/core", "@jfs/vue", "@jfs/vue-nuxt-ui", "@jfs/jsonforms-nuxt-ui"],
  },
  devServer: {
    host: "127.0.0.1",
    port: 4340,
  },
  vite: {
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
