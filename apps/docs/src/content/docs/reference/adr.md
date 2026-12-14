---
title: ADR index
description: Architecture decision records (Chinese) live in the repo docs/adr tree.
---

Authoritative ADR markdown is mirrored in the repository:

- [ADR-0001](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0001-monorepo-and-package-boundaries.md) — monorepo boundaries
- [ADR-0006](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0006-vue-nuxt-ui-host.md) — Vue + Nuxt UI
- [ADR-0007](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0007-multi-framework-preview.md) — preview only in demos
- [ADR-0008](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0008-define-render-slots.md) — `defineRender` slots
- [ADR-0009](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0009-array-detail-canvas-editing.md) — array `options.detail` canvas editing
- [ADR-0010](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0010-inspector-property-groups.md) — Inspector scalars-first + `options`/`rule` groups
- [ADR-0011](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0011-designer-i18n.md) — designer i18n (`locale` / `messages`)
- [ADR-0012](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0012-vue-uiless-and-ui-packages.md) — Vue uiless `@jfs/vue` + Tailwind/`cn` skins (no JSON Forms product packages)
- [ADR-0013](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0013-define-render-selection-context.md) — selection context `uiSchema` + resolved `jsonSchema`
- [ADR-0014](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0014-nested-panel-slots.md) — nested panel slots (parent override deactivates children)
- [ADR-0015](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0015-file-ref-nuxt-ui-playground.md) — file-ref string fields from designer options to Nuxt UI JSON Forms in the standalone playground
- [ADR-0016](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0016-control-props-schema-adapter-split.md) — primary product is propsSchema Vite tooling; founding scope excludes function props; jsonforms-* optional companion
- [i18n spec](https://github.com/matrix2026/json-forms-studio/blob/main/docs/specs/i18n.md) — host locale injection contract
- [propsSchema tooling spec](https://github.com/matrix2026/json-forms-studio/blob/main/docs/spec/control-props-schema-adapter.md) — Vite plugin → consumer controls → optional companion → `defineOptionsRender` → `uiSchema.options`
- [nested slots spec](https://github.com/matrix2026/json-forms-studio/blob/main/docs/spec/define-render-nested-slots.md) — parent override deactivates children; `designArea` has no children today
- [selection context spec](https://github.com/matrix2026/json-forms-studio/blob/main/docs/spec/define-render-selection-context.md) — `uiSchema` + resolved `jsonSchema`; `OptionsSlotProps.propsSchema`

This Starlight app may later embed ADR bodies via content collections without changing the package layout.
