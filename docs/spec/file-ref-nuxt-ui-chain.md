# Spec：file-ref → Nuxt UI 链路

> 状态：**Accepted**（2026-12-11；2026-12-14 对齐 ADR-0016 控件 / 适配拆分）  
> 相关：[ADR-0015](../adr/0015-file-ref-nuxt-ui-playground.md)、[ADR-0016](../adr/0016-control-props-schema-adapter-split.md)、[control propsSchema](./control-props-schema-adapter.md)

## 范围

第一条完整链路只覆盖：

- JSON Schema `string` + `format: "file-ref"`
- Vue 设计器 + Nuxt UI chrome
- 由 **生成 propsSchema** 驱动的 options 编辑
- playground 内的 Nuxt UI JSON Forms **适配层** renderer（包装业务控件包）

其他 UI 库与框架不在本 spec 内。

## 包分工（演示用；主产品是工具）

| 包 | 职责 |
| --- | --- |
| `@jsonforms-studio/props-schema` | **主产品**：目录扫描 `propsToSchema` 的 Vite 插件 |
| `@jsonforms-studio/jsonforms-nuxt` | JSON Forms Nuxt UI **组件库**（含 file-ref 控件 + `fileRefProps` + testers） |
| `apps/playground` | `defineRender` options 槽 + JSON Forms 预览 |

**无**独立 `@jsonforms-studio/control-file-ref-*` 包。消费者应在自己的 UI 组件库目录中用同一插件模式。

## 设计器

宿主注册 `defineOptionsRender` 覆盖 `options` 槽：一条注册同时携带 **tester + renderer + 业务 `propsSchema`**（`fileRefProps`）。匹配后 shell 注入 `OptionsSlotProps.propsSchema`；renderer 是通用 `PropsSchemaOptions`（JsonForms + `nuxtUiRenderers`），写回 `uiSchema.options`。

```ts
defineOptionsRender({
  name: "file-ref-options",
  tester: rankWith(
    10,
    isSlot("options"),
    uiSchemaIsControl(),
    schemaTypeIs("string"),
    schemaFormatIs("file-ref"),
  ),
  renderer: PropsSchemaOptions,
  propsSchema: fileRefProps,
})
```

`options` 槽的 tester 与 renderer props 包含选中 `uiSchema` 与解析后的 `jsonSchema`。

## 消费

playground 把当前步骤的 panel ui-schema 传给 `@jsonforms/vue`。renderer set 来自 `@jsonforms-studio/jsonforms-nuxt`。

file-ref renderer 的 tester 要求 string control 且 schema `format === "file-ref"`，rank 高于普通 string control。渲染时读取可序列化的 `uischema.options`（来自 `fileRefProps`），交给库内 `FileRefField`。

主要 options（均可经设计器 JSON Forms 编辑）：

| 字段 | 含义 | 默认 |
| --- | --- | --- |
| `maxUploads` | 引用数量上限 | `1` |
| `presentation` | `card`（OCR 主界面）/ `list` | `card` |
| `dragEnabled` | 拖拽添加与排序 | `true` |
| `ocrEnabled` | OCR 表面提示（徽标等；宿主负责实际 OCR） | `true` |
| `ocrLanguage` | `auto` / `zh` / `en` | `auto` |
| `cardAspect` | `auto` / `id-card` / `a4` | `id-card` |
| `accept` | 文件选择 accept | `image/*,application/pdf` |
| `showPreview` | 卡片占位预览 | `true` |

字段显示当前上限，并阻止超过该数量的本地选择。`maxUploads` 变小且已有引用超出时，保留前 N 个引用。

## Stub

上传不访问服务器。选择文件后写入 `local:<filename>`。`maxUploads === 1` 时数据是单个字符串；否则是 JSON 数组字符串。OCR 本身由宿主执行；控件只暴露可序列化配置与卡片/拖拽表面。

## 运行

```bash
pnpm --filter @jsonforms-studio/playground dev
```

地址：`http://127.0.0.1:4340`
