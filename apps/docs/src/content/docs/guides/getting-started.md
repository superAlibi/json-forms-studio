---
title: Getting started
description: Install workspace packages and open the Starlight docs/demos app.
---

## Product boundary

**JSON Forms Studio packages only edit ui-schema** (bound to an existing json-schema). They do **not** ship product extras such as:

- JSON Forms form preview / runtime renderers
- Custom JSON Forms control renderers as package features
- A general-purpose form builder beyond ui-schema

Demos may still **show** JSON Forms consumer preview and custom renderer extras. Tutorials for those live in docs (see [Custom JSON Forms renderers](/guides/custom-json-forms-renderers/)) — they are not part of the designer skin packages.

## Monorepo layout

| Path | Package | Role |
| --- | --- | --- |
| `packages/core` | `@jfs/core` | Document model + `defineRender` |
| `packages/vue` | `@jfs/vue` | Headless Vue designer |
| `packages/vue-nuxt` | `@jfs/vue-nuxt` | Vue + Nuxt UI designer skin |
| `packages/react-shadcn` | `@jfs/react-shadcn` | React designer chrome |
| `packages/jsonforms-nuxt` | `@jfs/jsonforms-nuxt` | Optional JSON Forms UI library |
| `packages/props-schema` | `@jfs/props-schema` | propsToSchema Vite tooling |
| `apps/docs` | `@jfs/docs` | Astro Starlight docs + demos |

## Develop

```bash
pnpm install
pnpm --filter @jfs/core build
pnpm --filter @jfs/docs dev
```

Open `http://127.0.0.1:4330` (preferred local docs port).

The file-ref → Nuxt UI JSON Forms chain runs in the standalone playground, not in Astro islands:

```bash
pnpm --filter @jfs/playground dev
```

Open `http://127.0.0.1:4340`. Designer packages still only edit ui-schema; this playground hosts the JSON Forms consumer.

## Docs vs demos

- **Guides / reference** use the normal Starlight docs chrome (sidebar + TOC).
- **Designer demos** use an independent full-bleed app layout under `/demos/*` (no Starlight sidebar).
- Shared demo chrome links **Vue** and **React** only. **Preview** is nested inside each framework island (not the outer header).

## Demo set

| Route | What it shows |
| --- | --- |
| [`/demos/vue-designer/`](/demos/vue-designer/) | Default **minimal** Vue shell |
| [`/demos/vue-designer/custom-left/`](/demos/vue-designer/custom-left/) | Custom left via `defineRender` / `isSlot("palette")` |
| [`/demos/vue-designer/custom-right/`](/demos/vue-designer/custom-right/) | Custom right via `defineRender` / `isSlot("inspector")` |
| [`/demos/vue-designer/preview/`](/demos/vue-designer/preview/) | Preview nested in the Vue island |
| [`/demos/vue-designer/i18n/`](/demos/vue-designer/i18n/) | Switch `locale` / `messages` on `DesignerShell` |
| [`/demos/react-designer/`](/demos/react-designer/) | Default **minimal** React shell |
| [`/demos/react-designer/custom-left/`](/demos/react-designer/custom-left/) | Custom left via `defineRender` / `isSlot("palette")` |
| [`/demos/react-designer/custom-right/`](/demos/react-designer/custom-right/) | Custom right via `defineRender` / `isSlot("inspector")` |
| [`/demos/react-designer/preview/`](/demos/react-designer/preview/) | Preview nested in the React island |
| [`/demos/react-designer/i18n/`](/demos/react-designer/i18n/) | Switch `locale` / `messages` on `DesignerShell` |

## Boundaries

- Designer packages **do not** ship JSON Forms form preview.
- `DesignerShell` is **palette / canvas / inspector** only — Sample schema / Import / Export live in the **demo app shell** outside the package component.
- Customize palette / design area / inspector (and granular `options`/`rule`) via `defineRender` (see [defineRender](/guides/define-render/)).
- Left slot props include original document `jsonSchema`, `containers`, and `dnd` guidance.
- Right / selection-scoped slots include `uiSchema` + resolved `jsonSchema`, plus `selectionHierarchy` / `selectionType` / `availablePropertiesSchema`.
- Hosts may pass controlled `document` / `v-model:document` so app chrome can load schemas and export.

## Locale (i18n)

Designer chrome / Inspector labels are localized like json-schema-editor: pass `locale` and optional `messages` on `DesignerShell` (or provide a resolved catalog). Built-ins: `en`, `zh`.

Concrete demo: [Vue · i18n](/demos/vue-designer/i18n/) · [React · i18n](/demos/react-designer/i18n/). Guide: [Designer i18n](/guides/i18n/). Spec / ADR in the repo (`docs/specs/i18n.md`, `docs/adr/0011-designer-i18n.md`).

```vue
<DesignerShell locale="zh" :messages="{ inspectorTitle: '属性面板' }" />
```

```tsx
<DesignerShell locale="zh" messages={{ inspectorTitle: "属性面板" }} />
```
