# JSON Forms Studio

Monorepo for a [JSON Forms](https://jsonforms.io/) **ui-schema designer**.

This product designs and exports **ui-schema** (bound to an existing json-schema). It does **not** ship a live form preview — rendering belongs to JSON Forms consumers.

- **Repository:** `json-forms-studio`
- **npm scope:** `@jfs`
- **Designer chrome:** Vue 3 + Nuxt UI component library (`@jfs/designer-vue`)
- **Runnable app:** `apps/playground`

## Layout

| Path | Package | Role |
| --- | --- | --- |
| `packages/core` | `@jfs/core` | Framework-agnostic `DesignerDocument`, commands, serialization |
| `packages/designer-vue` | `@jfs/designer-vue` | **Component library**: `DesignerShell` (+ chrome pieces) |
| `apps/playground` | `@jfs/playground` | **Runnable SPA** hosting `DesignerShell` |

## Prerequisites

- Node.js ≥ 20
- [pnpm](https://pnpm.io/) 10.x

## Quick start

```bash
pnpm install
pnpm dev              # apps/playground → http://127.0.0.1:5173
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
