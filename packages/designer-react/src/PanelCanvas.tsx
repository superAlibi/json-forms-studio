/** @jsxImportSource react */
import type { DesignAreaSlotProps } from "@jfs/core"
import { isContainerNode, isControlNode } from "@jfs/core"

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
        panel.elements.map((node, index) => {
          const path = `root/${index}`
          const selected = props.selection === path
          if (isControlNode(node)) {
            return (
              <div
                key={path}
                className="jfs-react-node"
                data-selected={selected ? "true" : "false"}
                onClick={() => props.onSelect(path)}
              >
                Control · {node.scope}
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
                <div style={{ marginTop: "0.5rem" }}>
                  {node.elements.map((child, j) => {
                    const childPath = `${path}/elements/${j}`
                    const label = isControlNode(child)
                      ? child.scope
                      : "Control"
                    return (
                      <div
                        key={childPath}
                        className="jfs-react-node"
                        data-selected={props.selection === childPath ? "true" : "false"}
                        onClick={(e) => {
                          e.stopPropagation()
                          props.onSelect(childPath)
                        }}
                      >
                        {label}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          }
          return null
        })
      )}
    </div>
  )
}
