/**
 * Designer document types aligned with ADR-0005 (v1).
 * Framework-agnostic — no Vue / Nuxt UI types.
 */

export type JsonSchema = Record<string, unknown>

export type LayoutOrientation = "VerticalLayout" | "HorizontalLayout"

/**
 * JSON Forms array Control `options.detail` — item UI schema with
 * **item-relative** Control scopes (ADR-0009). Not a panel nesting layer.
 */
export type ArrayDetailLayout = {
  type: "VerticalLayout" | "HorizontalLayout" | "Group"
  label?: string
  elements: ControlNode[]
}

/** Common JSON Forms Control `options` used by the inspector (extensible). */
export type ControlOptions = {
  readonly?: boolean
  showUnfocusedDescription?: boolean
  /** Array renderer: show up/down reorder buttons. */
  showSortButtons?: boolean
  /** Array renderer: property path used as each item's label. */
  elementLabelProp?: string | string[]
  /**
   * Array-of-object item layout (JSON Forms default array renderer),
   * or a detail mode string (`DEFAULT` / `GENERATED` / `REGISTERED`).
   */
  detail?: ArrayDetailLayout | string
  [key: string]: unknown
}

/** Minimal JSON Forms UI Schema rule subset used for hide/show. */
export type ControlRule = {
  effect: "HIDE" | "SHOW" | "ENABLE" | "DISABLE"
  condition: {
    scope: string
    schema?: unknown
    type?: string
    expectedValue?: unknown
    failWhenUndefined?: boolean
  }
}

export type ControlNode = {
  type: "Control"
  scope: string
  label?: string | boolean
  description?: string
  options?: ControlOptions
  /** JSON Forms visibility/enablement rule (runtime). */
  rule?: ControlRule
}

/** Panel child: a Control or a layout that may itself contain layouts. */
export type LayoutElement = ContainerNode | ControlNode

export type ContainerNode = {
  type: "VerticalLayout" | "HorizontalLayout" | "Group"
  label?: string
  /**
   * VerticalLayout, HorizontalLayout, and Group may nest (ADR-0003).
   * Array `options.detail` stays a separate Control-only layout.
   */
  elements: LayoutElement[]
}

export type PanelNode = {
  type: LayoutOrientation
  elements: LayoutElement[]
}

export type Step = {
  id: string
  /**
   * Short name for tabs / Categorization `Category.label` (ADR-0002).
   * Kept in sync with `title` when the step is edited in the designer.
   */
  label: string
  /** Primary display title (tabs prefer this over `label` when set). */
  title?: string
  /** Optional longer blurb shown under the step heading. */
  description?: string
  /** Icon name for tabs (e.g. Nuxt UI / Lucide `i-lucide-user`). */
  icon?: string
  panel: PanelNode
}

/** Patch fields when editing a step's chrome metadata. */
export type StepPatch = {
  title?: string
  description?: string | null
  icon?: string | null
  /** Optional explicit label; defaults to trimmed title when title is patched. */
  label?: string
}

export type DesignerDocument = {
  version: 1
  jsonSchema: JsonSchema
  steps: Step[]
  activeStepId?: string
}

/**
 * Transient UI selection — not part of DesignerDocument serialization.
 * Path format:
 * - `panel` (root layout)
 * - `root/{i}`
 * - `root/{i}/elements/{j}` and deeper `/elements/{n}` chains
 * - `{controlPath}/detail/{k}` (array Control `options.detail` child)
 */
export type SelectionPath = string

export type DesignerIssue = {
  code: string
  message: string
  path?: string
}

/** Palette / panel drag payload (framework-agnostic). */
export type DragPayload =
  | {
      kind: "palette-container"
      containerType: ContainerNode["type"]
      label?: string
    }
  | {
      kind: "palette-property"
      scope: string
      label?: string | boolean
      /**
       * Schema shape at drag start (ADR-0004).
       * object → Group (+ child Controls); array → array Control; leaf → Control.
       */
      propertyKind?: "leaf" | "object" | "array"
    }
  | {
      kind: "panel-node"
      /**
       * Path: `root/{i}`, nested `…/elements/{j}` chains, or `…/detail/{k}`
       * (array item field inside `options.detail`).
       */
      path: string
    }

export type DropTarget =
  | { location: "root"; index?: number }
  | {
      location: "container"
      /**
       * Path of the container that receives the drop.
       * Preferred when nesting can be deeper than the panel root.
       */
      containerPath?: string
      /**
       * Root child index of a first-level container.
       * Used when `containerPath` is omitted (`root/{containerIndex}`).
       */
      containerIndex?: number
      index?: number
    }
  /**
   * Reorder slot inside an array Control's `options.detail`.
   * `controlPath` is the array Control path — never a detail path itself.
   */
  | { location: "detail"; controlPath: string; index?: number }

export type SchemaPropertyNode = {
  key: string
  scope: string
  schemaType?: string
  title?: string
  /** Scalar / empty object — maps to a single Control. */
  leaf: boolean
  /**
   * Palette drag source. Leaves, object groups, and arrays are draggable;
   * array-item property rows are browse-only (detail scopes, not panel Controls).
   */
  draggable: boolean
  children?: SchemaPropertyNode[]
}

export type ControlPatch = {
  label?: string | boolean | null
  description?: string | null
  options?: ControlOptions | null
  /** Designer hide toggle — maps to JSON Forms `rule.effect = HIDE` only. */
  hide?: boolean
  /** JSON Forms rule; `null` clears the Control rule. */
  rule?: ControlRule | null
}

export type ContainerPatch = {
  type?: ContainerNode["type"]
  label?: string | null
}
