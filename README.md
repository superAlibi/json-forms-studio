# JSON Forms Studio

Monorepo for a [JSON Forms](https://jsonforms.io/) **ui-schema designer**.

- **Repository:** `json-forms-studio`
- **npm scope:** `@jfs`
- **v1 host:** Vue 3 + Nuxt UI (Vite SPA shell)

## Packages

| Package | Path | Role |
| --- | --- | --- |
| `@jfs/core` | `packages/core` | Framework-agnostic `DesignerDocument`, commands, nesting checks, serialization stubs |
| `@jfs/designer-vue` | `packages/designer-vue` | Vue 3 + Nuxt UI designer chrome (tabs / panel / palette layout; DnD stubbed) |

Future packages (not in v1): `@jfs/designer-react`, etc.

## Prerequisites

- Node.js ≥ 20
- [pnpm](https://pnpm.io/) 10.x

## Quick start

```bash
pnpm install
pnpm dev          # Vite SPA → http://localhost:5173
```

Other scripts:

```bash
pnpm build        # build @jfs/core then @jfs/designer-vue
pnpm typecheck
pnpm test         # @jfs/core node:test suite
```

## Docs

Design decisions and the v1 Spec live under [`docs/`](./docs/):

- [`docs/project-context.md`](./docs/project-context.md)
- [`docs/adr/`](./docs/adr/)
- [`docs/spec/ui-schema-designer.md`](./docs/spec/ui-schema-designer.md)

## v1 status

- `@jfs/core`: `DesignerDocument`, step/panel commands, ≤1 nesting validation, schema property tree, serialize/import, optional Categorization export.
- `@jfs/designer-vue`: Nuxt UI Tabs, panel H/V toggle, Containers + property palette with HTML5 DnD, empty states, schema/document import & export.

JSON Forms live preview polish and React packages remain out of scope.
