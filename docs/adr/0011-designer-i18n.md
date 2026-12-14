# ADR-0011：Designer i18n（locale + messages 外部注入）

- Status: **Accepted**
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

设计器 chrome / Inspector 原先硬编码英文文案。产品要求对齐 [superAlibi/json-schema-editor](https://github.com/superAlibi/json-schema-editor) 的 **外部可控 i18n**（`@jse/core` ADR-0004）：宿主可传 `locale` 与部分 `messages`，不必引入 vue-i18n / react-intl。

## Decision

1. **`@jsonforms-studio/core` 拥有文案目录与解析**（与 jse 同形）：
   - `Translation`、`MessageKey`、`MessageOverrides`、`I18nConfig`、`DEFAULT_LOCALE = "en"`
   - 内置 `"en"` / `"zh"`
   - `registerLocale` / `resolveMessages` / `createTranslator` / `translate` / `listRegisteredLocales`
2. **不做完整 i18n 框架**：无命名空间、无复数 ICU、无异步加载、无第三方 i18n 依赖；插值仅 `{param}`。
3. **Inspector 分组**经 `buildControlInspectorGroups({ …, messages })` 本地化 UI 标签；`field.id`（如 `options.readonly`）保持英文路径供 patch。
4. **Vue / React**：
   - 根组件 `DesignerShell` 接受可选 props `locale`、`messages`，内部 `resolveMessages` 后 provide / Context。
   - 亦可祖先 `provideTranslation` / `I18nProvider`；根 props 覆盖该编辑器子树。
5. 行为契约见 [`../specs/i18n.md`](../specs/i18n.md)。

## Consequences

- 宿主可用 `locale="zh"` 或局部覆盖按钮文案，不必 fork 组件。
- 新增 UI 字符串应先加 `Translation` 键再接线；移除最小集键为破坏性变更。

## Alternatives considered

| 方案 | 结论 |
| --- | --- |
| 强制 vue-i18n / react-intl | 否 — 增加依赖与框架分叉 |
| 仅导出完整 en/zh，无 resolve API | 否 — 缺注册与覆盖约定 |
| 与 `@jse/core` 共享同一 npm 包 | 否 — 仓库边界禁止混用；仅对齐接口形态 |
