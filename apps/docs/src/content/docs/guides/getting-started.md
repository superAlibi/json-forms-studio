---
title: Getting started
description: Install workspace packages and open the Starlight docs/demos app.
---

## Product boundary

**JSON Forms Studio packages only edit ui-schema** (bound to an existing json-schema). They do **not** ship product extras such as:

- JSON Forms form preview / runtime renderers inside designer skins
- Function / memory-bound control props via designer options

**Founding scope:** serializable `propsSchema` → `uiSchema.options` only (ADR-0016).

Demos may still **show** JSON Forms consumer preview. Tutorials for those live in docs and the **playground** — not shared Starlight chrome.

## Tutorial path (read in order)

1. [Minimal example](/guides/minimal-example/) — default shell, almost no customization  
2. [Left panel (palette)](/guides/palette-slots/) — child slots → whole panel  
3. [Middle panel (designArea)](/guides/design-area-slots/) — no children today → whole panel  
4. [Right panel (inspector)](/guides/inspector-slots/) — `general` / `options` / `rule` → whole; options + propsSchema  

## Monorepo layout

| Path | Package | Role |
| --- | --- | --- |
| `packages/props-schema` | `@jfs/props-schema` | **Primary product**: propsToSchema Vite tooling |
| `packages/core` | `@jfs/core` | Document model + `defineRender` |
| `packages/vue` | `@jfs/vue` | Headless Vue designer |
| `packages/vue-nuxt` | `@jfs/vue-nuxt` | Vue + Nuxt UI designer skin |
| `packages/vue-shadcn` | `@jfs/vue-shadcn` | Vue shadcn designer skin skeleton |
| `packages/react-shadcn` | `@jfs/react-shadcn` | React designer chrome |
| `packages/jsonforms-nuxt` | `@jfs/jsonforms-nuxt` | Optional JSON Forms UI library |
| `apps/docs` | `@jfs/docs` | Astro Starlight docs + demos |
| `apps/playground` | `@jfs/playground` | Designer + JSON Forms consumer host |

## Develop

```bash
pnpm install
pnpm --filter @jfs/core build
pnpm --filter @jfs/docs dev
```

Open `http://127.0.0.1:4330` (preferred local docs port).

```bash
pnpm --filter @jfs/playground dev
```

Open `http://127.0.0.1:4340` for file-ref + propsSchema options.

## Docs vs demos

- **Guides / reference** use the normal Starlight docs chrome (sidebar + TOC).
- **Designer demos** use an independent full-bleed app layout under `/demos/*` (no Starlight sidebar).
- **Preview** is nested inside each framework island or the playground — not the outer docs header.

## Locale (i18n)

Pass `locale` and optional `messages` on `DesignerShell`. Built-ins: `en`, `zh`. Guide: [Designer i18n](/guides/i18n/).
