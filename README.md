# JSON Forms Studio

Monorepo for a [JSON Forms](https://jsonforms.io/) **ui-schema designer**.

This product designs and exports **ui-schema** (bound to an existing json-schema). Designer packages do **not** ship a live form preview — rendering demos live in the Starlight docs app as JSON Forms consumers.

- **Repository:** `json-forms-studio`
- **npm scope:** `@jfs`
- **Designer chrome:** `@jfs/designer-vue` (Vue 3 + Nuxt UI), `@jfs/designer-react`
- **Docs + demos:** `apps/docs` (Astro Starlight)
- **Extension API:** `defineRender` in `@jfs/core` (palette / designArea / inspector)

## Layout

| Path | Package | Role |
| --- | --- | --- |
| `packages/core` | `@jfs/core` | Document model, commands, `defineRender` |
| `packages/designer-vue` | `@jfs/designer-vue` | Vue designer component library |
| `packages/designer-react` | `@jfs/designer-react` | React designer component library |
| `apps/docs` | `@jfs/docs` | Starlight docs + per-framework demos |

## Prerequisites

- Node.js ≥ 20
- [pnpm](https://pnpm.io/) 10.x

## Quick start

```bash
pnpm install
pnpm --filter @jfs/core build
pnpm dev              # apps/docs → http://127.0.0.1:4330
```


Other scripts:

```bash
pnpm build
pnpm typecheck
pnpm test
```

## Docs

- [`docs/project-context.md`](./docs/project-context.md)
- [`docs/adr/`](./docs/adr/)
- [`docs/spec/ui-schema-designer.md`](./docs/spec/ui-schema-designer.md)
