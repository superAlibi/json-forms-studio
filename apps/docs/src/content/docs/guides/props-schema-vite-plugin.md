---
title: propsSchema Vite 插件
description: 扫描 UI 组件库目录中的 propsToSchema 导出。
---

## 立项初衷

面向设计器的 props **只能 JSON 序列化**。函数 props 与其它运行时内存绑定**故意不支持**。配置路径是 `propsSchema` → `uiSchema.options`（ADR-0016）— 不是临时缺口。

## 我们交付什么

`@jsonforms-studio/props-schema` 是**主产品**：Vite 插件扫描**组件库目录**中的 `propsToSchema(...)` 导出，并替换为生成的 JSON Schema。

库是**一组 UI 控件**，不是一控件一包。**不要** `export { propsSchema } from "./generated/propsSchema"`。

## 作者 API

```ts
import { propsToSchema } from "@jsonforms-studio/props-schema"

export interface FileRefControlProps {
  /**
   * @default 1
   * @minimum 1
   * @maximum 20
   */
  maxUploads?: number
}

/** Vite 转换后，该值即为 propsSchema 对象。 */
export const fileRefProps = propsToSchema<FileRefControlProps>()
```

类型里只写组件自己的设置，不要重复声明 `label`、`required`、`readonly` 等由 JSON Schema 或 JSON Forms 处理的属性；插件不会自动去掉它们。完整清单和正误示例见 [高级选项的边界](/advanced/options-boundary/)。

## Vite 配置（目录级 `input` / `output`）

```ts
import { defineConfig } from "vite"
import { propsSchemaPlugin } from "@jsonforms-studio/props-schema/vite"

export default defineConfig({
  plugins: [
    propsSchemaPlugin({
      input: "src", // 库根目录
      // 缓存默认在消费方项目的 node_modules/.props-schema
    }),
  ],
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
    },
  },
})
```

## 流程

1. 在消费方 monorepo 安装 `@jsonforms-studio/props-schema`。
2. 在 UI 库包上配置插件（面向目录）。
3. 导出组件 + `propsToSchema` marker。
4. （可选）仿照 `@jsonforms-studio/jsonforms-nuxt` 注册 JSON Forms tester。
5. 设计器 options：把 marker 导出喂给 JSON Forms（`@jsonforms-studio/jsonforms-nuxt` 渲染器），变更写入 `uiSchema.options`。

## 设计器 options 接线

tester + renderer + 业务 schema 一起注册：

```ts
defineOptionsRender({
  name: "file-ref-options",
  tester: rankWith(10, isSlot("options"), uiSchemaIsControl(), schemaFormatIs("file-ref")),
  renderer: PropsSchemaOptions,
  propsSchema: fileRefProps,
})
```

教程：[右边面板（inspector）](/guides/inspector-slots/)。

## 仓内演示

`@jsonforms-studio/jsonforms-nuxt` 托管 file-ref 控件 + `fileRefProps`（无独立 `control-file-ref-*` 包）。Playground options 用通用 JSON Forms 消费 `fileRefProps`（见根 README）。打开 `http://127.0.0.1:4340`。文档 island：[`/demos/vue-designer/custom-options/`](/demos/vue-designer/custom-options/)（示意 propsSchema 面板）。
