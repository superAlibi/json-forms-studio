---
title: 右边面板（inspector）
description: 先 general / options / rule 子槽，再整栏 inspector；options 消费 propsSchema。
---

## 阅读顺序

1. 默认检查器上的**子槽**  
2. 整栏覆盖 `inspector`（停用全部子槽）

```
inspector
├── general   ← 基础 / 标量字段
├── options   ← Advanced options（propsSchema → uiSchema.options）
└── rule      ← 副作用条件（如 HIDE）
```

选择作用域的 tester 与 props 始终携带 **`uiSchema` + 解析后的 `jsonSchema`**（ADR-0013）。无选中或无法解析时显式为 `null`。

## 立项范围（options）

可配置的控件 props **只能 JSON 序列化**。函数 props 与其它内存绑定值**故意不支持**。路径为：

`propsSchema`（来自 `propsToSchema`）→ 设计器 options UI → **`uiSchema.options`**。

详见 [propsSchema Vite 插件](/guides/props-schema-vite-plugin/) 与 ADR-0016。

「高级选项」只放组件自己的设置，不放 `readonly`、`required` 这类由 JSON Schema 或 JSON Forms 处理的属性。理由和属性清单见 [高级选项的边界](/advanced/options-boundary/)。

## 1. 子槽

### `general`

```ts
defineRender({
  name: "my-general",
  renderer: markRaw(MyGeneral),
  tester: rankWith(5, isSlot("general")),
})
```

### `options` + `propsSchema`

推荐 `defineOptionsRender`，让 tester + renderer + 业务 schema 同行。匹配后 shell 把 `propsSchema` 注入 `OptionsSlotProps`：

```ts
import {
  defineOptionsRender,
  isSlot,
  rankWith,
  schemaFormatIs,
  uiSchemaIsControl,
} from "@jsonforms-studio/core"
import { fileRefProps } from "@jsonforms-studio/jsonforms-nuxt"
import { markRaw } from "vue"
import PropsSchemaOptions from "./PropsSchemaOptions.vue"

defineOptionsRender({
  name: "file-ref-options",
  renderer: markRaw(PropsSchemaOptions),
  propsSchema: fileRefProps, // 业务 propsToSchema — 不是 JSON Forms renderer props
  tester: rankWith(
    10,
    isSlot("options"),
    uiSchemaIsControl(),
    schemaFormatIs("file-ref"),
  ),
})
```

通用 options 面板把 JSON Forms `data` 绑到选中 Control 的 `uiSchema.options`，变更时调用 `onUpdateControl`。

### `rule`

```ts
defineRender({
  name: "my-rule",
  renderer: markRaw(MyRule),
  tester: rankWith(5, isSlot("rule")),
})
```

子槽覆盖**仅**在默认 inspector 父面板仍生效时组合。

## 2. 整栏右面板

```ts
defineRender({
  name: "custom-inspector",
  renderer: markRaw(CustomRightInspector),
  tester: rankWith(10, isSlot("inspector")),
})
```

你拥有整列右栏（`InspectorSlotProps`）。嵌套的 `general` / `options` / `rule`（含任何 `propsSchema` 注册）**不会**再组合。

## 外部示例

| 示例 | 展示内容 |
| --- | --- |
| [`/demos/vue-designer/custom-options/`](/demos/vue-designer/custom-options/) | 嵌套 `options` 子槽（示意 propsSchema 面板） |
| [`/demos/vue-designer/custom-right/`](/demos/vue-designer/custom-right/) | 整栏 `inspector` |
| [`/demos/react-designer/custom-right/`](/demos/react-designer/custom-right/) | 整栏 `inspector`（React） |
| Playground file-ref options | 根 README 启动 → `http://127.0.0.1:4340` — 真实 `fileRefProps` + `PropsSchemaOptions` |

预览留在 playground / demo island — **不要**塞进共享 Starlight chrome。

## 另见

- [最简单示例](/guides/minimal-example/)
- [左边面板](/guides/palette-slots/) · [中间面板](/guides/design-area-slots/)
- [defineRender 总览](/guides/define-render/)
- Spec：`docs/spec/control-props-schema-adapter.md`、`docs/spec/define-render-selection-context.md`
