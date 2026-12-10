/** @jsxImportSource react */
import type { InspectorSlotProps } from "@jfs/core"

export function CustomRightInspector(props: InspectorSlotProps) {
  return (
    <aside
      className="jfs-custom-slot jfs-custom-slot--right"
      data-testid="custom-right-inspector-react"
    >
      <div>
        <h2>Custom right inspector</h2>
        <p className="jfs-muted">
          <code>defineRender</code> · <code>isSlot(&quot;inspector&quot;)</code> —
          receives selected <code>uiSchema</code> + resolved{" "}
          <code>jsonSchema</code> (plus hierarchy / available-property schema).
        </p>
      </div>

      <div>
        <h3>Selection type</h3>
        {props.selectionType ? (
          <p>
            <code>{props.selectionType}</code>
            {props.selection ? (
              <span className="jfs-muted"> · path {props.selection}</span>
            ) : null}
          </p>
        ) : (
          <p className="jfs-muted">
            Nothing selected — click a node in the canvas.
          </p>
        )}
      </div>

      <div>
        <h3>uiSchema (selected node)</h3>
        {props.uiSchema ? (
          <pre>{JSON.stringify(props.uiSchema, null, 2)}</pre>
        ) : (
          <p className="jfs-muted">null until a canvas selection exists.</p>
        )}
      </div>

      <div>
        <h3>jsonSchema (resolved from scope)</h3>
        {props.jsonSchema ? (
          <pre>{JSON.stringify(props.jsonSchema, null, 2)}</pre>
        ) : (
          <p className="jfs-muted">
            Explicit <code>null</code> when not a Control or scope cannot
            resolve.
          </p>
        )}
      </div>

      <div>
        <h3>Hierarchy</h3>
        {props.selectionHierarchy.length ? (
          <ol>
            {props.selectionHierarchy.map((level) => (
              <li key={level.path}>
                <strong>{level.kind}</strong> · {level.type}{" "}
                <span className="jfs-muted">{level.label}</span>{" "}
                <code>{level.path}</code>
              </li>
            ))}
          </ol>
        ) : (
          <p className="jfs-muted">Empty until a canvas selection exists.</p>
        )}
      </div>

      <div>
        <h3>Available properties schema</h3>
        {props.availablePropertiesSchema ? (
          <pre>{JSON.stringify(props.availablePropertiesSchema, null, 2)}</pre>
        ) : (
          <p className="jfs-muted">No schema until a node is selected.</p>
        )}
      </div>
    </aside>
  )
}
