# `@jsonforms-studio/jsonforms-nuxt`

**JSON Forms · Nuxt UI 控件库** — controls + testers; not a designer package.

可选 companion：用 Nuxt UI 渲染 JSON Forms（按控件分目录：`component` + `*Props` + `index`）。与设计器包（`@jsonforms-studio/vue*`、`react-shadcn`）分离；设计器产出 ui-schema 后，可在预览 / 运行时挂上本库的 `nuxtUiRenderers`。

## 安装

```bash
pnpm add @jsonforms-studio/jsonforms-nuxt
# peers
pnpm add vue @jsonforms/core@3.6.0 @jsonforms/vue@3.6.0 @nuxt/ui
# 开发控件库时再装扫描插件
pnpm add -D @jsonforms-studio/props-schema
```

在**消费方** Vite/Nuxt 配置中挂上 `@jsonforms-studio/props-schema/vite`，`input` 指向本库（或你自己的控件库）`src`。本包自身不在 `vite.config` 里注册插件。

## 最短用法

```ts
import { JsonForms } from "@jsonforms/vue"
import { nuxtUiRenderers, fileRefProps } from "@jsonforms-studio/jsonforms-nuxt"

// 表单预览 / 运行时：
//   <JsonForms :renderers="nuxtUiRenderers" ... />
//
// 设计器高级 options：
//   schema = fileRefProps（propsSchema），data = uiSchema.options
```

控件作者只导出 **业务 props + 组件**；用 `propsToSchema` marker，勿手写静态 `propsSchema`。**仅序列化 props**（ADR-0016）。

## 相关包

| 包 | 关系 |
| --- | --- |
| [`@jsonforms-studio/props-schema`](../props-schema) | 扫描 `propsToSchema` 的 Vite 插件 / CLI |
| [`@jsonforms-studio/vue-nuxt`](../vue-nuxt) | 设计器 chrome（写 `uiSchema.options`） |
| [`@jsonforms-studio/core`](../core) | 设计器模型 |

## 文档

- 自定义 JSON Forms 渲染：[custom-json-forms-renderers](../../apps/docs/src/content/docs/guides/custom-json-forms-renderers.md)
- propsSchema 插件：[props-schema-vite-plugin](../../apps/docs/src/content/docs/guides/props-schema-vite-plugin.md)
- ADR：[0016](../../docs/adr/0016-control-props-schema-adapter-split.md) · [0015 file-ref playground](../../docs/adr/0015-file-ref-nuxt-ui-playground.md)
- Playground 演示：`pnpm --filter @jsonforms-studio/playground dev` → `http://127.0.0.1:4340`
- 本地 docs：`pnpm --filter @jsonforms-studio/docs dev` → `http://127.0.0.1:4330`
