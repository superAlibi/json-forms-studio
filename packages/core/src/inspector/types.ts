/**
 * Framework-agnostic Inspector property-group metadata (ADR-0010).
 *
 * Layout rule: top-level scalar Control fields first; deep objects such as
 * `options` and `rule` each become their own group below.
 */

export type InspectorGroupId = "basic" | "options" | "rule"

/** `scalars` = top-level non-object fields; `object` = nested Control object. */
export type InspectorGroupKind = "scalars" | "object"

export type InspectorFieldControl =
  | "text"
  | "textarea"
  | "checkbox"
  | "select"
  | "readonly-text"
  | "hint"

export type InspectorFieldOption = {
  value: string
  label: string
}

/**
 * Stable field ids consumed by designer hosts.
 * `options.*` and `rule.*` map into their object groups.
 */
export type InspectorFieldId =
  | "scope"
  | "label"
  | "description"
  | "path"
  | "array-item-hint"
  | "options.readonly"
  | "options.showUnfocusedDescription"
  | "options.showSortButtons"
  | "options.elementLabelProp"
  | "options.detail"
  | "rule.hide"
  | "rule.scope"
  | "rule.operator"
  | "rule.const"
  | "rule.effect"

export type InspectorFieldDef = {
  id: InspectorFieldId
  label: string
  control: InspectorFieldControl
  description?: string
  /** Parent deep object on the Control (`options` / `rule`). */
  objectKey?: "options" | "rule"
  /** Placeholder / empty hint for text inputs. */
  placeholder?: string
  /** Choices for `select` controls. */
  options?: InspectorFieldOption[]
  testId?: string
}

export type InspectorPropertyGroup = {
  id: InspectorGroupId
  title: string
  kind: InspectorGroupKind
  /** JSON Forms / Control object key for object groups. */
  objectKey?: "options" | "rule"
  description?: string
  /** Optional gloss (e.g. Chinese) shown beside the title. */
  subtitle?: string
  /**
   * Deep-object groups (`options` / `rule`) are collapsible advanced sections.
   * Scalars (`basic`) stay always expanded.
   */
  collapsible?: boolean
  /** When `collapsible`, start collapsed (default true for advanced groups). */
  defaultCollapsed?: boolean
  fields: InspectorFieldDef[]
}
