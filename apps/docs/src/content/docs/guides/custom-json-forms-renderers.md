---
title: 自定义 JSON Forms 渲染器
description: 源码教程 — 演示可展示 JSON Forms 自定义渲染；包本身不交付它们。
---

## 范围

`@jsonforms-studio/core` 与设计器皮肤包**只产出并编辑 ui-schema**。它们不是 JSON Forms 渲染器包，也不注册自定义控件。

`/demos/*/preview/` 下的演示可**示意**多框架 JSON Forms 消费方。当你要在**自己的**宿主应用里写自定义渲染器时，用本指南。

## 典型宿主接线

1. 从设计器导出 JSON Forms bundle（`schema` + `uischema` / steps）。
2. 在宿主挂载 `@jsonforms/react` / `@jsonforms/vue`（或其它官方 binding）并带上你的 renderer 集合。
3. 用 JSON Forms `rankWith` / tester 注册自定义渲染器 — 这是**宿主**代码，不是 `@jsonforms-studio/*`。

```ts
// 宿主应用 — 示意；非 @jsonforms-studio 包导出
import { rankWith, scopeEndsWith } from "@jsonforms/core"
import { JsonForms } from "@jsonforms/react"
import { materialRenderers } from "@jsonforms/material-renderers"
import { RatingControl } from "./RatingControl"

const renderers = [
  ...materialRenderers,
  {
    tester: rankWith(5, scopeEndsWith("rating")),
    renderer: RatingControl,
  },
]

export function Form({ schema, uischema, data, onChange }) {
  return (
    <JsonForms
      schema={schema}
      uischema={uischema}
      data={data}
      renderers={renderers}
      onChange={onChange}
    />
  )
}
```

## 与 `defineRender` 的关系

| API | 归属 | 定制对象 |
| --- | --- | --- |
| `@jsonforms-studio/core` `defineRender` | 设计器 chrome | 左调色板 / 设计区 / 检查器 |
| JSON Forms `renderers` | 宿主运行时 | 填表时的表单控件 |

不要混淆两者。自定义设计器槽位拿到 ui-schema 编辑上下文（`jsonSchema`、DnD 指南、选中层级等）。自定义 JSON Forms 渲染器拿到运行时表单 data + schema。

## propsSchema 工具 + 可选 companion

**主产品**是 `@jsonforms-studio/props-schema`（Vite 插件）。在**你的** monorepo 安装它，用 `propsToSchema(...)` 编写 **UI 组件库**（控件目录），再可选使用或仿照 `@jsonforms-studio/jsonforms-nuxt`。

**立项范围：** 仅经 `propsSchema` / `uiSchema.options` 的可序列化 props。函数 props 故意不支持。见 [propsSchema Vite 插件](/guides/props-schema-vite-plugin/) 与 ADR-0016。`propsSchema` 只包含组件自己的设置，见 [高级选项的边界](/advanced/options-boundary/)。

仓内演示：file-ref 住在 `@jsonforms-studio/jsonforms-nuxt` 内（无独立 `control-file-ref-*` 包）。Playground options 消费 `fileRefProps`（见根 README）。打开 `http://127.0.0.1:4340`。参见 ADR-0015、ADR-0016，以及 `docs/spec/control-props-schema-adapter.md`。

## 另见

- [defineRender](/guides/define-render/) — 设计器 chrome 槽位
- [Vue · 预览演示](/demos/vue-designer/preview/) — 嵌在 Vue island 内的消费方预览
- [React · 预览演示](/demos/react-designer/preview/) — 嵌在 React island 内的消费方预览
- 上游：[JSON Forms custom renderers](https://jsonforms.io/docs/tutorial/custom-renderers)
