/** @jsxImportSource react */
import type { DesignAreaSlotProps } from "@jfs/core"
import {
  getControlDetail,
  isContainerNode,
  isControlNode,
  type ControlNode,
} from "@jfs/core"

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
      {panel.elements.length === 0 ? (
        <p className="jfs-react-muted">Drop controls here (Vue demo has full DnD).</p>
      ) : (
        <div className="jfs-react-canvas__nodes" data-testid="panel-root-list">
          {panel.elements.map((node, index) => {
            const path = `root/${index}`
            const selected = props.selection === path
            if (isControlNode(node)) {
              const detail = getControlDetail(node)
              return (
                <div
                  key={path}
                  className="jfs-react-node"
                  data-selected={selected ? "true" : "false"}
                  data-array-control={detail ? "true" : undefined}
                  onClick={() => props.onSelect(path)}
                >
                  {detail ? "Array · " : "Control · "}
                  {controlCaption(node)}
                  <div className="jfs-react-muted" style={{ fontSize: "0.7rem" }}>
                    {node.scope}
                  </div>
                  {detail ? (
                    <ArrayDetailBlock
                      control={node}
                      controlPath={path}
                      selection={props.selection}
                      onSelect={props.onSelect}
                    />
                  ) : null}
                </div>
              )
            }
            if (isContainerNode(node)) {
              return (
                <div
                  key={path}
                  className="jfs-react-node"
                  data-selected={selected ? "true" : "false"}
                  onClick={() => props.onSelect(path)}
                >
                  {node.type}
                  <div
                    className="jfs-react-canvas__nodes"
                    style={{ marginTop: "0.5rem" }}
                  >
                    {node.elements.map((child, j) => {
                      const childPath = `${path}/elements/${j}`
                      if (!isControlNode(child)) return null
                      const childDetail = getControlDetail(child)
                      return (
                        <div
                          key={childPath}
                          className="jfs-react-node"
                          data-selected={
                            props.selection === childPath ? "true" : "false"
                          }
                          data-array-control={childDetail ? "true" : undefined}
                          onClick={(e) => {
                            e.stopPropagation()
                            props.onSelect(childPath)
                          }}
                        >
                          {childDetail ? "Array · " : ""}
                          {controlCaption(child)}
                          <div
                            className="jfs-react-muted"
                            style={{ fontSize: "0.7rem" }}
                          >
                            {child.scope}
                          </div>
                          {childDetail ? (
                            <ArrayDetailBlock
                              control={child}
                              controlPath={childPath}
                              selection={props.selection}
                              onSelect={props.onSelect}
                            />
                          ) : null}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            }
            return null
          })}
        </div>
      )}
    </div>
  )
}
