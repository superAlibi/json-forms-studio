# ADR-0007：多框架表单预览边界

- Status: **Superseded / Rejected**（用户 2026-12-10 澄清：本产品**不提供**表单预览）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

曾规划将设计器 chrome 与 JSON Forms 实时预览解耦，并支持 Vue / React / Solid 及多种 UI renderer；为此引入 `@jfs/preview-*` 与 `apps/playground` 组合层。

用户随后明确：

> 本仓库是 **ui-schema 设计器**，不提供预览；预览属于 **JSON Forms 消费层**。

因此「产品内多框架预览」不再是目标。

## Decision

1. **本产品不交付表单预览 UI**（无 Preview 抽屉、无 Form preview、无框架/UI 库切换）。  
2. 设计器职责止于：编辑 / 校验 / 序列化 **ui-schema**（及绑定既有 json-schema），并通过 Export 产出给 JSON Forms 使用。  
3. **删除** `@jfs/preview-registry` / `@jfs/preview-vue` / `@jfs/preview-react` / `@jfs/preview-solid` 及一切产品内 preview mount。  
4. **`apps/playground` 保留**，但仅作为挂载 `@jfs/designer-vue`（`DesignerShell`）的可运行 SPA，不再承担预览组合。  
5. `@jfs/designer-vue` 保持**组件库**（无 App 入口）。

## Consequences

- 包图收敛为 `core` + `designer-vue` + `apps/playground`。  
- 跨框架渲染由下游 JSON Forms 应用自行负责；本仓库不维护 renderer 演示矩阵。  
- 早期基于本 ADR Accepted 文稿实现的 preview 包与接线已从仓库移除。

## Alternatives considered

| 方案 | 结论 |
| --- | --- |
| 预览留在 playground / Astro | **否决** — 产品不提供预览 |
| 仅保留 UI Schema JSON 抽屉 | 不需要单独 Preview 面；Export 已覆盖产出 |

## Changelog

- 2026-12-10：曾 Accepted（chrome/preview 分离、`@jfs/preview-*`、apps 组合层）。  
- 2026-12-10：**Superseded / Rejected** — 用户否决产品内预览；移除 preview 包与 UI。
