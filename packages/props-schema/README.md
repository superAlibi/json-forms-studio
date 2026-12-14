# `@jsonforms-studio/props-schema`

**propsToSchema Vite 插件 / CLI** — scan UI libraries and emit serializable `propsSchema`.

面向控件库的主工具链：扫描源码目录中的 `propsToSchema()`，生成可写入 `uiSchema.options` 的 JSON Schema。**只支持可 JSON 序列化的 props**（函数 / 内存绑定故意不支持）。

## 安装

```bash
pnpm add -D @jsonforms-studio/props-schema
```

## 最短用法

在控件库中导出 marker（不要手写静态 `propsSchema`）：

```ts
import { propsToSchema } from "@jsonforms-studio/props-schema"

export interface FileRefControlProps {
  /** @default 1 @minimum 1 @maximum 20 */
  maxUploads?: number
}

/** Vite 转换后即为 propsSchema 对象 */
export const fileRefProps = propsToSchema<FileRefControlProps>()
```

在消费方 Vite / Nuxt 配置里挂插件（`input` 指向**库目录**）：

```ts
import { defineConfig } from "vite"
import { propsSchemaPlugin } from "@jsonforms-studio/props-schema/vite"

export default defineConfig({
  plugins: [propsSchemaPlugin({ input: "src" })],
})
```

CLI：

```bash
jfs-props-schema scan --input src
```

## 相关包

| 包 | 关系 |
| --- | --- |
| [`@jsonforms-studio/jsonforms-nuxt`](../jsonforms-nuxt) | 使用本插件扫描的示例 JSON Forms Nuxt UI 库 |
| [`@jsonforms-studio/core`](../core) | 设计器模型；options 面板消费 `propsSchema` |
| [`@jsonforms-studio/vue-nuxt`](../vue-nuxt) | 设计器 Nuxt UI chrome（写入 `uiSchema.options`） |

## 文档

- 指南：[propsSchema Vite 插件](../../apps/docs/src/content/docs/guides/props-schema-vite-plugin.md)（本地 docs：`pnpm --filter @jsonforms-studio/docs dev` → `http://127.0.0.1:4330`）
- ADR：[0016 · control / propsSchema 拆分](../../docs/adr/0016-control-props-schema-adapter-split.md)
- 包一览：[reference/packages](../../apps/docs/src/content/docs/reference/packages.md)
