/** @jsxImportSource react */
import { resolveSelection, selectionLabel, type InspectorSlotProps } from "@jfs/core"

export function InspectorPanel(props: InspectorSlotProps) {
  const target = resolveSelection(props.doc, props.selection)
  return (
    <aside className="jfs-react-inspector" data-testid="react-inspector">
      <h2>Inspector</h2>
      {!target ? (
        <p className="jfs-react-muted">
          Select a node, or{" "}
          <button type="button" onClick={props.onSelectPanel}>
            edit panel root
          </button>
          .
        </p>
      ) : (
        <div>
          <p>
            <strong>{selectionLabel(target)}</strong>
          </p>
          <p className="jfs-react-muted">{target.kind}</p>
          {props.selection && props.selection !== "panel" ? (
            <button type="button" onClick={() => props.onRemove(props.selection!)}>
              Remove
            </button>
          ) : null}
        </div>
      )}
    </aside>
  )
}
