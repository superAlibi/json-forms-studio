# ADR-0016：propsSchema 构建工具为主产品；JSON Forms UI 库为组件集合

- Status: **Accepted**（2026-12-14）
- Date: 2026-12-14
- Deciders: jamie jojo / Project json-forms-studio
- Relates to: [ADR-0001](./0001-monorepo-and-package-boundaries.md)、[ADR-0012](./0012-vue-uiless-and-ui-packages.md)、[ADR-0015](./0015-file-ref-nuxt-ui-playground.md)

## 立项初衷 / Founding scope（必读）

本库面向的 UI 控件配置 **故意不支持** 函数 props，以及其它深度绑定到运行时内存的值（回调、`on*` 事件、以函数形式出现的 slots、闭包、组件实例引用等）。

原因：设计器产出的是可序列化的 **ui-schema**（含 `options`）。配置必须能进 JSON、能落盘、能跨会话恢复。函数与运行时对象无法进入该模型。

因此配置面被表达为 **`propsSchema`**（可序列化 props 的 JSON Schema），由设计器写入 `uiSchema.options`，再由运行时读回。生成器排除函数 / slots / events **不是临时缺口**，而是产品使用范围本身。

需要函数式行为时：留在宿主运行时（适配层、应用代码）里接线，**不要**试图经设计器 options / propsSchema 传递。

## Context

主交付是 **构建 / 编译期工具** `@jsonforms-studio/props-schema`：消费者在自己的 monorepo 里维护 **UI 组件库**（一组控件，而不是一文件一包），用 Vite 插件扫描 `propsToSchema(...)` 导出并生成 propsSchema。

本仓 `@jsonforms-studio/jsonforms-nuxt` 是可选的 JSON Forms **UI 组件库**（目录级控件集合 + tester 注册），不是「每个控件一个 npm 包」。设计器 chrome 在 `@jsonforms-studio/vue` + `@jsonforms-studio/vue-nuxt` / `@jsonforms-studio/vue-shadcn`，以及 `@jsonforms-studio/react-shadcn`。

## Decision

0. **可序列化配置是硬边界（立项范围）** — 见上文。

1. **主产品 `@jsonforms-studio/props-schema`**  
   - 作者 API：`export const x = propsToSchema<MyProps>()`（或 `propsToSchema({} as MyProps)`）。  
   - **不要** `export { propsSchema } from "./generated/propsSchema"`。  
   - Vite 插件：`input` / `output` 面向 **目录**（组件库源码树），扫描 `propsToSchema` 导出并 transform。  
   - CLI：`jfs-props-schema scan --input <dir>`。  
   - `propsSchema` **只包含组件自己的设置**：不重复声明 JSON Schema 自带或 JSON Forms 已处理的属性（如 `label`、`required`、`readonly`）。生成器不会自动过滤，由组件库作者负责；见 [ADR-0010](./0010-inspector-property-groups.md) 与文档站「高级选项的边界」。

2. **JSON Forms UI 库是组件集合**  
   - 例：`@jsonforms-studio/jsonforms-nuxt` 内含多个 controls + `fileRefProps` 等 marker。  
   - **不**单独维护一控件一包。  
   - 库可同时拥有 tester 注册（`nuxtUiRenderers`）。

3. **设计器包独立**  
   - `@jsonforms-studio/vue`（headless）+ `@jsonforms-studio/vue-nuxt` / `@jsonforms-studio/vue-shadcn`（皮肤）+ `@jsonforms-studio/react-shadcn`（React）。  
   - **不**再保留 `@jsonforms-studio/designer-nuxt-ui` 兼容再导出；宿主直接依赖皮肤包。  
   - 不与 jsonforms UI 库合并。

4. **用法流**  
   安装 Vite 插件 → 在消费者组件库目录写控件 + `propsToSchema` →（可选）使用/仿照 `@jsonforms-studio/jsonforms-nuxt` → 设计器 `defineOptionsRender({ tester, renderer, propsSchema })` → shell 注入 `OptionsSlotProps.propsSchema` → JSON Forms 面板写入 `uiSchema.options`（非手写字段表单）。

5. **与 defineRender 的关系**  
   - 控件包：**component + propsSchema marker**（无 tester）。  
   - 消费方 / playground：注册 JSON Forms tester；设计器侧用同一业务 `propsSchema` 挂 options 子槽。  
   - 详见 [ADR-0008](./0008-define-render-slots.md)、[ADR-0013](./0013-define-render-selection-context.md)、spec `control-props-schema-adapter.md`。

## Package inventory（本仓）

| 包 | 角色 | 是否保留 |
| --- | --- | --- |
| `@jsonforms-studio/props-schema` | 主产品：Vite 插件 / CLI | 是 |
| `@jsonforms-studio/core` | 设计器文档模型 | 是 |
| `@jsonforms-studio/vue` | Headless 设计器 | 是 |
| `@jsonforms-studio/vue-nuxt` | Nuxt UI 设计器皮肤 | 是 |
| `@jsonforms-studio/vue-shadcn` | shadcn 设计器皮肤骨架 | 是 |
| `@jsonforms-studio/react-shadcn` | React 设计器 | 是 |
| `@jsonforms-studio/jsonforms-nuxt` | JSON Forms Nuxt UI **组件库** | 是 |
| ~~`@jsonforms-studio/designer-nuxt-ui`~~ | 曾为 vue-nuxt 兼容再导出 | **已删除** |
| ~~`@jsonforms-studio/control-file-ref-nuxt-ui`~~ | 一控件一包 demo | **已删除**，并入 jsonforms-nuxt |

## Consequences

- 插件 DX 与「组件库目录」模型优先；不扩展一控件一包。  
- 无「经 options 传回调」的隐含承诺。  
- Playground / 宿主 Vite 需加载 propsSchema 插件以便 transform 工作区源码。

## Changelog

- 2026-12-14：Accepted；propsToSchema + 目录扫描；删除 control-file-ref 包；立项初衷写明。  
- 2026-12-14：包改名 — 删除 `designer-nuxt-ui`；`vue-nuxt-ui`→`vue-nuxt`；`jsonforms-nuxt-ui`→`jsonforms-nuxt`；`designer-react-css`→`react-shadcn`。  
- 2026-12-29：写明 `propsSchema` 只包含组件自己的设置，不含 JSON Schema / JSON Forms 已处理的属性。
