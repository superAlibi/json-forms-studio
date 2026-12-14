# `@jsonforms-studio/core`

**框架无关的设计器内核** — document model, commands, `defineRender`.

提供 ui-schema 设计器的文档模型、命令、校验与扩展 API（`defineRender` / `defineOptionsRender`）。不含任何 UI 框架或表单预览。

## 安装

```bash
pnpm add @jsonforms-studio/core
```

一般通过 `@jsonforms-studio/vue` / `@jsonforms-studio/vue-nuxt` / `@jsonforms-studio/react-shadcn` 间接依赖即可；需要直接调用模型 API 时再显式安装。

## 最短用法

```ts
import {
  createEmptyDocument,
  defineRender,
  rankWith,
  isSlot,
  type DesignerDocument,
} from "@jsonforms-studio/core"

const doc: DesignerDocument = createEmptyDocument()

const customPalette = defineRender({
  tester: rankWith(10, isSlot("palette")),
  renderer: MyPalette,
})
```

## 相关包

| 包 | 关系 |
| --- | --- |
| [`@jsonforms-studio/vue`](../vue) | Headless Vue 设计器（消费本包） |
| [`@jsonforms-studio/vue-nuxt`](../vue-nuxt) | Vue + Nuxt UI chrome |
| [`@jsonforms-studio/react-shadcn`](../react-shadcn) | React chrome |
| [`@jsonforms-studio/props-schema`](../props-schema) | 控件 `propsSchema` 工具链 |

## 文档

- 快速开始：[getting-started](../../apps/docs/src/content/docs/guides/getting-started.md)
- 自定义渲染：[define-render](../../apps/docs/src/content/docs/guides/define-render.md)
- 本地 docs：`pnpm --filter @jsonforms-studio/docs dev` → `http://127.0.0.1:4330`
