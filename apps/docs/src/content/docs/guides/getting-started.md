---
title: Getting started
description: Install workspace packages and open the Starlight docs/demos app.
---

## Monorepo layout

| Path | Package | Role |
| --- | --- | --- |
| `packages/core` | `@jfs/core` | Document model + `defineRender` |
| `packages/designer-vue` | `@jfs/designer-vue` | Vue designer component library |
| `packages/designer-react` | `@jfs/designer-react` | React designer component library |
| `apps/docs` | `@jfs/docs` | Astro Starlight docs + demos |

## Develop

```bash
pnpm install
pnpm --filter @jfs/core build
pnpm --filter @jfs/docs dev
```

Open `http://127.0.0.1:4321`.

## Boundaries

- Designer packages **do not** ship JSON Forms form preview.
- Form preview lives under demos in this Starlight app (JSON Forms consumer).
- Customize palette / design area / inspector via `defineRender` (see [defineRender](/guides/define-render/)).
