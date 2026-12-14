---
title: ADR 索引
description: 架构决策记录（中文）位于仓库 docs/adr 树。
---

权威 ADR markdown 镜像在仓库中：

- [ADR-0001](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0001-monorepo-and-package-boundaries.md) — monorepo 边界
- [ADR-0006](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0006-vue-nuxt-ui-host.md) — Vue + Nuxt UI
- [ADR-0007](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0007-multi-framework-preview.md) — 预览仅在 demos
- [ADR-0008](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0008-define-render-slots.md) — `defineRender` 槽位
- [ADR-0009](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0009-array-detail-canvas-editing.md) — array `options.detail` 画布编辑
- [ADR-0010](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0010-inspector-property-groups.md) — Inspector 标量优先 + `options`/`rule` 组
- [ADR-0011](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0011-designer-i18n.md) — 设计器 i18n（`locale` / `messages`）
- [ADR-0012](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0012-vue-uiless-and-ui-packages.md) — Vue uiless `@jsonforms-studio/vue` + Tailwind/`cn` 皮肤
- [ADR-0013](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0013-define-render-selection-context.md) — 选中上下文 `uiSchema` + 解析后的 `jsonSchema`
- [ADR-0014](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0014-nested-panel-slots.md) — 嵌套面板槽（覆盖父则子失效）
- [ADR-0015](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0015-file-ref-nuxt-ui-playground.md) — file-ref：设计器 options → playground Nuxt UI JSON Forms
- [ADR-0016](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0016-control-props-schema-adapter-split.md) — 主产品 propsSchema Vite 工具；立项范围不含函数 props；jsonforms-* 可选 companion
- [i18n spec](https://github.com/matrix2026/json-forms-studio/blob/main/docs/specs/i18n.md) — 宿主 locale 注入契约
- [propsSchema 工具 spec](https://github.com/matrix2026/json-forms-studio/blob/main/docs/spec/control-props-schema-adapter.md) — Vite 插件 → 消费方控件 → 可选 companion → `defineOptionsRender` → `uiSchema.options`
- [嵌套槽 spec](https://github.com/matrix2026/json-forms-studio/blob/main/docs/spec/define-render-nested-slots.md) — 覆盖父则子失效；`designArea` 当前无子槽
- [选中上下文 spec](https://github.com/matrix2026/json-forms-studio/blob/main/docs/spec/define-render-selection-context.md) — `uiSchema` + 解析后的 `jsonSchema`；`OptionsSlotProps.propsSchema`

本 Starlight 应用后续可通过 content collections 嵌入 ADR 正文，而无需改包布局。
