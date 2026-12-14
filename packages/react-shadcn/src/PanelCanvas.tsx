/** @jsxImportSource react */
import type { DesignAreaSlotProps, LayoutElement } from "@jsonforms-studio/core"
import {
  getControlDetail,
  isContainerNode,
  isControlNode,
  NESTING_WARN_DEPTH,
  panelHasDeepNesting,
  type ControlNode,
} from "@jsonforms-studio/core"

function controlCaption(node: ControlNode) {
  return typeof node.label === "string"
    ? node.label
    : node.scope.split("/").pop() || node.scope
}

function ArrayDetailBlock(props: {
  control: ControlNode
  controlPath: string
  selection?: string | null
  onSelect: (path: string) => void
}) {
  const detail = getControlDetail(props.control)
  if (!detail) return null
  return (
    <div
      style={{ marginTop: "0.5rem", paddingLeft: "0.5rem" }}
      data-testid="array-detail-children"
      data-control-path={props.controlPath}
    >
      <p className="jfs-react-muted" style={{ fontSize: "0.7rem", margin: "0 0 0.35rem" }}>
        Array item fields
      </p>
      {detail.elements.map((child, k) => {
        const detailPath = `${props.controlPath}/detail/${k}`
        return (
          <div
            key={detailPath}
            className="jfs-react-node"
            data-selected={props.selection === detailPath ? "true" : "false"}
            data-testid={`detail-node-${k}`}
            onClick={(e) => {
              e.stopPropagation()
              props.onSelect(detailPath)
            }}
          >
            Array item · {controlCaption(child)}
            <div className="jfs-react-muted" style={{ fontSize: "0.7rem" }}>
              {child.scope}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function LayoutNode(props: {
  node: LayoutElement
  path: string
  selection?: string | null
  onSelect: (path: string) => void
}) {
  const selected = props.selection === props.path
  if (isControlNode(props.node)) {
    const detail = getControlDetail(props.node)
    return (
      <div
        className="jfs-react-node"
        data-selected={selected ? "true" : "false"}
        data-array-control={detail ? "true" : undefined}
        data-path={props.path}
        onClick={(e) => {
          e.stopPropagation()
          props.onSelect(props.path)
        }}
      >
        {detail ? "Array · " : "Control · "}
        {controlCaption(props.node)}
        <div className="jfs-react-muted" style={{ fontSize: "0.7rem" }}>
          {props.node.scope}
        </div>
        {detail ? (
          <ArrayDetailBlock
            control={props.node}
            controlPath={props.path}
            selection={props.selection}
            onSelect={props.onSelect}
          />
        ) : null}
      </div>
    )
  }
  if (isContainerNode(props.node)) {
    return (
      <div
        className="jfs-react-node"
        data-selected={selected ? "true" : "false"}
        data-path={props.path}
        data-container-type={props.node.type}
        onClick={(e) => {
          e.stopPropagation()
          props.onSelect(props.path)
        }}
      >
        {props.node.type}
        {props.node.label ? ` · ${props.node.label}` : ""}
        <div
          className="jfs-react-canvas__nodes"
          style={{ marginTop: "0.5rem" }}
          data-testid="react-container-children"
        >
          {props.node.elements.map((child, index) => (
            <LayoutNode
              key={`${props.path}/elements/${index}`}
              node={child}
              path={`${props.path}/elements/${index}`}
              selection={props.selection}
              onSelect={props.onSelect}
            />
          ))}
        </div>
      </div>
    )
  }
  return null
}

export function PanelCanvas(props: DesignAreaSlotProps) {
  const panel = props.panel
  if (!panel) {
    return <p className="jfs-react-muted">No active panel.</p>
  }

  return (
    <div className="jfs-react-canvas" data-testid="react-design-area">
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
        <div>
          <strong>{props.stepLabel ?? "Panel"}</strong>
          <p className="jfs-react-muted">{props.orientation}</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button type="button" onClick={props.onSelectPanel}>
            Panel root
          </button>
          <button type="button" onClick={props.onToggleOrientation}>
            Flip orientation
          </button>
        </div>
      </div>
      {panelHasDeepNesting(panel) ? (
        <p
          className="jfs-react-muted"
          data-testid="nesting-depth-warning"
          role="status"
          style={{ marginBottom: "0.75rem" }}
        >
          This design is not reasonable enough: layout nesting reaches depth{" "}
          {NESTING_WARN_DEPTH} or more. Editing is still allowed.
        </p>
      ) : null}
      {panel.elements.length === 0 ? (
        <p className="jfs-react-muted">Drop controls here (Vue demo has full DnD).</p>
      ) : (
        <div className="jfs-react-canvas__nodes" data-testid="panel-root-list">
          {panel.elements.map((node, index) => (
            <LayoutNode
              key={`root/${index}`}
              node={node}
              path={`root/${index}`}
              selection={props.selection}
              onSelect={props.onSelect}
            />
          ))}
        </div>
      )}
    </div>
  )
}
