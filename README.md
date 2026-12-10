# JSON Forms Studio

Monorepo for a [JSON Forms](https://jsonforms.io/) **ui-schema designer**.

This product designs and exports **ui-schema** (bound to an existing json-schema). Designer packages do **not** ship a live form preview — rendering demos live in the Starlight docs app as JSON Forms consumers (optionally via `@jfs/jsonforms-*` adapters).

- **Repository:** `json-forms-studio`
- **npm scope:** `@jfs`
- **Vue headless:** `@jfs/vue` (uiless — state / slots / DnD / i18n)
- **Vue chrome skins:** `@jfs/vue-nuxt-ui` (Tailwind + `cn`), `@jfs/vue-shadcn` (skeleton; Tailwind + `cn`)
- **Compat:** `@jfs/designer-vue` re-exports `@jfs/vue-nuxt-ui`
- **React designer:** `@jfs/designer-react`
- **JSON Forms UI adapters:** `@jfs/jsonforms-vue-vanilla`, `@jfs/jsonforms-vue-vuetify`, `@jfs/jsonforms-react-vanilla`, `@jfs/jsonforms-react-material`
- **Docs + demos:** `apps/docs` (Astro Starlight)
- **Extension API:** `defineRender` in `@jfs/core` (palette / designArea / inspector)

## Layout

| Path | Package | Role |
| --- | --- | --- |
| `packages/core` | `@jfs/core` | Document model, commands, `defineRender` |
| `packages/vue` | `@jfs/vue` | Headless Vue designer core (no UI library) |
| `packages/vue-nuxt-ui` | `@jfs/vue-nuxt-ui` | Nuxt UI skin (Tailwind, exports `cn`) |
| `packages/vue-shadcn` | `@jfs/vue-shadcn` | shadcn-vue skin skeleton (Tailwind, exports `cn`) |
| `packages/designer-vue` | `@jfs/designer-vue` | Compat re-export → `@jfs/vue-nuxt-ui` |
| `packages/designer-react` | `@jfs/designer-react` | React designer component library |
| `packages/jsonforms-*` | `@jfs/jsonforms-*` | Runtime JSON Forms UI adapters (not designer chrome) |
| `apps/docs` | `@jfs/docs` | Starlight docs + per-framework demos |

See [ADR-0012](./docs/adr/0012-vue-uiless-and-ui-packages.md) for package boundaries.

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
