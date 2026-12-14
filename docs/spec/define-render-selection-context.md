# Spec：defineRender 选中上下文契约

> 状态：**Accepted**（2026-12-10）  
> 仓库：`json-forms-studio` · scope：`@jsonforms-studio`  
> 相关：[ADR-0008](../adr/0008-define-render-slots.md)、[ADR-0013](../adr/0013-define-render-selection-context.md)、[ui-schema-designer.md](./ui-schema-designer.md)

## 1. 目的

当画布选中某个属性路径 / Control / 布局节点时，`defineRender` 的 **tester** 与 **renderer props** 必须同时携带：

| 字段 | 含义 |
| --- | --- |
| `uiSchema` | 选中的 ui-schema 节点：至少 `type`；Control 时含 `scope`，以及既有 `options` / `rule` / 其他可编辑字段 |
| `jsonSchema` | 相对文档根 JSON Schema，由该 `scope` 解析出的片段（`type` / `format` / `enum` …） |

无法解析时传显式 **`null`**（不要省略字段）。非 Control 选中（panel / 容器）时 `jsonSchema` 亦为 `null`。

自定义 renderer 据此决定是否 outrank 内置属性面板或 Advanced options / rule 组。

## 2. 适用槽位

| 槽位 | 级别 | 说明 |
| --- | --- | --- |
| `inspector` | 整栏 | 可整体替换右侧检查器；dispatch 上下文含选中对 |
| `options` | 组级 | 仅替换默认检查器内 Advanced options；同 props 形状 |
| `rule` | 组级 | 仅替换 Side-effect conditions（`rule`）组；同 props 形状 |
| `palette` / `designArea` | 整栏 | dispatch 也可附带当前选中对（可选消费）；palette 的 props.`jsonSchema` 仍是**文档根** schema |

整栏 `inspector` 覆盖后，宿主自行负责组级 UI；默认检查器才会消费 `options` / `rule` 覆盖。

## 3. Props / 上下文形状

### 3.1 `DesignerRenderContext`（tester）

```ts
{
  slot: "inspector" | "options" | "rule" | …
  selection?: SelectionPath | null
  uiSchema?: SelectedUiSchema | null   // Control | Container | Panel
  jsonSchema?: JsonSchema | null       // resolved fragment or null
}
```

选择作用域槽位在 dispatch 时**总是**设置 `uiSchema` 与 `jsonSchema`（可为 `null`）。

### 3.2 `SelectionScopedSlotProps`（renderer）

与 inspector / options / rule 共用：

- `uiSchema` / `jsonSchema`（同上）
- `doc` / `selection`
- `selectionHierarchy` / `selectionType` / `availablePropertiesSchema`
- `onUpdateControl` / `onUpdateContainer` / `onSetOrientation` / `onRemove` / `onSelectPanel`

`OptionsSlotProps` 在此基础上增加 **`propsSchema`**：来自匹配的 `defineRender` / `defineOptionsRender` 条目的业务 propsSchema（控件 `propsToSchema` 导出），无则 `null`。

### 3.3 解析规则

| 选中 | `uiSchema` | `jsonSchema` |
| --- | --- | --- |
| 无 | `null` | `null` |
| Panel 根 | panel 节点 | `null` |
| 容器 | 容器节点 | `null` |
| Control | Control 节点（含 scope/options/rule） | `resolveSchemaAtPointer(doc.jsonSchema, scope)` 或 `null` |
| Array detail 子 Control | 子 Control | 相对 host array 的 `items` 解析；失败 → `null` |

实现：`resolveSelectedUiSchema`、`resolveSelectedJsonSchema`、`buildSelectionRenderContext`（`@jsonforms-studio/core`）。

## 4. 排名示例

```ts
import {
  defineRender,
  rankWith,
  isSlot,
  uiSchemaIsControl,
  schemaFormatIs,
} from "@jsonforms-studio/core"

defineOptionsRender({
  name: "file-ref-options",
  tester: rankWith(
    10,
    isSlot("options"),
    uiSchemaIsControl(),
    schemaFormatIs("file-ref"),
  ),
  renderer: PropsSchemaOptions, // generic JSON Forms consumer
  propsSchema: fileRefProps, // business propsToSchema — not JSON Forms runtime props
})
```

当选中 Control 的解析 schema `format === "file-ref"` 时，该条目 outrank 默认 Advanced options 字段。匹配后 shell 把 entry.`propsSchema` 注入 `OptionsSlotProps.propsSchema`，供 options 面板渲染。

## 5. 非目标

- 不改变「包只编辑 ui-schema」边界；不把 JSON Forms runtime 预览加回设计器包。
- 不要求自定义 renderer 必须处理 panel/容器；未匹配时返回 `NOT_APPLICABLE` 即可。
- 不在本契约中规定具体业务 options 字段名（如 `maxUploads`）——由宿主 schema / 自定义 UI 决定。

## Changelog

- 2026-12-14：`DesignerRendererEntry.propsSchema` + `OptionsSlotProps.propsSchema`；`defineOptionsRender`。
- 2026-12-10：Accepted；与 ADR-0013 同步落地。
