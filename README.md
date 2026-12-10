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

## Scaffold status

This commit is **structure only**: package boundaries, document/command stubs, and placeholder designer chrome. Full palette DnD and JSON Forms preview are intentionally out of scope for the scaffold PR.
