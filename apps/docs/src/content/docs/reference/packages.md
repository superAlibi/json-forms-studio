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
| `@jfs/docs` | `apps/docs` | Starlight docs + framework demo islands |
| `@jfs/playground` | `apps/playground` | Standalone Vite Vue playground for the file-ref Nuxt UI JSON Forms chain (`http://127.0.0.1:4340`) |

No `@jfs/preview-*` and no `@jfs/jsonforms-*` packages — product packaging is **ui-schema designer only**. Preview / JSON Forms modules stay under `apps/docs` as **tutorials** (e.g. `/demos/vue-designer/preview/`).

Chrome skins **must** target Tailwind and export `cn` (`clsx` + `tailwind-merge`). Headless `@jfs/vue` does **not** depend on Tailwind.

Custom JSON Forms runtime renderers are **host / tutorial concerns**; see the [custom renderers tutorial](/guides/custom-json-forms-renderers/).

See [ADR-0012](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0012-vue-uiless-and-ui-packages.md).
