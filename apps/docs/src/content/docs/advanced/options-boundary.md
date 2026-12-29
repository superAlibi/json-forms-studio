---
title: 高级选项的边界
description: 哪些属性归 JSON Schema 和 JSON Forms，哪些归组件，以及「高级选项」为什么只放组件自己的设置。
---

本页写给开发 UI 组件库的人，以及把设计器接进自己应用的人。它说明一条产品规则的理由和依据，不是上手步骤；上手请看 [快速开始](/guides/getting-started/)。

## 规则

设计器建立在 JSON Forms 之上。检查器里的「高级选项」（`options` 组）只放**组件自己的设置**：

- JSON Schema 自带的属性，以及 JSON Forms 已经处理的属性，不在高级选项里手工设置，保持隐藏。
- UI 组件库通过 `propsSchema` 只导出组件自己的设置，不包含 JSON Forms 已经提供的内容。

这是有意划定的产品范围，不是暂缺的功能。

:::note[当前代码与规则的差异]
`packages/core/src/inspector/groups.ts` 里的 `optionsGroup` 目前仍写死了 `readonly` 和 `showUnfocusedDescription`，数组控件还有 `showSortButtons`、`elementLabelProp` 和只读的 `detail` 摘要。没有用自定义 `options` 子槽替换时，默认检查器仍会显示它们。
:::

## 为什么要有这条边界

### 重复声明的属性可能不起作用

