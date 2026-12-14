---
title: Packages
description: npm scope @jfs package map.
---

| Package | Path | Notes |
| --- | --- | --- |
| `@jfs/core` | `packages/core` | Model + `defineRender` (ui-schema only) |
| `@jfs/vue` | `packages/vue` | **Headless** Vue designer (state / slots / DnD / i18n; no UI library) |
| `@jfs/vue-nuxt-ui` | `packages/vue-nuxt-ui` | Nuxt UI chrome skin — **Tailwind** + exports **`cn`** |
| `@jfs/vue-shadcn` | `packages/vue-shadcn` | shadcn-vue chrome skeleton — **Tailwind** + exports **`cn`** |
| `@jfs/designer-nuxt-ui` | `packages/designer-nuxt-ui` | Compat re-export of `@jfs/vue-nuxt-ui` |
| `@jfs/designer-react-css` | `packages/designer-react-css` | React designer chrome styled with plain CSS — no form preview |
| `@jfs/docs` | `apps/docs` | Starlight docs + framework demo islands |
| `@jfs/props-schema` | `packages/props-schema` | **Primary product**: Vite plugin + CLI (TS props → `propsSchema`); browser helpers under `/options`. Used in **consumer** monorepos. |
| `@jfs/control-file-ref-nuxt-ui` | `packages/control-file-ref-nuxt-ui` | **In-repo demo** control only (`component` + generated `propsSchema`). Real business controls live in consumer monorepos. |
| `@jfs/jsonforms-nuxt-ui` | `packages/jsonforms-nuxt-ui` | **Optional companion** JSON Forms adapter (Nuxt UI testers/renderers). Independent from the plugin; hosts may mirror with any UI library. |
| `@jfs/playground` | `apps/playground` | Demo host: generated propsSchema → designer options → companion renderer (`http://127.0.0.1:4340`) |

Designer product packages stay **ui-schema designer only** and do not ship form preview. There is no `@jfs/preview-*` package. Docs demos may still illustrate JSON Forms consumers (e.g. `/demos/vue-designer/preview/`).

Chrome skins **must** target Tailwind and export `cn` (`clsx` + `tailwind-merge`). Headless `@jfs/vue` does **not** depend on Tailwind.

Primary toolchain docs: [propsSchema Vite plugin](/guides/props-schema-vite-plugin/). Optional JSON Forms companions: [custom renderers tutorial](/guides/custom-json-forms-renderers/).

See [ADR-0012](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0012-vue-uiless-and-ui-packages.md) and [ADR-0016](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0016-control-props-schema-adapter-split.md).
