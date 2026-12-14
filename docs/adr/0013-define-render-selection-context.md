# ADR-0013：defineRender 选中上下文（uiSchema + resolved jsonSchema）

- Status: **Accepted**
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer
- Relates to: [ADR-0008](./0008-define-render-slots.md)、[ADR-0010](./0010-inspector-property-groups.md)

## Context

ADR-0008 开放了三栏级 `defineRender` 槽位，右栏已提供 `selectionHierarchy` / `selectionType` / `availablePropertiesSchema`。  
宿主要**按选中 Control 的绑定 schema**（如 `format === "file-ref"`）替换默认属性面板或 Advanced options 组时，仅有 ui-schema 节点类型不够：tester 与 renderer 都必须同时看到：

1. **选中的 ui-schema 节点**（`type`、Control 的 `scope`、`options` / `rule` 等可编辑字段）
2. **按 `scope` 解析出的 JSON Schema 片段**（`type` / `format` / `enum` …）；无法解析时须显式传 `null`

否则自定义 renderer 无法稳定 outrank 内置检查器，只能 fork 包或猜 props。

## Decision

1. **选择作用域契约**  
   - 槽位 `inspector`、`options`、`rule` 的 **tester 上下文**与 **renderer props** 均携带：
     - `uiSchema`：选中节点（无选中时为 `null`）
     - `jsonSchema`：由 Control `scope` 相对文档根（detail 子节点相对 host array `items`）解析；非 Control 或无法解析时为显式 `null`
   - 保留既有 `selectionHierarchy` / `selectionType` / `availablePropertiesSchema` / update 回调。

2. **粒度**  
   - 整栏 `inspector` 覆盖仍然有效。  
   - 新增细粒度槽位 **`options`** 与 **`rule`**：默认检查器内按 rank 分发；props 形状与 inspector 的选中作用域一致。  
   - 辅助断言：`uiSchemaIsControl` / `uiSchemaTypeIs` / `schemaFormatIs` / `schemaTypeIs`。

3. **所有权**  
   - 解析与上下文构建在 `@jsonforms-studio/core`（`resolveSelectedUiSchema`、`resolveSelectedJsonSchema`、`buildSelectionRenderContext`）。  
   - `@jsonforms-studio/vue` / `@jsonforms-studio/react-shadcn` 在 dispatch 时传入该上下文；Nuxt UI / React 默认 Inspector 消费 `options`/`rule` 覆盖。

4. **`propsSchema` 与 `defineOptionsRender`**  
   - `DesignerRendererEntry.propsSchema`：业务控件的可序列化 props JSON Schema（`propsToSchema` 导出）。  
   - 匹配 `options` 后，shell 写入 `OptionsSlotProps.propsSchema`；通用 options 面板（如 playground `PropsSchemaOptions`）用 JSON Forms 编辑并回写 **`uiSchema.options`**。  
   - 推荐 `defineOptionsRender({ tester, renderer, propsSchema })`，保证三者同行。  
   - **Founding scope：** 不支持 function props / 回调 / 其它 memory-bound 值（ADR-0016）。

5. **产品边界不变**  
   - 设计器包只编辑 ui-schema；不引入 JSON Forms runtime preview。自定义 options UI 仍是设计器 chrome 扩展，不是表单预览。Preview 在 playground。

## Consequences

- 宿主可用 `rankWith(…, isSlot("options"), uiSchemaIsControl(), schemaFormatIs("file-ref"))` 覆盖 Advanced options，并带上控件 `propsSchema`。  
- palette 槽的 `jsonSchema` 仍表示**文档根** schema；inspector/options/rule 的 `jsonSchema` 表示**解析后的选中片段**——按槽位语义区分。  
- Spec：`docs/spec/define-render-selection-context.md`。

## Alternatives considered

| 方案 | 结论 |
| --- | --- |
| 仅把 bound schema 塞进 `availablePropertiesSchema.boundSchema` | 否 — tester 难读；命名不直观 |
| 只用整栏 inspector 覆盖 | 不足 — 无法按 format 只换 options 组 |
| 解析失败时省略字段 | 否 — 必须显式 `null`，避免自定义逻辑误判 |
| options 里传函数 / 事件 | **否** — 立项范围排除；配置必须可序列化进 ui-schema |

## Changelog

- 2026-12-10：Accepted；落地 core 上下文 + Vue/React 接线 + options/rule 细粒度槽。
- 2026-12-10：完整父子嵌套（含 `general` / 左栏 `container`·`property`）见 [ADR-0014](./0014-nested-panel-slots.md)。
- 2026-12-14：`propsSchema` on entry + `OptionsSlotProps`；`defineOptionsRender`；立项范围写明无 function props。
