# ADR-0008：设计器 defineRender 槽位扩展

- Status: **Accepted**
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-studio
- Relates to: [ADR-0013](./0013-define-render-selection-context.md)、[ADR-0014](./0014-nested-panel-slots.md)、[ADR-0016](./0016-control-props-schema-adapter-split.md)

## Context

宿主需要替换设计器三栏 UI（调色板、设计区、属性面板），而不 fork 设计器包。  
参考 [superAlibi/json-schema-editor](https://github.com/superAlibi/json-schema-editor) 的 `@jse/ui-schema`：`defineRendererEntry` + tester/rank registry（JSON Forms 风格）。该仓库行级槽位较细；本产品先开放**三栏级**槽位，再按 ADR-0014 嵌套子槽。

用户偏好对外 API 名为 **`defineRender`**（JSE 原名为 `defineRendererEntry`，本库保留同义别名）。

## Decision

1. **`@jsonforms-studio/core` 导出框架无关契约**  
   - `defineRender` / `defineRendererEntry`（别名）  
   - `defineOptionsRender`（options 槽便捷助手：强制携带业务 `propsSchema`）  
   - `createRenderRegistry`、`dispatchRenderer`、`rankWith`、`isSlot`、`NOT_APPLICABLE`  
   - 顶层槽位：`palette` | `designArea` | `inspector`  
   - 嵌套子槽与父子失效规则见 ADR-0014  
   - 各槽 `*SlotProps` 描述 props/回调（无 Vue/React 类型）

2. **皮肤包消费同一契约**  
   - `@jsonforms-studio/vue`（headless）+ `@jsonforms-studio/vue-nuxt` / `@jsonforms-studio/vue-shadcn`；React：`@jsonforms-studio/react-shadcn`。  
   - 接受 `renderers` 列表；对各槽 `dispatch`；无命中则用包内默认实现。  
   - Vue 默认 chrome 仍为 Nuxt UI（`@jsonforms-studio/vue-nuxt`），可被更高 rank 的自定义 renderer 替换。

3. **粒度**  
   - 顶层三栏 + 默认父面板下的嵌套子槽（palette / inspector）。  
   - **`designArea` 当前无子槽**（`PANEL_SLOT_CHILDREN.designArea = []`）；整栏覆盖替换默认画布。  
   - 行级/控件级扩展留待后续（可对齐 JSE 更细 `EditorSlot`）。

4. **options 与 propsSchema**  
   - `DesignerRendererEntry` 可携带业务 **`propsSchema`**（控件 `propsToSchema` 导出）。  
   - 匹配 `options` 槽后，shell 注入 `OptionsSlotProps.propsSchema`，供通用 JSON Forms options 面板写入 `uiSchema.options`。  
   - **立项范围：** 仅可序列化 props；不支持 function / memory-bound props（ADR-0016）。

5. **文档与演示**  
   - 可运行文档站为 **`apps/docs`（Astro Starlight）**，内含分框架 demos；不在设计器包内放表单预览。  
   - Preview / file-ref 消费链在 **playground**（`apps/playground`），不进共享 Starlight chrome。  
   - 左槽 props 提供原始 `jsonSchema`、containers、DnD 指南；右槽提供 selection hierarchy / type / availablePropertiesSchema。

6. **产品边界**  
   - 设计器包只编辑 **ui-schema**；JSON Forms 自定义 runtime renderer 属于 demos/docs/playground，不是设计器皮肤产品功能。  
   - 可选 companion：`@jsonforms-studio/jsonforms-nuxt`（ADR-0016）。

## Consequences

- 宿主可在不改包源码的情况下换皮三栏与嵌套子组。  
- core 保持无 UI 依赖；组件类型以 `TComponent = unknown` 参数化。  
- 与 JSE 命名略有差异（`defineRender`），文档需注明对照。  
- 自定义左右栏可拿到编辑所需上下文，无需 fork shell。  
- options 定制与控件 propsSchema 同条目注册，避免「tester 命中了却不知道业务 schema」。

## Alternatives considered

| 方案 | 结论 |
| --- | --- |
| 仅用 Vue/React 插槽 | 否 — 跨包/跨框架契约应落在 core |
| 完整复制 JSE 行级槽位 | 延后 — 超出本阶段 ui-schema 设计器范围 |
| 仍叫 `defineRendererEntry` only | 否 — 用户指定 `defineRender`；保留别名兼容对照 |
| 经 options 传递函数 props | **否** — 立项范围排除（ADR-0016） |

## Changelog

- 2026-12-10：Accepted；落地 core API 与 designer 消费约定。
- 2026-12-10：补充左右槽上下文 props；明确 ui-schema-only 与 demos 教程边界。
- 2026-12-10：选中作用域 `uiSchema` + resolved `jsonSchema` 与细粒度 `options`/`rule` 槽见 [ADR-0013](./0013-define-render-selection-context.md)。
- 2026-12-14：包名对齐 `@jsonforms-studio/vue*` / `@jsonforms-studio/react-shadcn`；补充 `defineOptionsRender` + `propsSchema`；标明 `designArea` 无子槽；preview 在 playground。