JSON Forms 从固定的位置读取每个属性。以必填为例，[`isRequired`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/mappers/renderer.ts#L107-L131) 只看父级 JSON Schema 的 `required` 数组。如果组件库再导出一个 `required`，设计器会把它写进 `uiSchema.options.required`，而 JSON Forms 不读这个位置。用户打开了开关，字段仍然不是必填。

### 同名的键会改变 JSON Forms 的行为

`uiSchema.options` 由组件和 JSON Forms 共用，类型是 [`{ [key: string]: any }`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/models/uischema.ts#L211-L224)，没有命名空间隔开两者。

- **`readonly`**：[`isInherentlyEnabled`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/mappers/util.ts#L10-L43) 先看 `options.readonly`，再看 JSON Schema 的 `readOnly`。因此 `options.readonly: false` 会让 schema 里标了 `readOnly: true` 的字段变回可编辑。官方文档也写明了这个 [判断顺序](https://jsonforms.io/docs/readonly#evaluation-order)。
- **`format`**：[`isDateControl`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/testers/testers.ts#L431-L434) 同时检查 schema 的 `format` 和 `options.format`。组件若用 `format: "date"` 表示自己的显示格式，这个字段就会匹配日期控件。

### 组件自己的设置，只有组件库知道

JSON Forms 不知道一个评分组件最多几颗星，也不知道一个上传组件用卡片还是列表展示。这些信息必须由组件库声明，设计器才能生成对应的表单。`propsSchema` 就是为此设计的：它描述组件的可序列化设置，由设计器写入 `uiSchema.options`，再由组件在运行时读回（见 [ADR-0016](https://github.com/superAlibi/json-forms-studio/blob/main/docs/adr/0016-control-props-schema-adapter-split.md)）。

## 归 JSON Schema 的属性

这些属性描述数据本身，写在字段的 JSON Schema 里。JSON Forms 读取后交给控件。

| 关键字 | JSON Forms 怎样使用 |
| --- | --- |
| [`type`](https://json-schema.org/understanding-json-schema/reference/type)、[`format`](https://json-schema.org/understanding-json-schema/reference/type#format) | [`schemaTypeIs`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/testers/testers.ts#L177) 和 [`formatIs`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/testers/testers.ts#L189) 据此选择控件 |
| [`title`](https://json-schema.org/understanding-json-schema/reference/annotations) | ui-schema 没有写 `label` 时，[`createLabelDescriptionFrom`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/util/label.ts#L57-L78) 用它作标签 |
| [`description`](https://json-schema.org/understanding-json-schema/reference/annotations) | [`mapStateToControlProps`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/mappers/renderer.ts#L578) 传给控件的 `description` |
| [`default`](https://json-schema.org/understanding-json-schema/reference/annotations) | [`createDefaultValue`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/mappers/renderer.ts#L169-L177) 生成初始值，例如新增数组项时 |
| [`enum`](https://json-schema.org/understanding-json-schema/reference/enum)、[`oneOf`](https://json-schema.org/understanding-json-schema/reference/combining#oneOf) | [`mapStateToEnumControlProps`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/mappers/renderer.ts#L681) 和 [`mapStateToOneOfEnumControlProps`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/mappers/renderer.ts#L714) 生成候选项 |
| [`required`](https://json-schema.org/understanding-json-schema/reference/object#required) | [`isRequired`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/mappers/renderer.ts#L107-L131) 算出控件的 `required` |
| [`readOnly`](https://json-schema.org/understanding-json-schema/reference/annotations) | [`isInherentlyEnabled`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/mappers/util.ts#L10-L43) 算出控件的 `enabled` |
| [`minimum`、`maximum`](https://json-schema.org/understanding-json-schema/reference/numeric#range)，[`minLength`、`maxLength`](https://json-schema.org/understanding-json-schema/reference/string#length)，[`pattern`](https://json-schema.org/understanding-json-schema/reference/string#regexp) | [`validate`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/util/validator.ts#L41-L53) 调用 Ajv 校验，结果进入控件的 `errors`（见 [校验文档](https://jsonforms.io/docs/validation)） |

## 归 JSON Forms 的属性

### ui-schema 元素上的字段

| 字段 | 由谁处理 |
| --- | --- |
| [`scope`](https://jsonforms.io/docs/uischema/controls#scope-string) | [`composeWithUi`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/util/uischema.ts#L98) 换算成数据路径 `path` |
| [`label`](https://jsonforms.io/docs/uischema/controls#label-string--boolean) | [`createLabelDescriptionFrom`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/util/label.ts#L57-L78)，优先于 schema 的 `title` |
| [`rule`](https://jsonforms.io/docs/uischema/rules) | [`isVisible`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/util/runtime.ts#L176) 和 [`isEnabled`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/util/runtime.ts#L189) |
| [`i18n`](https://jsonforms.io/docs/i18n#key) | [`getI18nKeyPrefix`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/i18n/i18nUtil.ts#L41)，用来查找标签、描述和错误的译文 |

### `options` 里的键

| 键 | 由谁处理 |
| --- | --- |
| [`readonly`](https://jsonforms.io/docs/readonly#ui-schema-option)（也接受 `readOnly`） | [`isInherentlyEnabled`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/mappers/util.ts#L10-L43) |
| [`detail`](https://jsonforms.io/docs/uischema/controls#the-detail-option) | [`findUISchema`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/reducers/reducers.ts#L58) 决定数组项使用哪份 ui-schema |
| [`format`](https://jsonforms.io/docs/date-time-picker) | [`isDateControl`、`isTimeControl`、`isDateTimeControl`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/testers/testers.ts#L431-L454) |
| `multi` | [`isMultiLineControl`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/testers/testers.ts#L421-L424) |
| `slider` | [`isRangeControl`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/testers/testers.ts#L618-L628) |
| `showUnfocusedDescription` | 默认值在 [`configDefault`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/configDefault.ts#L26-L48)，由 [`isDescriptionHidden`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/mappers/renderer.ts#L303-L313) 判断 |
| `hideRequiredAsterisk` | 默认值在 [`configDefault`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/configDefault.ts#L26-L48)，由 [`computeLabel`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/mappers/renderer.ts#L142-L148) 使用 |
| `restrict`、`trim` | 默认值在 [`configDefault`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/configDefault.ts#L26-L48)，由官方渲染器读取，例如 [Material 文本框](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/material-renderers/src/mui-controls/MuiInputText.tsx#L74-L84) |
| [`showSortButtons`](https://jsonforms.io/docs/uischema/controls#sorting-buttons-showsortbuttons) | 官方渲染器，例如 [Material](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/material-renderers/src/layouts/ExpandPanelRenderer.tsx#L137-L140) 和 [Vuetify](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/vue-vuetify/src/layouts/ArrayLayoutRenderer.vue#L84) |
| [`elementLabelProp`](https://jsonforms.io/docs/uischema/controls#label-for-array-elements-elementlabelprop) | 官方渲染器，例如 [Material](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/material-renderers/src/layouts/MaterialArrayLayout.tsx#L116) |

`showSortButtons` 和 `elementLabelProp` 不由 `@jsonforms/core` 读取。它们写在 JSON Forms 官方的 Control 选项文档里，由官方渲染器实现，所以也归 JSON Forms。

### 运行时传给控件的值

[`mapStateToControlProps`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/mappers/renderer.ts#L578) 会算好 `data`、`path`、`label`、`description`、`errors`、`required`、`visible` 和 `enabled` 等值，再传给控件。组件可以接收它们，但它们是运行结果，不是可配置的设置，不要写进 `propsSchema`。

## 归组件的属性

剩下的就是组件自己的设置。一个属性同时满足下面三条，才应该导出：

1. JSON Schema 没有对应的关键字。
2. JSON Forms 没有处理它，上面的表格里也没有同名的键。
3. 它可以序列化成 JSON（见 [propsSchema Vite 插件](/guides/props-schema-vite-plugin/)）。

仓内的 [`FileRefControlProps`](https://github.com/superAlibi/json-forms-studio/blob/main/packages/jsonforms-nuxt/src/controls/file-ref/fileRefProps.ts) 就是这样写的，例如 `maxUploads`、`presentation` 和 `dragEnabled`。

## 示例：评分组件

### 正确：只声明组件自己的设置

```ts
import { propsToSchema } from "@jsonforms-studio/props-schema"

export interface RatingControlProps {
  /**
   * 最多几颗星
   * @default 5
   * @minimum 1
   * @maximum 10
   */
  max?: number
  /** @default "star" */
  icon?: "star" | "heart"
  /** 允许半颗星 */
  allowHalf?: boolean
}

export const ratingProps = propsToSchema<RatingControlProps>()
```

这里的 `@minimum` 和 `@maximum` 限制的是 `max` 这项设置，不是用户填写的分数。分数的范围仍然写在字段的 JSON Schema 里。

### 错误：重复声明 JSON Forms 的属性

```ts
export interface RatingControlProps {
  max?: number
  icon?: "star" | "heart"

  label?: string // ui-schema 的 label，或 schema 的 title
  description?: string // schema 的 description
  required?: boolean // 父级 schema 的 required
  readonly?: boolean // 会覆盖 schema 的 readOnly
  errors?: string // JSON Forms 的校验结果
  showUnfocusedDescription?: boolean // JSON Forms 的显示配置
}
```

`propsToSchema` **不会**替你去掉这些属性，它们会原样出现在生成的 `propsSchema` 里。生成器默认只排除函数、事件、slots，以及 `key`、`ref`、`class`、`className`、`style`、`modelValue` 和 `value`。

### 组件需要接收这些值时

把设置和运行时的值分成两个类型，只把设置交给 `propsToSchema`：

```ts
// 组件实际接收的 props。运行时的值由 JSON Forms 控件传入。
interface RatingFieldProps extends RatingControlProps {
  modelValue?: number
  label?: string
  required?: boolean
  disabled?: boolean
}
```

不方便拆分类型时，可以用插件的 `excludeProps` 选项按名称排除。它对 `input` 目录下的所有组件生效。

## 隐藏的属性在哪里设置

| 想做的事 | 设置的地方 |
| --- | --- |
| 改标签 | 检查器的「控件」组，或 JSON Schema 的 `title` |
| 设为只读 | JSON Schema 的 `readOnly`，或 JSON Forms [整个表单的 `readonly`](https://jsonforms.io/docs/readonly#form-wide) |
| 按条件显示、隐藏、启用或禁用 | 检查器的「条件副作用」组，写入 `rule` |
| 改必填、取值范围或候选项 | JSON Schema，可以用 [json-schema-editor](https://github.com/superAlibi/json-schema-editor) 编辑 |
| 改数组项里的字段 | 在画布上编辑，写入 `options.detail`（见 [ADR-0009](https://github.com/superAlibi/json-forms-studio/blob/main/docs/adr/0009-array-detail-canvas-editing.md)） |
| 统一调整 `showUnfocusedDescription` 等显示配置 | JSON Forms 的 [`config`](https://github.com/eclipsesource/jsonforms/blob/v3.6.0/packages/core/src/reducers/config.ts#L31-L44)，对整个表单生效 |

隐藏只影响检查器。ui-schema 里已经写好的这些键，JSON Forms 仍会照常读取。

## 依据的版本与决策

本页的 JSON Forms 行为按仓库安装的 3.6.0 版源码核对，源码链接都固定在 `v3.6.0` 标签。

- [ADR-0010](https://github.com/superAlibi/json-forms-studio/blob/main/docs/adr/0010-inspector-property-groups.md)：检查器分为控件基础字段、`options` 和 `rule` 三组
- [ADR-0013](https://github.com/superAlibi/json-forms-studio/blob/main/docs/adr/0013-define-render-selection-context.md)：`options` 子槽怎样拿到 `propsSchema`
- [ADR-0016](https://github.com/superAlibi/json-forms-studio/blob/main/docs/adr/0016-control-props-schema-adapter-split.md)：`propsSchema` 只描述可序列化的组件设置

接线方法见 [右边面板（inspector）](/guides/inspector-slots/)。
