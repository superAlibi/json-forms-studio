# JSON Forms UI Schema Designer — 项目上下文

> Project: jamie jojo / json-forms-designer  
> 仓库名：**json-forms-studio**（npm scope：**`@jsonforms-studio`**）  
> 更新：2026-12-14（Asia/Shanghai）  
> 阶段：ui-schema 设计器 v1（Starlight 文档站 + defineRender + propsSchema 工具）

## 一句话目标

为 [JSON Forms](https://jsonforms.io/) 构建可拖拽编辑的 **ui-schema designer**，支持多步骤表单；以 ADR/Spec 为门禁，monorepo（`@jsonforms-studio/core` + `@jsonforms-studio/vue` + `@jsonforms-studio/vue-nuxt` / `@jsonforms-studio/vue-shadcn` + `@jsonforms-studio/react-shadcn` + **`@jsonforms-studio/props-schema`（主产品工具）** + 可选 `@jsonforms-studio/jsonforms-nuxt` + `apps/docs` / `apps/playground`）。设计器包**不**内置表单预览；JSON Forms companion 与设计器分离。**立项范围：** 控件配置仅可序列化 props → `uiSchema.options`，不支持 function props。

## 稳定目标

- 设计器编辑的是 **ui-schema**（及绑定到既有 **json-schema** 属性的引用），不是从零生成任意业务表单引擎。
- **多步骤**：每个步骤对应独立 panel / 独立 ui-schema 片段。
- **拖拽**：属性调色板（容器 + json-schema 属性树）拖入当前步骤 panel。
- **可审计实现**：重大实现以 ADR + Spec 为门禁；文档先于脚手架与业务代码。
- **Monorepo**：共享核心模型，框架 UI 包可分阶段扩展（v1 Vue 设计器组件，后续 React 等）。

## 工程约束

| 项 | 约定 |
| --- | --- |
| 仓库 | **`json-forms-studio`**（**不是** `json-schema-editor`） |
| npm scope | **`@jsonforms-studio`** → `props-schema`（工具）、`core`、`vue`、`vue-nuxt`、`vue-shadcn`、`react-shadcn`、`jsonforms-nuxt`（表单 UI 库）、`docs`、`playground` |
| 包管理 / 语言 | **pnpm** workspaces + **TypeScript**（ADR-0001，**Accepted**） |
| v1 chrome | **Vue 3** headless `@jsonforms-studio/vue` + **Nuxt UI** `@jsonforms-studio/vue-nuxt`（Tailwind + `cn`）；shadcn 骨架 `@jsonforms-studio/vue-shadcn`；**React** `@jsonforms-studio/react-shadcn`；表单 UI 库 `@jsonforms-studio/jsonforms-nuxt` |
| 可运行应用 | **`apps/docs`** Astro Starlight（文档 + demos） |
| 表单预览 | 设计器包**不提供**；嵌套在 Vue/React demo island（ADR-0007） |
| 扩展 | **`defineRender`** 嵌套槽（ADR-0008/0013/0014）：palette→container/property；`designArea` 无子槽；inspector→general/options/rule；父覆盖则子失效；options 可带 `propsSchema` |
| 产品边界 | 包只编辑 **ui-schema**；JSON Forms 自定义 renderer 仅 demos/docs/playground；props 仅可序列化 |
| 文档位置 | Project Library `docs/` 与仓库 `docs/` 同步镜像 |

## 交互模型摘要（不可轻易改动）

详见 Spec 与 ADR-0002〜0004。要点：

1. **步骤 chrome**：默认 **Tabs**；每个 Tab = 一步 = 一个独立 panel / ui-schema。Tags 为文档化备选（v1 不实现）。
2. **布局 chrome**：左调色板（Containers + 属性树）；中 Tabs + panel；右选中节点检查器；通过 **Export** 产出文档 / JSON Forms bundle。
3. **Panel**：根表面；方向 horizontal | vertical，**默认 vertical**。
4. **嵌套**：`VerticalLayout`、`HorizontalLayout` 与 `Group` 可以嵌套。深度达到 4 时警告设计不够合理，且不阻止编辑。

## 决策状态一览

| ID | 主题 | 状态 |
| --- | --- | --- |
| [ADR-0001](./adr/0001-monorepo-and-package-boundaries.md) | Monorepo、`@jsonforms-studio` 包边界、pnpm+TS | **Accepted** |
| [ADR-0002](./adr/0002-step-model-tabs.md) | 步骤模型（Tabs → per-step ui-schema） | **Accepted** |
| [ADR-0003](./adr/0003-panel-composition-nesting.md) | Panel 组合与布局嵌套 | **Accepted** |
| [ADR-0004](./adr/0004-dnd-property-palette.md) | DnD 属性调色板与 schema 绑定 | **Accepted** |
| [ADR-0005](./adr/0005-designer-document-serialization.md) | 设计器文档状态与序列化 | **Accepted** |
| [ADR-0006](./adr/0006-vue-nuxt-ui-host.md) | v1 宿主：Vue + Nuxt UI + Vite SPA | **Accepted** |
| [ADR-0007](./adr/0007-multi-framework-preview.md) | 预览边界（仅 demos） | **Accepted**（修订） |
| [ADR-0008](./adr/0008-define-render-slots.md) | `defineRender` 三栏槽位 | **Accepted** |
| [ADR-0009](./adr/0009-array-detail-canvas-editing.md) | Array `options.detail` 画布可编辑 | **Accepted** |
| [ADR-0010](./adr/0010-inspector-property-groups.md) | Inspector：scalars 置顶；options/rule 可折叠高级组 | **Accepted** |
| [ADR-0011](./adr/0011-designer-i18n.md) | Designer i18n：locale + messages 外部注入（对齐 jse） | **Accepted** |
| [ADR-0012](./adr/0012-vue-uiless-and-ui-packages.md) | Vue uiless `@jsonforms-studio/vue` + 皮肤包（Tailwind/`cn`）；不发布 JSON Forms 适配包 | **Accepted** |
| [ADR-0013](./adr/0013-define-render-selection-context.md) | defineRender 选中上下文：uiSchema + resolved jsonSchema；options/rule 槽 | **Accepted** |
| [ADR-0014](./adr/0014-nested-panel-slots.md) | 嵌套面板槽：palette/inspector 子槽；父覆盖则子失效 | **Accepted** |
| [ADR-0015](./adr/0015-file-ref-nuxt-ui-playground.md) | file-ref 链路：设计器 options → playground Nuxt UI JSON Forms | **Accepted** |
| [ADR-0016](./adr/0016-control-props-schema-adapter-split.md) | 主产品：`propsSchema` 构建插件；立项范围不含函数 props；控件与 jsonforms-* 为可选配套 / demo | **Accepted** |

### Changelog（决策）

- 2026-12-10：确认仓库名 `json-forms-studio`、scope `@jsonforms-studio`；Vue/Nuxt UI Accepted。
- 2026-12-10：脚手架前将 Tabs、单层嵌套、pnpm+TS、Vite SPA、序列化等 v1 默认全部标为 **Accepted**。
- 2026-12-10：ADR-0007 经产品内预览否决后修订为：设计器无预览；playground 可本地多框架预览；不发 `@jsonforms-studio/preview-*`。
- 2026-12-11：ADR-0003 修订为允许布局嵌套；深度 4 起警告，不阻止编辑。

## 非目标（v1）

- 不实现完整 json-schema 可视化编辑器（属性树来自既有 schema）。
- 不在 v1 交付 React / Angular / Solid **设计器**包。
- **不在设计器皮肤包提供表单预览**；不发布 `@jsonforms-studio/preview-*`。
- 过深嵌套以警告提示设计不够合理，不作为技术拒绝。
- 不与 `json-schema-editor` 仓库混用。
- 不以 Nuxt UI 作为 JSON Forms renderer。

## 相关文档

- Spec：[`docs/spec/ui-schema-designer.md`](./spec/ui-schema-designer.md)
- Plan：[`plans/ui-schema-designer.plan.md`](../plans/ui-schema-designer.plan.md)
- Kickoff：`internal/kickoff-requirements.md`
