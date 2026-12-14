# JSON Forms Studio

Monorepo for a [JSON Forms](https://jsonforms.io/) **ui-schema designer**.

This product designs and exports **ui-schema** (bound to an existing json-schema). Designer packages do **not** ship a live form preview or JSON Forms runtime adapters — rendering demos live in the Starlight docs app and the standalone playground as **tutorials / consumers only**.

**Founding scope:** control options are **JSON-serializable only** (`propsSchema` → `uiSchema.options`). Function / memory-bound props are intentionally unsupported.

- **Repository:** `json-forms-studio`
- **npm scope:** `@jsonforms-studio`
- **Primary tooling:** `@jsonforms-studio/props-schema` (Vite plugin / `propsToSchema`)
- **Vue headless:** `@jsonforms-studio/vue`
- **Vue chrome skins:** `@jsonforms-studio/vue-nuxt`, `@jsonforms-studio/vue-shadcn`
- **React designer:** `@jsonforms-studio/react-shadcn`
- **Optional JSON Forms UI library:** `@jsonforms-studio/jsonforms-nuxt`
- **Docs + demos:** `apps/docs` (Astro Starlight)
- **Playground:** `apps/playground` (standalone Nuxt host)
- **Extension API:** `defineRender` / `defineOptionsRender` in `@jsonforms-studio/core`

## Layout

| Path | Package | Role |
| --- | --- | --- |
| `packages/props-schema` | `@jsonforms-studio/props-schema` | propsToSchema Vite plugin / CLI |
| `packages/core` | `@jsonforms-studio/core` | Document model, commands, `defineRender` |
| `packages/vue` | `@jsonforms-studio/vue` | Headless Vue designer core (no UI library) |
| `packages/vue-nuxt` | `@jsonforms-studio/vue-nuxt` | Nuxt UI skin (Tailwind, exports `cn`) |
| `packages/vue-shadcn` | `@jsonforms-studio/vue-shadcn` | shadcn-vue skin skeleton (Tailwind, exports `cn`) |
| `packages/react-shadcn` | `@jsonforms-studio/react-shadcn` | React designer styled with plain CSS |
| `packages/jsonforms-nuxt` | `@jsonforms-studio/jsonforms-nuxt` | Optional Nuxt UI JSON Forms controls |
| `apps/docs` | `@jsonforms-studio/docs` | Starlight docs + per-framework demos |
| `apps/playground` | `@jsonforms-studio/playground` | Designer + JSON Forms consumer host |

See [ADR-0012](./docs/adr/0012-vue-uiless-and-ui-packages.md) and [ADR-0016](./docs/adr/0016-control-props-schema-adapter-split.md). There is no `@jsonforms-studio/preview-*` or `@jsonforms-studio/designer-nuxt-ui` package.

## Prerequisites

- Node.js ≥ 22.11（`@changesets/cli@3` / Nuxt playground；推荐 22.21+）
- [pnpm](https://pnpm.io/) 10.x

## Quick start (workspace)

```bash
pnpm install
pnpm --filter @jsonforms-studio/core build
pnpm --filter @jsonforms-studio/docs dev   # or: pnpm dev
```

Docs prefer **`http://127.0.0.1:4330`**.

```bash
pnpm --filter @jsonforms-studio/playground dev   # or: pnpm dev:playground
```

Playground: **`http://127.0.0.1:4340`** (file-ref + propsSchema options).

Other scripts:

```bash
pnpm build
pnpm typecheck
pnpm test
```

## Releasing packages

Versioning uses [Changesets](https://github.com/changesets/changesets). Scoped packages publish as **public** under npm org **`@jsonforms-studio`**.

**Prerequisite:** create / claim the npm organization [`@jsonforms-studio`](https://www.npmjs.com/org/create) before the first real publish. Configuring Changesets does **not** publish anything by itself. A public search for `scope:jsonforms-studio` may still be empty until that org exists and packages are published.

**Publishable:** `@jsonforms-studio/props-schema`, `@jsonforms-studio/core`, `@jsonforms-studio/vue`, `@jsonforms-studio/vue-nuxt`, `@jsonforms-studio/react-shadcn`, `@jsonforms-studio/jsonforms-nuxt`.

**Not published:** `@jsonforms-studio/docs`, `@jsonforms-studio/playground`, `@jsonforms-studio/vue-shadcn` (non-official skin; kept private / ignored).

```bash
pnpm changeset          # describe the change (pick packages + bump type)
pnpm version            # apply bumps + changelogs from pending changesets
pnpm release            # npm publish (requires npm login + @jsonforms-studio org access)
```

### CI (main)

`.github/workflows/release.yml` runs [`changesets/action@v2`](https://github.com/changesets/action) on pushes to `main`:

1. **Pending changesets** → open / update the Version Packages PR  
2. **No pending changesets** and versions need publishing → `pnpm ci:publish` (`build` publishable packages + `changeset publish`, then git tags)

**GitHub Environment:** the Release job uses environment **`publisher`** (create it under repo Settings → Environments; put `NPM_TOKEN` there or at repo level as your policy allows).

**Secret to configure:** `NPM_TOKEN` (npm automation token with publish access to the `@jsonforms-studio` org). `GITHUB_TOKEN` is provided by GitHub Actions for opening the version PR.

This Origin-hosted repo currently has **no GitHub mirror** and no other CI workflows; connect Depot CI (migrate into `.depot/workflows`) or a GitHub mirror before the Release workflow will actually run.

Designer packages (`core` / `vue` / `vue-nuxt` / `react-shadcn`) are **linked** so they share a version line when released together. Internal `workspace:` dependencies bump with **patch** when needed.

## Docs

- Tutorial path (in the docs site): Minimal → Left panel → Middle panel → Right panel
- [`docs/project-context.md`](./docs/project-context.md)
- [`docs/adr/`](./docs/adr/)
- [`docs/spec/`](./docs/spec/)
