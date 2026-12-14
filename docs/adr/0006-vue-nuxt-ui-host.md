# ADR-0006：v1 宿主框架 Vue + Nuxt UI

- Status: **Accepted**（用户确认 2026-12-10；Vite SPA 同日锁定为 v1 默认）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

跨框架 monorepo 仍是长期目标，但 v1 必须选定一个可交付的设计器宿主与组件库。用户确认：**第一宿主为 Vue**，设计器 chrome 优先 **Nuxt UI**。早期口头/草稿中的「React first」作废，一律以本 ADR 为准。实现包为 **`@jsonforms-studio/vue-nuxt`**（仓库 **`json-forms-studio`**）。

## Decision

1. **v1 唯一设计器 chrome 实现：Vue 3 组件库**（包 `@jsonforms-studio/vue-nuxt`，导出 `DesignerShell` 等；**不是**带 `App.vue` 的可运行应用）。`DesignerShell` 只含 palette / canvas / inspector（及可选 `#preview`）；Sample/Import/Export 等应用工具栏在 docs demo shell。  
   可运行 SPA 为 `apps/playground`。React / 其他框架设计器宿主仅预留。
2. **设计器 chrome / 基础组件：Nuxt UI（`@nuxt/ui`）**  
   用于 Tabs、按钮、树/列表、空状态、Toast/弹层等 chrome。
3. **v1 脚手架默认宿主应用形态：Vite + Vue 3 SPA**（`apps/playground`）  
   通过官方 [`@nuxt/ui` Vue 安装路径](https://ui.nuxt.com/docs/getting-started/installation/vue) 接入：
   - 依赖：`@nuxt/ui`、`tailwindcss`
   - Vite plugin：`ui()` from `@nuxt/ui/vite`
   - Vue plugin：`@nuxt/ui/vue-plugin`
   - 根节点包裹 `UApp`
   - **Nuxt 应用**仍可选（文件路由/SSR），但 **不是** v1 默认壳。
4. **路由含义**  
   - 设计器若为单页工具、无 `vue-router` 页面导航：配置 Nuxt UI `router: false`（v4.3+）。  
   - 若嵌入需多路由的 Nuxt/Vue 应用：保持默认路由集成即可。
5. **与 JSON Forms 的边界**  
   - `@jsonforms-studio/vue-nuxt` 编辑并导出 **ui-schema**；**不**内置表单预览。  
   - Nuxt UI 只负责 designer chrome。  
   - `apps/playground` 可作为 JSON Forms 消费方，本地挂载多框架预览（ADR-0007）；可选 `#preview` 插槽。
6. **依赖与工程暗示**  
   - Tailwind 与 Nuxt UI 主题/CSS 入口按官方 Vue 指南配置。  
   - 勿重复挂载冲突的 `unplugin-auto-import`。  
   - `auto-imports.d.ts` / `components.d.ts` 纳入 tsconfig，注意 typecheck 顺序。  
   - **禁止**将 `@nuxt/ui` 或 Vue SFC 类型泄漏进 **`@jsonforms-studio/core`**。

## Consequences

- v1 交付路径清晰；文档与 plan 全部 Vue-first（非 React-first）。
- Vite SPA 降低 Nuxt 全栈心智负担，同时仍使用 Nuxt UI。
- 若日后改为默认 Nuxt host，主要影响 app 壳与路由，不改 `@jsonforms-studio/core` 与交互 Spec。

## Alternatives considered

| 方案 | 结论 |
| --- | --- |
| React first + 日后 Vue | **已否决** |
| Vuetify / Naive UI 等 | 与「Prefer Nuxt UI」不符 |
| 强制 Nuxt SSR 应用 | 对纯设计器过重；可选而非默认 |

## Changelog

- 2026-12-10：Accepted Vue + Nuxt UI。
- 2026-12-10：Accepted Vite + Vue SPA 为 v1 默认壳；包名对齐 `@jsonforms-studio/designer-vue`。
- 2026-12-10：`@jsonforms-studio/designer-vue` 明确为组件库；可运行宿主为 `apps/playground`。
- 2026-12-11：该 Vue + Nuxt UI 包更名为 `@jsonforms-studio/vue-nuxt`。
- 2026-12-10：设计器不内置表单预览；playground 可做消费方预览演示（ADR-0007 修订）。
