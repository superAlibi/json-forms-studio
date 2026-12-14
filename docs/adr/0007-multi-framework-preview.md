# ADR-0007：多框架表单预览边界

- Status: **Accepted**（修订：预览仅存在于 `apps/playground`）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

本仓库产品是 **ui-schema 设计器**。设计器包不应耦合 JSON Forms 运行时预览，否则会把 Vue/React/Solid renderer 矩阵拖进组件库边界。

同时，playground 作为 JSON Forms **消费方演示**，需要能切换框架与 UI 库，验证导出的 schema / ui-schema 可被真实 renderer 消费。

## Decision

1. **`@jsonforms-studio/vue-nuxt` 不交付表单预览**  
   - 无内置 Preview 抽屉、无 JSON Forms renderer 依赖。  
   - 仅提供可选 `#preview` 插槽，由宿主决定是否渲染预览。

2. **预览 / JSON Forms 只存在于文档教程与演示应用**  
   - 现为 **`apps/docs`（Astro Starlight）** 下的本地模块（`src/components/preview/`），挂载 Vue / React / Solid 并切换 UI 库。  
   - **不**创建 `@jsonforms-studio/preview-*`、**不**创建 `@jsonforms-studio/jsonforms-*` 发布包（产品面 = ui-schema 设计器 only；ADR-0012）。  
   - 仍不把预览或 JSON Forms 运行时绑进设计器 / `@jsonforms-studio/vue`。

3. **首批目标矩阵（demos）**  
   - Vue：vanilla + vuetify  
   - React：vanilla + material  
   - Solid：vanilla（基于 `@jsonforms/core` 的轻量挂载）

4. **可运行入口**  
   - Starlight demos 页面挂载设计器与预览岛；`DesignerShell` 仍可提供可选 `#preview` 插槽供宿主嵌入。

## Consequences

- 包图：`@jsonforms-studio/core` + `@jsonforms-studio/vue-nuxt` + `@jsonforms-studio/react-shadcn` + `apps/docs`。  
- docs 会引入 JSON Forms / React / Solid / Vuetify / MUI 等依赖；设计器包保持精简。  
- 产品文档需区分「设计器能力」与「demos 演示能力」。

## Alternatives considered

| 方案 | 结论 |
| --- | --- |
| `@jsonforms-studio/preview-*` 包 | **否决**（当前）— 增加包边界与发布面；预览属 playground 本地即可 |
| 产品内嵌预览 | **否决** — 设计器职责止于 ui-schema |
| 完全无预览 | **否决** — playground 需要消费方验证 |

## Changelog

- 2026-12-10：曾 Accepted（chrome/preview 分离、`@jsonforms-studio/preview-*`）。  
- 2026-12-10：曾 Superseded / Rejected（否决产品内预览）。  
- 2026-12-10：**Accepted（修订）** — 产品/设计器包仍无预览；预览仅在 demos 本地实现，不重建 `@jsonforms-studio/preview-*`。  
- 2026-12-10：demos 宿主改为 `apps/docs`（Starlight）。
- 2026-12-10：曾短暂允许 `@jsonforms-studio/jsonforms-*`；同日用户否决 — 产品不涵盖 JSON Forms；仅 demos/tutorials 本地（ADR-0012）。
