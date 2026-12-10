# JSON Forms UI Schema Designer — 项目上下文

> Project: jamie jojo / json-forms-designer  
> 仓库名：**json-forms-studio**（npm scope：**`@jfs`**）  
> 更新：2026-12-10（Asia/Shanghai）  
> 阶段：设计器 v1 + 多框架预览拆分（docs 镜像进 `json-forms-studio` 仓库）

## 一句话目标

为 [JSON Forms](https://jsonforms.io/) 构建可拖拽编辑的 **ui-schema designer**，支持多步骤表单；以 ADR/Spec 为门禁，monorepo（`@jfs/core` + `@jfs/designer-vue` + `@jfs/preview-*`）；**跨框架优先落在预览 runtime**，设计器宿主仍为 Vue。

## 稳定目标

- 设计器编辑的是 **ui-schema**（及绑定到既有 **json-schema** 属性的引用），不是从零生成任意业务表单引擎。
- **多步骤**：每个步骤对应独立 panel / 独立 ui-schema 片段。
- **拖拽**：右侧属性调色板（容器 + json-schema 属性树）拖入当前步骤 panel。
- **可审计实现**：重大实现以 ADR + Spec 为门禁；文档先于脚手架与业务代码。
- **Monorepo**：共享核心模型，框架 UI 包可分阶段扩展（v1 Vue，后续 React 等）。

## 工程约束

| 项 | 约定 |
| --- | --- |
| 仓库 | **`json-forms-studio`**（Origin draft 可 publish 为此名；**不是** `json-schema-editor`） |
| npm scope | **`@jfs`** → `@jfs/core`、`@jfs/designer-vue`、`@jfs/preview-*`、`@jfs/playground` |
| 包管理 / 语言 | **pnpm** workspaces + **TypeScript**（ADR-0001，**Accepted**） |
| v1 chrome | **Vue 3** + **Nuxt UI** 组件库 `@jfs/designer-vue`（ADR-0006；无 App 入口） |
| 可运行应用 | **`apps/playground`** 组合 `DesignerShell` + 多框架预览（ADR-0007） |
| 表单预览 | 库：`@jfs/preview-*`；切换/加载只在 playground，不进 designer 包 |
| 后续框架 | 多框架**设计器**宿主仍后续；预览已跨框架 |
| 文档位置 | Project Library `docs/` 与仓库 `docs/` 同步镜像（ADR/Spec/`project-context`） |

## 交互模型摘要（不可轻易改动）

详见 Spec 与 ADR-0002〜0004。要点：

1. **步骤 chrome**：默认 **Tabs**；每个 Tab = 一步 = 一个独立 panel / ui-schema。Tags 为文档化备选（v1 不实现）。
2. **布局 chrome**：左调色板（Containers + 属性树）；中 Tabs + panel；右选中节点检查器；底抽屉：ui-schema JSON + 可切换框架/UI 库的 JSON Forms 预览。
3. **Panel**：根表面；方向 horizontal | vertical，**默认 vertical**。
4. **嵌套**：除 panel 根容器外，内部**最多一层** grouping container（禁止深层嵌套）。

## 决策状态一览

| ID | 主题 | 状态 |
| --- | --- | --- |
| [ADR-0001](./adr/0001-monorepo-and-package-boundaries.md) | Monorepo、`@jfs` 包边界、pnpm+TS | **Accepted** |
| [ADR-0002](./adr/0002-step-model-tabs.md) | 步骤模型（Tabs → per-step ui-schema） | **Accepted** |
| [ADR-0003](./adr/0003-panel-composition-nesting.md) | Panel 组合与单层容器嵌套 | **Accepted** |
| [ADR-0004](./adr/0004-dnd-property-palette.md) | DnD 属性调色板与 schema 绑定 | **Accepted** |
| [ADR-0005](./adr/0005-designer-document-serialization.md) | 设计器文档状态与序列化 | **Accepted** |
| [ADR-0006](./adr/0006-vue-nuxt-ui-host.md) | v1 宿主：Vue + Nuxt UI + Vite SPA | **Accepted** |
| [ADR-0007](./adr/0007-multi-framework-preview.md) | 设计器 chrome vs 多框架预览 runtime | **Accepted** |

### Changelog（决策）

- 2026-12-10：确认仓库名 `json-forms-studio`、scope `@jfs`；Vue/Nuxt UI Accepted。
- 2026-12-10：脚手架前将 Tabs、单层嵌套、pnpm+TS、Vite SPA、序列化等 v1 默认全部标为 **Accepted**。
- 2026-12-10：脚手架启动；命名 `json-forms-studio` / `@jfs/*` 已写入仓库 `docs/` 镜像。
- 2026-12-10：Accepted ADR-0007；预览支持 Vue/React/Solid 及首批 UI 库切换。
- 2026-12-10：多框架预览组合层定为 `apps/playground`；designer 包仅 slot，不耦合 React/Solid。

## 非目标（v1）

- 不实现完整 json-schema 可视化编辑器（属性树来自既有 schema）。
- 不在 v1 交付 React / Angular / Solid **设计器**包（预览跨框架除外）。
- 不以深层嵌套布局为目标；复杂表单通过多步骤拆分。
- 不与 `json-schema-editor` 仓库混用。
- 不以 Nuxt UI 作为 JSON Forms renderer。

## 相关文档

- Spec：[`docs/spec/ui-schema-designer.md`](./spec/ui-schema-designer.md)
- Plan：[`plans/ui-schema-designer.plan.md`](../plans/ui-schema-designer.plan.md)
- Kickoff：`internal/kickoff-requirements.md`
