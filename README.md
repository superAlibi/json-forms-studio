# JSON Forms Studio

Monorepo for a [JSON Forms](https://jsonforms.io/) **ui-schema designer**.

- **Repository:** `json-forms-studio`
- **npm scope:** `@jfs`
- **v1 designer host:** Vue 3 + Nuxt UI (Vite SPA shell)
- **Form preview:** Vue / React / Solid with switchable JSON Forms UI libraries (ADR-0007)

## Packages

| Package | Path | Role |
| --- | --- | --- |
| `@jfs/core` | `packages/core` | Framework-agnostic `DesignerDocument`, commands, nesting checks, serialization |
| `@jfs/designer-vue` | `packages/designer-vue` | Vue 3 + Nuxt UI designer chrome (tabs / panel / palette / preview drawer shell) |
| `@jfs/preview-registry` | `packages/preview-registry` | Framework-agnostic preview target catalog (`framework` × `uiLibrary`) |
| `@jfs/preview-vue` | `packages/preview-vue` | Vue preview mounts: vanilla + Vuetify |
| `@jfs/preview-react` | `packages/preview-react` | React preview mounts: vanilla + Material |
| `@jfs/preview-solid` | `packages/preview-solid` | Solid preview mount: studio vanilla (no official `@jsonforms/solid`) |

Future packages: `@jfs/designer-react`, etc. (designer hosts — not preview).

## Prerequisites

- Node.js ≥ 20
- [pnpm](https://pnpm.io/) 10.x

## Quick start

```bash
pnpm install
pnpm build:previews   # builds preview packages (also runs via predev)
pnpm dev              # Vite SPA → http://localhost:5173
```

Other scripts:

```bash
pnpm build        # core → preview packages → designer-vue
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
- `@jfs/designer-vue`: Nuxt UI Tabs, panel H/V toggle, Containers + property palette with HTML5 DnD, Preview drawer with framework + UI library switching.
- Preview runtimes load via dynamic `import()` so React/Solid stay out of the designer main graph.
