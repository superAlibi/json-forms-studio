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
   - 目录 `packages/designer-vue` → 发布名 **`@jfs/designer-vue`**：**设计器 chrome 组件库**（导出 `DesignerShell` 等，无 App 入口），Vue 3 + Nuxt UI，依赖 `@jfs/core`；Preview **抽屉壳** + `#form-preview` slot；不依赖 React/Solid preview。
   - 目录 `apps/playground` → **`@jfs/playground`**：**唯一可运行 SPA**，组合 designer 组件 + 多框架预览。
   - 目录 `packages/preview-registry` → **`@jfs/preview-registry`**：框架无关的预览目标目录（framework × uiLibrary）。
   - 目录 `packages/preview-vue` / `preview-react` / `preview-solid` → **`@jfs/preview-vue`** / **`@jfs/preview-react`** / **`@jfs/preview-solid`**：各框架 JSON Forms 预览 mount（见 ADR-0007）。
   - 预留（不做设计器宿主）：`packages/designer-react` → 未来 `@jfs/designer-react` 等，仅复用 `@jfs/core` API，不共享 DOM/组件。
3. **组合应用**在 `apps/`：`apps/playground` → `@jfs/playground` 组合 designer chrome + 多框架预览（ADR-0007）。设计器包可保留 chrome-only 本地 smoke entry，但 **不是** 多框架预览宿主。
4. JSON Forms **多框架**运行时预览：库在 `@jfs/preview-*`；**加载与切换**只在 `apps/playground`。**禁止**把 React/Solid/`@jsonforms/react*` 拉进 `@jfs/core` 或 `@jfs/designer-vue`（ADR-0007）。
5. 公共配置（eslint/tsconfig/vitest）放在仓库根或 `tooling/`，各包通过 references / extends 复用。

## Consequences

- **正向**：模型与 UI 解耦；Vue 交付不阻塞未来 React；审计时可按包边界拆 PR；命名与 scope 已锁定便于脚手架。
- **代价**：需提前约定 `@jfs/core` 的纯 TS API（无 Vue ref / React state）；DnD 适配层按框架各写一层。
- **明确不做**：v1 不发布多框架**设计器**宿主；多框架仅限 **preview**（ADR-0007）；不把 Nuxt UI 类型泄漏进 `@jfs/core`；不复用 `json-schema-editor` 仓库。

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
- 2026-12-10：补充 `@jfs/preview-*` / registry；预览跨框架与设计器宿主解耦（见 ADR-0007）。
- 2026-12-10：启用 `apps/playground` 组合层；撤回「v1 不建 playground」——多框架预览不得耦合进库包。
