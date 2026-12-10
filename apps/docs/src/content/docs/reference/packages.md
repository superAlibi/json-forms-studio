---
title: Packages
description: npm scope @jfs package map.
---

| Package | Path | Notes |
| --- | --- | --- |
| `@jfs/core` | `packages/core` | Model + `defineRender` (ui-schema only) |
| `@jfs/designer-vue` | `packages/designer-vue` | Vue component library — no form preview |
| `@jfs/designer-react` | `packages/designer-react` | React component library — no form preview |
| `@jfs/docs` | `apps/docs` | Starlight docs + framework demo islands |

No `@jfs/preview-*` packages — preview modules stay under `apps/docs/src/components/preview/` and are nested under `/demos/vue-designer/preview/` and `/demos/react-designer/preview/`.

Custom JSON Forms runtime renderers are **host concerns**; see the [custom renderers tutorial](/guides/custom-json-forms-renderers/).
