# Spec：propsSchema 构建工具与可选适配层

> 状态：**Accepted**（2026-12-14）  
> 相关：[ADR-0016](../adr/0016-control-props-schema-adapter-split.md)、[ADR-0015](../adr/0015-file-ref-nuxt-ui-playground.md)、[file-ref 链路](./file-ref-nuxt-ui-chain.md)

## 立项初衷 / Founding scope（开篇必读）

UI 控件包的设计器可配置面 **故意不支持** 函数 props，以及其它深度绑定到运行时内存的值（回调、事件处理器、函数式 slots、闭包、组件实例等）。

配置必须能写入可序列化的 **`uiSchema.options`**，因此用 **`propsSchema`**（可序列化 props 的 JSON Schema）表达。生成器排除函数 / slots / events **不是遗漏**，而是本产品的使用范围。需要函数式行为时，在宿主或 JSON Forms 适配层接线，不要经设计器 options 传递。

详见 [ADR-0016「立项初衷」](../adr/0016-control-props-schema-adapter-split.md)。

## 产品定位

| 层级 | 是什么 | 住在哪 |
| --- | --- | --- |
| **主产品** | `@jfs/props-schema`：Vite 插件 / CLI，TS props → `propsSchema` | 本 monorepo 发布 |
| **消费者控件** | 业务包：只导出 `component` + 生成的 `propsSchema` | **通常是消费者自己的 monorepo** |
| **可选 companion** | `@jfs/jsonforms-*`：tester + custom renderer 示例 | 本仓独立 npm 包；可不用 |
| **设计器** | options 面板读 `propsSchema` → 写 `uiSchema.options` | `@jfs/vue*` / playground / 宿主 |

本仓 **不**以「实现整套业务 UI 库」为目标。`@jfs/control-file-ref-nuxt-ui` 仅是端到端 **demo**。

## 用法流（文档必述）

```text
1. 在消费者 monorepo 安装 @jfs/props-schema
2. 在控件包的 vite.config 接入 propsSchemaPlugin
3. 编写 props 接口 + UI component；build 生成 propsSchema
4. 导出 { component, propsSchema }（无 tester）
5. （可选）使用或仿照 @jfs/jsonforms-nuxt-ui 注册 tester / renderer
6. 设计器 options 消费 propsSchema，写入 uiSchema.options
```

### 1. 安装与 Vite 配置

```bash
pnpm add -D @jfs/props-schema
```

```ts
// packages/my-control/vite.config.ts  （消费者仓）
import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import { propsSchemaPlugin } from "@jfs/props-schema/vite"

export default defineConfig({
  plugins: [
    vue(),
    propsSchemaPlugin({
      input: "src/props.ts",
      interfaceName: "MyControlProps",
      outFile: "src/generated/propsSchema.ts",
      title: "MyControlProps",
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

无 Vite 时可用 CLI：

```bash
jfs-props-schema generate \
  --input src/props.ts \
  --interface MyControlProps \
  --out src/generated/propsSchema.ts
```

生成器排除函数 / slots / events（**立项范围**：这些不能进 `uiSchema.options`），并默认跳过 `modelValue`、`class`、`style` 等运行时绑定。

### 2. 消费者控件包导出契约

```ts
export { default as component } from "./MyControl.vue"
export { propsSchema } from "./generated/propsSchema"
// 禁止：tester / rankWith / 手写 propsSchema
```

### 3. （可选）JSON Forms companion

本仓 `@jfs/jsonforms-nuxt-ui` 演示：

- 拥有 `tester` 排名
- 用 `useJsonFormsControl` 绑定
- 把 `uischema.options` 传入业务控件 props

宿主可换 Element Plus / 自研 UI，按同样模式自建 `@scope/jsonforms-*`，不必依赖本仓 companion。

### 4. 设计器 options

```ts
import { propsSchema } from "@scope/my-control/props-schema" // 或包入口
import {
  listOptionFields,
  readOptionValue,
  coerceOptionInput,
} from "@jfs/props-schema/options"

// listOptionFields(propsSchema) → 表单字段
// onUpdateControl(path, { options: { [key]: coerceOptionInput(...) } })
```

Playground 演示：`apps/playground/app/components/designer/FileRefOptions.vue`。

## 本仓 MVP 演示（非产品库）

| 包 | 角色 |
| --- | --- |
| `@jfs/props-schema` | **主产品**工具 |
| `@jfs/control-file-ref-nuxt-ui` | 最小 file-ref **demo** 控件 |
| `@jfs/jsonforms-nuxt-ui` | 可选 Nuxt UI JSON Forms **companion** |
| `apps/playground` | 插件生成 schema → 设计器 options → 适配层预览 |

## 本地验证

```bash
pnpm --filter @jfs/props-schema test
pnpm --filter @jfs/control-file-ref-nuxt-ui test
pnpm --filter @jfs/jsonforms-nuxt-ui test
pnpm --filter @jfs/playground dev
```

`http://127.0.0.1:4340`：选中 file-ref → Advanced options 由生成 `propsSchema` 驱动；预览由 companion 的 tester 渲染 demo 控件。
