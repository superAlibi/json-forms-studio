---
title: Packages
description: npm scope @jfs package map.
---

| Package | Path | Notes |
| --- | --- | --- |
| `@jfs/props-schema` | `packages/props-schema` | **Primary product**: Vite plugin scans library dirs for `propsToSchema`; `/options` helpers |
| `@jfs/core` | `packages/core` | Model + `defineRender` (ui-schema only) |
| `@jfs/vue` | `packages/vue` | **Headless** Vue designer (no UI library) |
| `@jfs/vue-nuxt-ui` | `packages/vue-nuxt-ui` | Nuxt UI designer chrome skin — Tailwind + `cn` |
| `@jfs/vue-shadcn` | `packages/vue-shadcn` | shadcn-vue designer chrome skeleton |
| `@jfs/designer-nuxt-ui` | `packages/designer-nuxt-ui` | **Compat re-export** of `@jfs/vue-nuxt-ui` (intentional alias, not a second implementation) |
| `@jfs/designer-react-css` | `packages/designer-react-css` | React designer chrome (plain CSS) |
| `@jfs/jsonforms-nuxt-ui` | `packages/jsonforms-nuxt-ui` | JSON Forms **UI component library** (directory of controls + testers). Not a designer package. |
| `@jfs/docs` | `apps/docs` | Starlight docs |
| `@jfs/playground` | `apps/playground` | Demo host (`http://127.0.0.1:4340`) |

### Intentional layering (not duplicates)

- **Designer runtime:** `vue` (headless) → `vue-nuxt-ui` / `vue-shadcn` (skins) → `designer-nuxt-ui` (compat name for the Nuxt UI skin).
- **Form fill-out UI:** `jsonforms-nuxt-ui` (optional companion library).
- **Tooling:** `props-schema` (build plugin).

There is **no** `@jfs/control-file-ref-nuxt-ui` — file-ref lives inside `jsonforms-nuxt-ui`.

See [ADR-0016](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0016-control-props-schema-adapter-split.md) and [propsSchema Vite plugin](/guides/props-schema-vite-plugin/).
