/** @jsxImportSource react */
import type { PaletteSlotProps } from "@jfs/core"

export function CustomLeftPalette(props: PaletteSlotProps) {
  return (
    <aside className="jfs-custom-slot" data-testid="custom-left-palette-react">
      <div>
        <h2>Custom left palette</h2>
        <p className="jfs-muted">
          <code>defineRender</code> · <code>isSlot(&quot;palette&quot;)</code> —
          receives original json-schema, containers, and DnD rules. Designer
          packages only edit ui-schema.
        </p>
      </div>

      <div>
        <h3>Containers</h3>
        <ul>
          {props.containers.map((c) => (
            <li key={c.type}>
              <strong>{c.label}</strong> (<code>{c.type}</code>) · drop:{" "}
              {c.dropTargets.join(", ")}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3>DnD guide</h3>
        <p>{props.dnd.summary}</p>
        <ul>
          {props.dnd.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className="jfs-muted">
          MIME <code>{props.dnd.mimeType}</code> · kinds{" "}
          <code>{props.dnd.dragPayloadKinds.join(" | ")}</code>
        </p>
      </div>

      <div>
        <h3>Original json-schema</h3>
        <pre>{JSON.stringify(props.jsonSchema, null, 2)}</pre>
      </div>

      <div>
        <h3>Property tree</h3>
        {!props.hasSchema ? (
          <p className="jfs-muted">Load a schema to populate scopes.</p>
        ) : (
          <ul>
            {props.propertyTree.map((node) => (
              <li key={node.scope ?? node.key}>
                {node.title ?? node.key}{" "}
                {node.scope ? <code>{node.scope}</code> : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  )
}
