# JSON Forms Studio

Monorepo for a [JSON Forms](https://jsonforms.io/) **ui-schema designer**.

This product designs and exports **ui-schema** (bound to an existing json-schema). Designer packages do **not** ship a live form preview or JSON Forms runtime adapters — rendering demos live in the Starlight docs app and the standalone playground as **tutorials / consumers only**.

**Founding scope:** control options are **JSON-serializable only** (`propsSchema` → `uiSchema.options`). Function / memory-bound props are intentionally unsupported.

- **Repository:** `json-forms-studio`
- **npm scope:** `@jfs`
- **Primary tooling:** `@jfs/props-schema` (Vite plugin / `propsToSchema`)
- **Vue headless:** `@jfs/vue`
- **Vue chrome skins:** `@jfs/vue-nuxt`, `@jfs/vue-shadcn`
- **React designer:** `@jfs/react-shadcn`
- **Optional JSON Forms UI library:** `@jfs/jsonforms-nuxt`
- **Docs + demos:** `apps/docs` (Astro Starlight)
- **Playground:** `apps/playground` (standalone Nuxt host)
- **Extension API:** `defineRender` / `defineOptionsRender` in `@jfs/core`

## Layout

| Path | Package | Role |
| --- | --- | --- |
| `packages/props-schema` | `@jfs/props-schema` | propsToSchema Vite plugin / CLI |
| `packages/core` | `@jfs/core` | Document model, commands, `defineRender` |
| `packages/vue` | `@jfs/vue` | Headless Vue designer core (no UI library) |
| `packages/vue-nuxt` | `@jfs/vue-nuxt` | Nuxt UI skin (Tailwind, exports `cn`) |
| `packages/vue-shadcn` | `@jfs/vue-shadcn` | shadcn-vue skin skeleton (Tailwind, exports `cn`) |
| `packages/react-shadcn` | `@jfs/react-shadcn` | React designer styled with plain CSS |
| `packages/jsonforms-nuxt` | `@jfs/jsonforms-nuxt` | Optional Nuxt UI JSON Forms controls |
| `apps/docs` | `@jfs/docs` | Starlight docs + per-framework demos |
| `apps/playground` | `@jfs/playground` | Designer + JSON Forms consumer host |

See [ADR-0012](./docs/adr/0012-vue-uiless-and-ui-packages.md) and [ADR-0016](./docs/adr/0016-control-props-schema-adapter-split.md). There is no `@jfs/preview-*` or `@jfs/designer-nuxt-ui` package.

## Prerequisites

- Node.js ≥ 20
- [pnpm](https://pnpm.io/) 10.x

## Quick start (workspace)

```bash
pnpm install
pnpm --filter @jfs/core build
pnpm --filter @jfs/docs dev   # or: pnpm dev
```

Docs prefer **`http://127.0.0.1:4330`**.

```bash
pnpm --filter @jfs/playground dev   # or: pnpm dev:playground
```

Playground: **`http://127.0.0.1:4340`** (file-ref + propsSchema options).

Other scripts:

```bash
pnpm build
pnpm typecheck
pnpm test
```

## Docs

- Tutorial path (in the docs site): Minimal → Left panel → Middle panel → Right panel
- [`docs/project-context.md`](./docs/project-context.md)
- [`docs/adr/`](./docs/adr/)
- [`docs/spec/`](./docs/spec/)
