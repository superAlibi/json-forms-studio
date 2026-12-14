# ADR-0001：Monorepo 边界与跨框架策略

- Status: **Accepted**（用户确认命名 + v1 默认，2026-12-10）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

设计器需要可维护的 ui-schema 模型与 DnD 状态，并在未来支持多个宿主框架（Vue 先行，React 等随后）。若把模型写死在单一框架包内，后续移植成本高。工程上要求 monorepo；仓库正式名为 **`json-forms-studio`**（不是 `json-schema-editor`），npm scope 为 **`@jsonforms-studio`**。

## Decision

1. 使用 **pnpm workspaces + TypeScript** monorepo（仓库：`json-forms-studio`）。
2. 包边界与 npm 名：
   - 目录 `packages/core` → **`@jsonforms-studio/core`**：框架无关 designer document 模型。
   - 目录 `packages/vue` → **`@jsonforms-studio/vue`**：headless Vue 设计器核心（ADR-0012）。
   - 目录 `packages/vue-nuxt` / `packages/vue-shadcn` → **`@jsonforms-studio/vue-nuxt`** / **`@jsonforms-studio/vue-shadcn`**：Vue chrome 皮肤（Tailwind + `cn`）。
   - 目录 `packages/react-shadcn` → **`@jsonforms-studio/react-shadcn`**：React 设计器 chrome。
   - 目录 `packages/jsonforms-nuxt` → **`@jsonforms-studio/jsonforms-nuxt`**：可选 JSON Forms UI 组件库（ADR-0016）。
   - 目录 `packages/props-schema` → **`@jsonforms-studio/props-schema`**：propsToSchema 构建工具（ADR-0016）。
   - 目录 `apps/docs` → **`@jsonforms-studio/docs`**：Astro Starlight 文档 + demos。
3. **不**发布 `@jsonforms-studio/preview-*`；**不**在设计器包内置表单预览。可选 companion `@jsonforms-studio/jsonforms-nuxt` 与设计器分离（ADR-0016）。**不**保留 `@jsonforms-studio/designer-nuxt-ui` 兼容再导出。
4. 公共配置（eslint/tsconfig/vitest）放在仓库根或 `tooling/`，各包通过 references / extends 复用。

## Consequences

- **正向**：模型与 UI 解耦；Vue 交付不阻塞未来 React；审计时可按包边界拆 PR；命名与 scope 已锁定便于脚手架。
- **代价**：需提前约定 `@jsonforms-studio/core` 的纯 TS API（无 Vue ref / React state）；DnD 适配层按框架各写一层。
- **明确不做**：不把 Nuxt UI 类型泄漏进 `@jsonforms-studio/core`；不复用 `json-schema-editor` 仓库；**不**在设计器包内做表单预览；**不**以 `@jsonforms-studio/preview-*` 发包。

## Alternatives considered

| 方案 | 为何不选 |
| --- | --- |
| 单一 Vue 仓库，日后再拆 | 与「未来多框架包」目标冲突，拆分债务更大 |
| Nx/Turborepo 重型编排 | pnpm workspaces 足够；若构建变复杂可再升 |
| 先做 React 包 | v1 宿主为 Vue（见 ADR-0006） |
| 与 `json-schema-editor` 同仓 | 用户明确否决 |

## Changelog

- 2026-12-10：Accepted；锁定 `json-forms-studio`、`@jsonforms-studio/core`、`@jsonforms-studio/designer-vue`、pnpm+TS、`packages/` 布局。
- 2026-12-10：脚手架按本 ADR 落地；仓库 `docs/adr/` 同步本文件。
- 2026-12-10：曾补充 `@jsonforms-studio/preview-*`；同日撤回产品内预览包。  
- 2026-12-10：明确 playground 可承载本地预览演示；设计器包仍无预览（ADR-0007 修订）。
- 2026-12-10：新增 `@jsonforms-studio/designer-react`；可运行宿主改为 `apps/docs`（Starlight）；引入 ADR-0008 `defineRender`。
- 2026-12-10：ADR-0012 — 拆出 `@jsonforms-studio/vue` / chrome 皮肤；`designer-vue` 变为兼容层；**不**发布 `@jsonforms-studio/jsonforms-*`。
- 2026-12-11：`@jsonforms-studio/designer-vue` 更名为 `@jsonforms-studio/vue-nuxt`；`@jsonforms-studio/designer-react` 更名为 `@jsonforms-studio/react-shadcn`（React chrome 使用原生元素 + 自带 CSS，无组件库）。包仍各自独立，不引入 subpath exports。`@jsonforms-studio/vue` 仍为 headless 层；`@jsonforms-studio/jsonforms-nuxt` 保持独立。
- 2026-12-14：[ADR-0016](./0016-control-props-schema-adapter-split.md) — `@jsonforms-studio/props-schema` + `@jsonforms-studio/jsonforms-nuxt`；包改名 `vue-nuxt` / `react-shadcn`；删除 `designer-nuxt-ui`。
