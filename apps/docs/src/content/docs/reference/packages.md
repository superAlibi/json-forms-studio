---
title: Packages
description: npm scope @jfs package map.
---

| Package | Path | Notes |
| --- | --- | --- |
| `@jfs/props-schema` | `packages/props-schema` | **Primary product**: Vite plugin scans library dirs for `propsToSchema`; `/options` helpers |
| `@jfs/core` | `packages/core` | Model + `defineRender` (ui-schema only) |
| `@jfs/vue` | `packages/vue` | **Headless** Vue designer (no UI library) |
| `@jfs/vue-nuxt` | `packages/vue-nuxt` | Nuxt UI designer chrome skin — Tailwind + `cn` |
| `@jfs/vue-shadcn` | `packages/vue-shadcn` | shadcn-vue designer chrome skeleton |
| `@jfs/react-shadcn` | `packages/react-shadcn` | React designer chrome |
| `@jfs/jsonforms-nuxt` | `packages/jsonforms-nuxt` | JSON Forms **UI component library** (directory of controls + testers). Not a designer package. |
| `@jfs/docs` | `apps/docs` | Starlight docs |
| `@jfs/playground` | `apps/playground` | Demo host (`http://127.0.0.1:4340`) |

### Layering

- **Designer:** `vue` (headless) → `vue-nuxt` / `vue-shadcn` (skins); React → `react-shadcn`.
- **Form fill-out UI:** `jsonforms-nuxt` (optional companion library).
- **Tooling:** `props-schema`.

Removed packages: `@jfs/designer-nuxt-ui` (compat re-export), `@jfs/control-file-ref-nuxt-ui`. Use `@jfs/vue-nuxt` directly for Vue + Nuxt UI designer chrome.

See [ADR-0016](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0016-control-props-schema-adapter-split.md) and [propsSchema Vite plugin](/guides/props-schema-vite-plugin/).
