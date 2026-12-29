# Spec：propsSchema 构建工具与 JSON Forms UI 组件库

> 状态：**Accepted**（2026-12-14）  
> 相关：[ADR-0016](../adr/0016-control-props-schema-adapter-split.md)、[ADR-0013](../adr/0013-define-render-selection-context.md)、[define-render-selection-context.md](./define-render-selection-context.md)

## 立项初衷 / Founding scope（开篇必读）

UI 控件设计器可配置面 **故意不支持** 函数 props 与运行时内存绑定（回调、`on*`、函数式 slots、闭包、组件实例引用等）。

| 允许 | 不允许 |
| --- | --- |
| 可 JSON 序列化的标量 / 对象 / 数组 | `() => …` / event handlers |
| `propsSchema` → 写入 `uiSchema.options` | 经 options 传递函数或运行时对象 |
| 落盘、跨会话恢复 | memory-bound 配置 |

排除函数 / slots / events **不是遗漏**，而是产品使用范围。需要函数式行为时：留在宿主运行时（适配层、应用代码）接线，**不要**经设计器 options / propsSchema 传递。

`propsSchema` 只包含组件自己的设置，不重复声明 JSON Schema 自带或 JSON Forms 已处理的属性（ADR-0010、ADR-0016）。

## 产品定位

| 层级 | 是什么 |
| --- | --- |
| **主产品** | `@jsonforms-studio/props-schema`：Vite 插件扫描组件库目录中的 `propsToSchema` |
| **消费者 UI 库** | 一组控件（directory），导出 `propsToSchema` markers + components；**不**导出 tester |
| **可选 companion** | `@jsonforms-studio/jsonforms-nuxt`：本仓 JSON Forms Nuxt UI 组件库（可另带 tester 注册） |
| **设计器** | `@jsonforms-studio/vue` + `@jsonforms-studio/vue-nuxt` / `@jsonforms-studio/vue-shadcn`；`@jsonforms-studio/react-shadcn`（与 jsonforms 库分离） |

控件包表面：**component + 构建生成的 propsSchema（经 `propsToSchema` marker）**。JSON Forms `tester` / 自定义 render 注册留在**消费方适配层**，以便控件库保持对 JSON Forms 的弱耦合。

## 用法流

```text
1. 安装 @jsonforms-studio/props-schema
2. vite.config：propsSchemaPlugin({ input: "src" })  // 目录；缓存默认 node_modules/.props-schema
3. 在库内：export const x = propsToSchema<MyProps>()
4. 导出组件集合 + markers（不要 export from "./generated/propsSchema"）
5. （可选）在消费方注册 JSON Forms testers（如 nuxtUiRenderers）
6. 设计器 options：defineOptionsRender({ tester, renderer, propsSchema })
   → shell 注入 OptionsSlotProps.propsSchema
   → 面板写回 uiSchema.options
```

### Vite（directory-oriented）

```ts
import { propsSchemaPlugin } from "@jsonforms-studio/props-schema/vite"

propsSchemaPlugin({
  input: "src", // library source directory — not a single SFC
  // output defaults to consuming project's node_modules/.props-schema
})
```

插件挂在**消费方** Vite/Nuxt（例如 playground），不要求控件库自己的 `vite.config` 注册插件。

### Author API

```ts
import { propsToSchema } from "@jsonforms-studio/props-schema"

export interface FileRefControlProps {
  /** @default 1 @minimum 1 @maximum 20 */
  maxUploads?: number
  /** @default "card" */
  presentation?: "card" | "list"
  /** @default true */
  dragEnabled?: boolean
  // … serializable fields only — no onUpload / renderX callbacks
}

export const fileRefProps = propsToSchema<FileRefControlProps>()
```

### 设计器接线（defineRender + propsSchema）

```ts
import {
  defineOptionsRender,
  isSlot,
  rankWith,
  schemaFormatIs,
  uiSchemaIsControl,
} from "@jsonforms-studio/core"
import { fileRefProps } from "@jsonforms-studio/jsonforms-nuxt"

defineOptionsRender({
  name: "file-ref-options",
  tester: rankWith(
    10,
    isSlot("options"),
    uiSchemaIsControl(),
    schemaFormatIs("file-ref"),
  ),
  renderer: PropsSchemaOptions, // generic JSON Forms consumer of propsSchema
  propsSchema: fileRefProps,
})
```

匹配后：`OptionsSlotProps.propsSchema` 有值；面板 data 绑定 `uiSchema.options`（可剥掉 `$schema` 等非业务键）。整栏覆盖 `inspector` 时，`options` / `general` / `rule` 子槽全部停用（ADR-0014）。

## 本仓演示

file-ref 控件与 `fileRefProps` 住在 `@jsonforms-studio/jsonforms-nuxt`（**无**独立 `control-file-ref-*` 包）。Playground 注册 `fileRefOptionsRenderer`：

```bash
pnpm --filter @jsonforms-studio/playground dev
```

Open `http://127.0.0.1:4340`。不要把该 preview 嵌进共享 Starlight chrome。

## 非目标

- 不支持经 propsSchema / options 配置函数 props。  
- 不把 JSON Forms tester 塞进「纯控件包」的必需导出面（companion 库可自带注册表）。  
- 不恢复一控件一 npm 包或 `@jsonforms-studio/designer-nuxt-ui`。

## Changelog

- 2026-12-14：Accepted；propsToSchema + 目录扫描；立项初衷；defineOptionsRender 接线。  
- 2026-12-14：包改名对齐；删除 control-file-ref 独立包；缓存默认 `node_modules/.props-schema`。  
- 2026-12-29：写明 `propsSchema` 只包含组件自己的设置。
