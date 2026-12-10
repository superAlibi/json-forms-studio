// @ts-check
import { defineConfig } from "astro/config"
import starlight from "@astrojs/starlight"
import vue from "@astrojs/vue"
import react from "@astrojs/react"
import solidPlugin from "vite-plugin-solid"
import ui from "@nuxt/ui/vite"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../..", import.meta.url))
const solidInclude = /[/\\]components[/\\]preview[/\\]solid[/\\].*\.[tj]sx?$/

/**
 * Starlight is the docs + demos host.
 * Future: deepen content collections / i18n without rewriting the app shell.
 * Solid preview islands use vite-plugin-solid (not @astrojs/solid-js) to stay on solid-js v1.
 */
export default defineConfig({
  site: "https://example.com",
  integrations: [
    starlight({
      title: "JSON Forms Studio",
      description: "ui-schema designer docs and live demos (@jfs)",
      customCss: ["./src/styles/global.css"],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/matrix2026/json-forms-studio",
        },
      ],
      sidebar: [
        {
          label: "Guides",
          items: [
            { label: "Getting started", slug: "guides/getting-started" },
            { label: "defineRender", slug: "guides/define-render" },
          ],
        },
        {
          label: "Demos",
          items: [
            // Independent full-bleed app layout (src/pages/demos/*), not Starlight doc chrome.
            { label: "Vue designer", link: "/demos/vue-designer/" },
            { label: "React designer", link: "/demos/react-designer/" },
            { label: "Form preview", link: "/demos/form-preview/" },
          ],
        },
        {
          label: "Reference",
          items: [
            { label: "Packages", slug: "reference/packages" },
            { label: "ADR index", slug: "reference/adr" },
          ],
        },
      ],
    }),
    vue({ appEntrypoint: "/src/vue-app.ts" }),
    react(),
  ],
  vite: {
    plugins: [
      solidPlugin({ include: solidInclude, solid: { generate: "dom" } }),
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
        {
          find: "@jfs/designer-react/styles.css",
          replacement: fileURLToPath(
            new URL(
              "../../packages/designer-react/src/styles.css",
              import.meta.url,
            ),
          ),
        },
        {
          find: "@jfs/designer-react",
          replacement: fileURLToPath(
            new URL("../../packages/designer-react/src/index.ts", import.meta.url),
          ),
        },
      ],
      dedupe: ["vue", "react", "react-dom", "solid-js"],
    },
    server: {
      fs: { allow: [root] },
    },
    optimizeDeps: {
      include: [
        "vuetify",
        "vuetify/components",
        "vuetify/directives",
        "vuetify/labs/VTimePicker",
      ],
    },
  },
})
