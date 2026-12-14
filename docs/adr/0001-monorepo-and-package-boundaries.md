# ADR-0001：Monorepo 边界与跨框架策略

- Status: **Accepted**（用户确认命名 + v1 默认，2026-12-10）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

设计器需要可维护的 ui-schema 模型与 DnD 状态，并在未来支持多个宿主框架（Vue 先行，React 等随后）。若把模型写死在单一框架包内，后续移植成本高。工程上要求 monorepo；仓库正式名为 **`json-forms-studio`**（不是 `json-schema-editor`），npm scope 为 **`@jfs`**。

## Decision

1. 使用 **pnpm workspaces + TypeScript** monorepo（仓库：`json-forms-studio`）。
2. 包边界与 npm 名：
   - 目录 `packages/core` → 发布名 **`@jfs/core`**：框架无关的 designer document 模型、步骤/panel 结构、DnD 约束校验、序列化/反序列化、与 JSON Forms ui-schema 的映射。
   - 目录 `packages/vue` → 发布名 **`@jfs/vue`**：**headless（uiless）Vue 设计器核心**（状态 / 槽位 / DnD / i18n），无 UI 库依赖（ADR-0012）。
   - 目录 `packages/vue-nuxt-ui` / `packages/vue-shadcn` → **`@jfs/vue-nuxt-ui`** / **`@jfs/vue-shadcn`**：Vue chrome 皮肤；**Tailwind CSS** + 导出 **`cn`**（clsx + tailwind-merge）。
   - 目录 `packages/designer-nuxt-ui` → 发布名 **`@jfs/designer-nuxt-ui`**：**兼容再导出** → `@jfs/vue-nuxt-ui`（历史 import 路径）。
   - 目录 `packages/designer-react-css` → 发布名 **`@jfs/designer-react-css`**：**React 设计器组件库**，复用 `@jfs/core` 槽位契约。
   - 目录 `apps/docs` → **`@jfs/docs`**：**Astro Starlight** 文档站 + 分框架 demos / 表单预览岛（ADR-0007）。
3. **不**发布 `@jfs/preview-*`、**不**发布 `@jfs/jsonforms-*`；**不**在设计器 / `@jfs/vue` 内置表单预览或 JSON Forms 运行时。JSON Forms 仅 `apps/docs` 教程/demo 本地依赖（ADR-0007 + ADR-0012）。
4. 公共配置（eslint/tsconfig/vitest）放在仓库根或 `tooling/`，各包通过 references / extends 复用。

## Consequences

- **正向**：模型与 UI 解耦；Vue 交付不阻塞未来 React；审计时可按包边界拆 PR；命名与 scope 已锁定便于脚手架。
- **代价**：需提前约定 `@jfs/core` 的纯 TS API（无 Vue ref / React state）；DnD 适配层按框架各写一层。
- **明确不做**：不把 Nuxt UI 类型泄漏进 `@jfs/core`；不复用 `json-schema-editor` 仓库；**不**在设计器包内做表单预览；**不**以 `@jfs/preview-*` 发包。

## Alternatives considered

| 方案 | 为何不选 |
| --- | --- |
| 单一 Vue 仓库，日后再拆 | 与「未来多框架包」目标冲突，拆分债务更大 |
| Nx/Turborepo 重型编排 | pnpm workspaces 足够；若构建变复杂可再升 |
| 先做 React 包 | v1 宿主为 Vue（见 ADR-0006） |
| 与 `json-schema-editor` 同仓 | 用户明确否决 |

## Changelog

- 2026-12-10：Accepted；锁定 `json-forms-studio`、`@jfs/core`、`@jfs/designer-vue`、pnpm+TS、`packages/` 布局。
- 2026-12-10：脚手架按本 ADR 落地；仓库 `docs/adr/` 同步本文件。
- 2026-12-10：曾补充 `@jfs/preview-*`；同日撤回产品内预览包。  
- 2026-12-10：明确 playground 可承载本地预览演示；设计器包仍无预览（ADR-0007 修订）。
- 2026-12-10：新增 `@jfs/designer-react`；可运行宿主改为 `apps/docs`（Starlight）；引入 ADR-0008 `defineRender`。
- 2026-12-10：ADR-0012 — 拆出 `@jfs/vue` / chrome 皮肤；`designer-vue` 变为兼容层；**不**发布 `@jfs/jsonforms-*`。
- 2026-12-11：`@jfs/designer-vue` 更名为 `@jfs/designer-nuxt-ui`；`@jfs/designer-react` 更名为 `@jfs/designer-react-css`（React chrome 使用原生元素 + 自带 CSS，无组件库）。包仍各自独立，不引入 subpath exports。`@jfs/vue` 仍为 headless 层；`@jfs/jsonforms-nuxt-ui` 保持独立。
- 2026-12-14：[ADR-0016](./0016-control-props-schema-adapter-split.md) — 新增 `@jfs/props-schema`、`@jfs/control-file-ref-nuxt-ui`；`@jfs/jsonforms-nuxt-ui` 明确为适配层（tester），与设计器包继续分离。
