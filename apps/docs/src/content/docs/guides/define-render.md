---
title: defineRender 总览
description: 槽位图、嵌套规则，以及自定义渲染入口。
---

## 命名

[json-schema-editor](https://github.com/superAlibi/json-schema-editor) 在 `@jse/ui-schema` 中暴露 `defineRendererEntry`。  
**JSON Forms Studio** 使用 **`defineRender`**（别名：`defineRendererEntry`）。options 助手：**`defineOptionsRender`**（要求业务 `propsSchema`）。

## 槽位图

```mermaid
flowchart TB
  subgraph chrome["DesignerShell"]
    direction LR
    palette["palette"]
    designArea["designArea"]
    inspector["inspector"]
  end

  palette --> container["container"]
  palette --> property["property"]
  inspector --> general["general"]
  inspector --> options["options"]
  inspector --> rule["rule"]
```

```
palette
├── container   （仅默认 palette）
└── property    （仅默认 palette）
designArea      （当前无子槽）
inspector
├── general
├── options     （+ propsSchema → uiSchema.options）
└── rule
```

**关键规则：** 覆盖整个父面板（`palette` / `inspector`）会停用该父下的子槽（ADR-0014）。

## 自定义渲染（推荐阅读顺序）

先读指南里的 [最简单示例](/guides/minimal-example/)，再按栏深入：

1. [左边面板](/guides/palette-slots/) — 子槽 → 整栏  
2. [中间面板](/guides/design-area-slots/) — 整栏（无子槽）  
3. [右边面板](/guides/inspector-slots/) — 子槽 → 整栏；options + propsSchema  

选择作用域槽位始终包含 **`uiSchema` + 解析后的 `jsonSchema`**（ADR-0013）。立项范围：options **不支持函数 props**（ADR-0016）。

## API 草图

```ts
import {
  defineRender,
  defineOptionsRender,
  rankWith,
  isSlot,
  dispatchRenderer,
  type DesignerRendererEntry,
} from "@jsonforms-studio/core"

const renderers: DesignerRendererEntry[] = [
  defineRender({
    name: "my-palette",
    renderer: MyPaletteComponent,
    tester: rankWith(5, isSlot("palette")),
  }),
]
```

分发：tester rank ≥ 0 最高者胜出；并列时偏好较后注册的条目。

另有：`createRenderRegistry`、`mergeRendererEntries`、`resolvePanelSlotRenderers`、`NOT_APPLICABLE`。

## 可运行演示

独立全屏 layout（非本文档 chrome）：

- [Vue · 最简](/demos/vue-designer/)
- [Vue · property 子槽](/demos/vue-designer/custom-property/)
- [Vue · 整栏左](/demos/vue-designer/custom-left/)
- [Vue · designArea](/demos/vue-designer/custom-design-area/)
- [Vue · options 子槽](/demos/vue-designer/custom-options/)
- [Vue · 整栏右](/demos/vue-designer/custom-right/)
- Playground（propsSchema options）：`http://127.0.0.1:4340`
