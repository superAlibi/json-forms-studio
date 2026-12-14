# `@jsonforms-studio/react-shadcn`

**React 设计器 chrome** — plain CSS shell over `@jsonforms-studio/core`.

React 宿主的默认三栏设计器（palette / canvas / inspector）。样式目前为 plain CSS（向 shadcn 对齐进行中）。**只编辑 ui-schema**，不含表单预览。

## 安装

```bash
pnpm add @jsonforms-studio/react-shadcn @jsonforms-studio/core react react-dom
```

## 最短用法

```tsx
import { useState } from "react"
import { createEmptyDocument, type DesignerDocument } from "@jsonforms-studio/core"
import { DesignerShell } from "@jsonforms-studio/react-shadcn"
import "@jsonforms-studio/react-shadcn/styles.css"

export function App() {
  const [doc, setDoc] = useState<DesignerDocument>(createEmptyDocument())
  return (
    <DesignerShell document={doc} onDocumentChange={setDoc} />
  )
}
```

受控用法：同时传 `document` 与 `onDocumentChange`；Sample / Import / Export 放在宿主应用壳外。

## 相关包

| 包 | 关系 |
| --- | --- |
| [`@jsonforms-studio/core`](../core) | 文档模型与 `defineRender`（本包再导出） |
| [`@jsonforms-studio/vue-nuxt`](../vue-nuxt) | Vue 对照 chrome |
| [`@jsonforms-studio/props-schema`](../props-schema) | 控件 propsSchema 工具 |
| [`@jsonforms-studio/jsonforms-nuxt`](../jsonforms-nuxt) | 可选 JSON Forms Nuxt 预览库 |

## 文档

- 快速开始：[getting-started](../../apps/docs/src/content/docs/guides/getting-started.md)
- 最简单示例：[minimal-example](../../apps/docs/src/content/docs/guides/minimal-example.md)
- i18n：[i18n](../../apps/docs/src/content/docs/guides/i18n.md)
- 本地 docs：`pnpm --filter @jsonforms-studio/docs dev` → `http://127.0.0.1:4330`
