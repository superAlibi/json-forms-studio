# JSON Forms Studio

Monorepo for a [JSON Forms](https://jsonforms.io/) **ui-schema designer**.

- **Repository:** `json-forms-studio`
- **npm scope:** `@jfs`
- **Designer chrome:** Vue 3 + Nuxt UI (`@jfs/designer-vue`)
- **Composition app:** `apps/playground` — designer + multi-framework form preview
- **Form preview libraries:** Vue / React / Solid with switchable JSON Forms UI libraries (ADR-0007)

## Layout

| Path | Package | Role |
| --- | --- | --- |
| `packages/core` | `@jfs/core` | Framework-agnostic `DesignerDocument`, commands, serialization |
| `packages/designer-vue` | `@jfs/designer-vue` | **Component library**: `DesignerShell` (+ chrome pieces); Preview drawer shell + `#form-preview` slot |
| `packages/preview-registry` | `@jfs/preview-registry` | Preview target catalog (`framework` × `uiLibrary`) |
| `packages/preview-vue` | `@jfs/preview-vue` | Vue preview mounts: vanilla + Vuetify |
| `packages/preview-react` | `@jfs/preview-react` | React preview mounts: vanilla + Material |
| `packages/preview-solid` | `@jfs/preview-solid` | Solid preview mount: studio vanilla |
| `apps/playground` | `@jfs/playground` | **Runnable app** composing chrome + multi-framework preview |

`@jfs/designer-vue` does **not** depend on React/Solid preview packages. Framework switching lives in `apps/playground`.

## Prerequisites

- Node.js ≥ 20
- [pnpm](https://pnpm.io/) 10.x

## Quick start

```bash
pnpm install
pnpm build:previews   # also runs via predev
pnpm dev              # apps/playground → http://127.0.0.1:5173
```

Other scripts:

```bash
pnpm build
pnpm typecheck
pnpm test
```

`@jfs/designer-vue` is a **component package** (no `App.vue` / Vite app entry). The only runnable SPA is `apps/playground`.

## Docs

- [`docs/project-context.md`](./docs/project-context.md)
- [`docs/adr/`](./docs/adr/)
- [`docs/spec/ui-schema-designer.md`](./docs/spec/ui-schema-designer.md)
