# Spec：propsSchema 构建工具与 JSON Forms UI 组件库

> 状态：**Accepted**（2026-12-14）  
> 相关：[ADR-0016](../adr/0016-control-props-schema-adapter-split.md)

## 立项初衷 / Founding scope（开篇必读）

UI 控件设计器可配置面 **故意不支持** 函数 props 与运行时内存绑定。配置只能是可序列化的 **`propsSchema` → `uiSchema.options`**。排除函数 / slots / events **不是遗漏**。

## 产品定位

| 层级 | 是什么 |
| --- | --- |
| **主产品** | `@jfs/props-schema`：Vite 插件扫描组件库目录中的 `propsToSchema` |
| **消费者 UI 库** | 一组控件（directory），导出 `propsToSchema` markers + components |
| **可选 companion** | `@jfs/jsonforms-nuxt`：本仓 JSON Forms Nuxt UI 组件库 |
| **设计器** | `@jfs/vue*` / `@jfs/react-shadcn`（与 jsonforms 库分离） |

## 用法流

```text
1. 安装 @jfs/props-schema
2. vite.config：propsSchemaPlugin({ input: "src" })  // 目录；缓存默认 node_modules/.props-schema
3. 在库内：export const x = propsToSchema<MyProps>()
4. 导出组件集合 + markers（不要 export from "./generated/propsSchema"）
5. （可选）注册 JSON Forms testers（如 nuxtUiRenderers）
6. 设计器 options：用 JSON Forms（`@jfs/jsonforms-nuxt`）消费 propsSchema → 写 uiSchema.options
```

### Vite（directory-oriented）

```ts
import { propsSchemaPlugin } from "@jfs/props-schema/vite"

propsSchemaPlugin({
  input: "src", // library source directory — not a single SFC
  // output defaults to consuming project's node_modules/.props-schema
})
```

### Author API

```ts
import { propsToSchema } from "@jfs/props-schema"

export interface FileRefControlProps {
  /** @default 1 @minimum 1 @maximum 20 */
  maxUploads?: number
  /** @default "card" */
  presentation?: "card" | "list"
  /** @default true */
  dragEnabled?: boolean
  /** @default true */
  ocrEnabled?: boolean
  // … ocrLanguage, cardAspect, accept, showPreview — serializable only
}

export const fileRefProps = propsToSchema<FileRefControlProps>()
```

## 本仓演示

file-ref 控件与 `fileRefProps` 住在 `@jfs/jsonforms-nuxt`（**无**独立 `control-file-ref-*` 包）。

```bash
pnpm --filter @jfs/playground dev
```
