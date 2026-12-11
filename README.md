# JSON Forms Studio

Monorepo for a [JSON Forms](https://jsonforms.io/) **ui-schema designer**.

This product designs and exports **ui-schema** (bound to an existing json-schema). Designer packages do **not** ship a live form preview or JSON Forms runtime adapters — rendering demos live in the Starlight docs app as **tutorials only**.

- **Repository:** `json-forms-studio`
- **npm scope:** `@jfs`
- **Vue headless:** `@jfs/vue` (uiless — state / slots / DnD / i18n)
- **Vue chrome skins:** `@jfs/vue-nuxt-ui` (Tailwind + `cn`), `@jfs/vue-shadcn` (skeleton; Tailwind + `cn`)
- **Compat:** `@jfs/designer-nuxt-ui` re-exports `@jfs/vue-nuxt-ui`
- **React designer:** `@jfs/designer-react-css`
- **Docs + demos:** `apps/docs` (Astro Starlight)
- **JSON Forms Nuxt UI controls:** `@jfs/jsonforms-nuxt-ui` (consumer renderer library; not part of the designer packages)
- **file-ref playground:** `apps/playground` (standalone Nuxt app; consumes `@jfs/jsonforms-nuxt-ui`)
- **Extension API:** `defineRender` in `@jfs/core` (palette / designArea / inspector)

## Layout

| Path | Package | Role |
| --- | --- | --- |
| `packages/core` | `@jfs/core` | Document model, commands, `defineRender` |
| `packages/vue` | `@jfs/vue` | Headless Vue designer core (no UI library) |
| `packages/vue-nuxt-ui` | `@jfs/vue-nuxt-ui` | Nuxt UI skin (Tailwind, exports `cn`) |
| `packages/vue-shadcn` | `@jfs/vue-shadcn` | shadcn-vue skin skeleton (Tailwind, exports `cn`) |
| `packages/jsonforms-nuxt-ui` | `@jfs/jsonforms-nuxt-ui` | Nuxt UI JSON Forms controls and layouts (Tailwind, exports `cn`) |
| `packages/designer-nuxt-ui` | `@jfs/designer-nuxt-ui` | Compat re-export → `@jfs/vue-nuxt-ui` |
| `packages/designer-react-css` | `@jfs/designer-react-css` | React designer styled with plain CSS |
| `apps/docs` | `@jfs/docs` | Starlight docs + per-framework demos / tutorials |
| `apps/playground` | `@jfs/playground` | Standalone Nuxt host that consumes `@jfs/jsonforms-nuxt-ui` |

See [ADR-0012](./docs/adr/0012-vue-uiless-and-ui-packages.md) for designer package boundaries. JSON Forms Nuxt UI renderers live in `@jfs/jsonforms-nuxt-ui`, outside the designer packages. There is no `@jfs/preview-*` package.

## Prerequisites

- Node.js ≥ 20
- [pnpm](https://pnpm.io/) 10.x

## Quick start

```bash
pnpm install
pnpm --filter @jfs/core build
pnpm dev              # apps/docs → http://127.0.0.1:4330
pnpm dev:playground   # apps/playground → http://127.0.0.1:4340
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
