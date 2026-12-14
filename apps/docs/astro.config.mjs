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
 *
 * Tutorial reading order (sidebar):
 *   1. Minimal example
 *   2. Left panel (palette) — child slots → whole panel
 *   3. Middle panel (designArea) — no children today → whole panel
 *   4. Right panel (inspector) — general/options/rule → whole; options + propsSchema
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
          label: "Tutorial",
          items: [
            { label: "1. Minimal example", slug: "guides/minimal-example" },
            {
              label: "2. Left panel (palette)",
              slug: "guides/palette-slots",
            },
            {
              label: "3. Middle panel (designArea)",
              slug: "guides/design-area-slots",
            },
            {
              label: "4. Right panel (inspector)",
              slug: "guides/inspector-slots",
            },
          ],
        },
        {
          label: "Guides",
          items: [
            { label: "Getting started", slug: "guides/getting-started" },
            {
              label: "propsSchema Vite plugin",
              slug: "guides/props-schema-vite-plugin",
            },
            { label: "defineRender overview", slug: "guides/define-render" },
            { label: "Designer i18n", slug: "guides/i18n" },
            {
              label: "Custom JSON Forms renderers",
              slug: "guides/custom-json-forms-renderers",
            },
          ],
        },
        {
          label: "Demos",
          items: [
            // Independent full-bleed app layout (src/pages/demos/*), not Starlight doc chrome.
            // Preview is nested under each framework island — not a top-level chrome link.
            { label: "Vue · minimal", link: "/demos/vue-designer/" },
            {
              label: "Vue · property child",
              link: "/demos/vue-designer/custom-property/",
            },
            {
              label: "Vue · whole left",
              link: "/demos/vue-designer/custom-left/",
            },
            {
              label: "Vue · designArea",
              link: "/demos/vue-designer/custom-design-area/",
            },
            {
              label: "Vue · options child",
              link: "/demos/vue-designer/custom-options/",
            },
            {
              label: "Vue · whole right",
              link: "/demos/vue-designer/custom-right/",
            },
            { label: "Vue · preview", link: "/demos/vue-designer/preview/" },
            { label: "Vue · i18n", link: "/demos/vue-designer/i18n/" },
            { label: "React · minimal", link: "/demos/react-designer/" },
            {
              label: "React · custom left",
              link: "/demos/react-designer/custom-left/",
            },
            {
              label: "React · custom right",
              link: "/demos/react-designer/custom-right/",
            },
            {
              label: "React · preview",
              link: "/demos/react-designer/preview/",
            },
            { label: "React · i18n", link: "/demos/react-designer/i18n/" },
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
          find: "@jfs/vue-nuxt",
          replacement: fileURLToPath(
            new URL("../../packages/vue-nuxt/src/index.ts", import.meta.url),
          ),
        },
        {
          find: "@jfs/react-shadcn/styles.css",
          replacement: fileURLToPath(
            new URL(
              "../../packages/react-shadcn/src/styles.css",
              import.meta.url,
            ),
          ),
        },
        {
          find: "@jfs/react-shadcn",
          replacement: fileURLToPath(
            new URL("../../packages/react-shadcn/src/index.ts", import.meta.url),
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
