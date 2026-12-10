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
| `@jfs/designer-vue` | `packages/designer-vue` | Compat re-export of `@jfs/vue-nuxt-ui` |
| `@jfs/designer-react` | `packages/designer-react` | React component library — no form preview |
| `@jfs/jsonforms-vue-vanilla` | `packages/jsonforms-vue-vanilla` | Runtime JSON Forms Vue vanilla adapter |
| `@jfs/jsonforms-vue-vuetify` | `packages/jsonforms-vue-vuetify` | Runtime JSON Forms Vue Vuetify adapter |
| `@jfs/jsonforms-react-vanilla` | `packages/jsonforms-react-vanilla` | Runtime JSON Forms React vanilla adapter |
| `@jfs/jsonforms-react-material` | `packages/jsonforms-react-material` | Runtime JSON Forms React Material adapter |
| `@jfs/docs` | `apps/docs` | Starlight docs + framework demo islands |

No `@jfs/preview-*` packages — preview modules stay under `apps/docs/src/components/preview/` (and may later consume `@jfs/jsonforms-*`). Nested under `/demos/vue-designer/preview/` and `/demos/react-designer/preview/`.

Chrome skins **must** target Tailwind and export `cn` (`clsx` + `tailwind-merge`). Headless `@jfs/vue` does **not** depend on Tailwind.

Custom JSON Forms runtime renderers are **host concerns**; see the [custom renderers tutorial](/guides/custom-json-forms-renderers/).

See [ADR-0012](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0012-vue-uiless-and-ui-packages.md).
