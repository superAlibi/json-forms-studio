/**
 * Designer document types aligned with ADR-0005 (v1).
 * Framework-agnostic — no Vue / Nuxt UI types.
 */

export type JsonSchema = Record<string, unknown>

export type LayoutOrientation = "VerticalLayout" | "HorizontalLayout"

/** Common JSON Forms Control `options` used by the inspector (extensible). */
export type ControlOptions = {
  readonly?: boolean
  hide?: boolean
  showUnfocusedDescription?: boolean
  [key: string]: unknown
}

export type ControlNode = {
  type: "Control"
  scope: string
  label?: string | boolean
  description?: string
  options?: ControlOptions
}

export type ContainerNode = {
  type: "VerticalLayout" | "HorizontalLayout" | "Group"
  label?: string
  /** Nested containers are forbidden (ADR-0003). */
  elements: ControlNode[]
}

export type PanelNode = {
  type: LayoutOrientation
  elements: Array<ContainerNode | ControlNode>
}

export type Step = {
  id: string
  label: string
  panel: PanelNode
}

export type DesignerDocument = {
  version: 1
  jsonSchema: JsonSchema
  steps: Step[]
  activeStepId?: string
}

/**
 * Transient UI selection — not part of DesignerDocument serialization.
 * Path format: `root/{i}` or `root/{i}/elements/{j}` or `panel` (root layout).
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
    }
  | {
      kind: "panel-node"
      /** Path: `root/{i}` or `root/{i}/elements/{j}` */
      path: string
    }

export type DropTarget =
  | { location: "root"; index?: number }
  | { location: "container"; containerIndex: number; index?: number }

export type SchemaPropertyNode = {
  key: string
  scope: string
  schemaType?: string
  title?: string
  /** Only leaves are draggable (ADR-0004). */
  leaf: boolean
  children?: SchemaPropertyNode[]
}

export type ControlPatch = {
  label?: string | boolean | null
  description?: string | null
  options?: ControlOptions | null
}

export type ContainerPatch = {
  type?: ContainerNode["type"]
  label?: string | null
}
