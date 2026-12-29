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
 * Starlight docs + demos host.
 * Monolingual 简体中文（locales.root lang zh-CN）；英文待中文预览稳定后再加。
 * Solid preview islands use vite-plugin-solid (not @astrojs/solid-js) to stay on solid-js v1.
 *
 * Sidebar：先「指南」（最简单示例起），再「自定义渲染」（palette / designArea / inspector）。
 * 「高级说明」放框架规则的理由与依据，不属于上手路径，排在「演示」之后。
 */
export default defineConfig({
  site: "https://example.com",
  integrations: [
    starlight({
      title: "JSON Forms Studio",
      description: "ui-schema 设计器文档与可运行演示（@jsonforms-studio）",
      defaultLocale: "root",
      locales: {
        root: {
          label: "简体中文",
          lang: "zh-CN",
        },
      },
      customCss: ["./src/styles/global.css"],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/superAlibi/json-forms-studio",
        },
      ],
      sidebar: [
        {
          label: "指南",
          items: [
            { label: "最简单示例", slug: "guides/minimal-example" },
            { label: "快速开始", slug: "guides/getting-started" },
            {
              label: "propsSchema Vite 插件",
              slug: "guides/props-schema-vite-plugin",
            },
            { label: "defineRender 总览", slug: "guides/define-render" },
            { label: "设计器 i18n", slug: "guides/i18n" },
            {
              label: "自定义 JSON Forms 渲染器",
              slug: "guides/custom-json-forms-renderers",
            },
          ],
        },
        {
          label: "自定义渲染",
          items: [
            {
              label: "左边面板（palette）",
              slug: "guides/palette-slots",
            },
            {
              label: "中间面板（designArea）",
              slug: "guides/design-area-slots",
            },
            {
              label: "右边面板（inspector）",
              slug: "guides/inspector-slots",
            },
          ],
        },
        {
          label: "演示",
          items: [
            // 独立全屏 layout（src/pages/demos/*），非 Starlight 文档 chrome。
            // Preview 挂在各框架 island 内，不是顶层 chrome 链接。
            { label: "Vue · 最简", link: "/demos/vue-designer/" },
            {
              label: "Vue · property 子槽",
              link: "/demos/vue-designer/custom-property/",
            },
            {
              label: "Vue · 整栏左",
              link: "/demos/vue-designer/custom-left/",
            },
            {
              label: "Vue · designArea",
              link: "/demos/vue-designer/custom-design-area/",
            },
            {
              label: "Vue · options 子槽",
              link: "/demos/vue-designer/custom-options/",
            },
            {
              label: "Vue · 整栏右",
              link: "/demos/vue-designer/custom-right/",
            },
            { label: "Vue · 预览", link: "/demos/vue-designer/preview/" },
            { label: "Vue · i18n", link: "/demos/vue-designer/i18n/" },
            { label: "React · 最简", link: "/demos/react-designer/" },
            {
              label: "React · 自定义左栏",
              link: "/demos/react-designer/custom-left/",
            },
            {
              label: "React · 自定义右栏",
              link: "/demos/react-designer/custom-right/",
            },
            {
              label: "React · 预览",
              link: "/demos/react-designer/preview/",
            },
            { label: "React · i18n", link: "/demos/react-designer/i18n/" },
          ],
        },
        {
          label: "高级说明",
          items: [
            { label: "高级选项的边界", slug: "advanced/options-boundary" },
          ],
        },
        {
          label: "参考",
          items: [
            { label: "包一览", slug: "reference/packages" },
            { label: "ADR 索引", slug: "reference/adr" },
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
          find: "@jsonforms-studio/core",
          replacement: fileURLToPath(
            new URL("../../packages/core/src/index.ts", import.meta.url),
          ),
        },
        {
          find: "@jsonforms-studio/vue-nuxt",
          replacement: fileURLToPath(
            new URL("../../packages/vue-nuxt/src/index.ts", import.meta.url),
          ),
        },
        {
          find: "@jsonforms-studio/react-shadcn/styles.css",
          replacement: fileURLToPath(
            new URL(
              "../../packages/react-shadcn/src/styles.css",
              import.meta.url,
            ),
          ),
        },
        {
          find: "@jsonforms-studio/react-shadcn",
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
