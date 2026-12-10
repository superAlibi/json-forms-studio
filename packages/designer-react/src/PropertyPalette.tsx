/** @jsxImportSource react */
import type { PaletteSlotProps } from "@jfs/core"

export function PropertyPalette(props: PaletteSlotProps) {
  return (
    <aside className="jfs-react-palette" data-testid="react-palette">
      <h2>Properties</h2>
      {!props.hasSchema ? (
        <p className="jfs-react-muted">Import a json-schema to populate the tree.</p>
      ) : props.propertyTree.length === 0 ? (
        <p className="jfs-react-muted">No draggable properties.</p>
      ) : (
        <ul>
          {props.propertyTree.map((node) => (
            <li key={node.scope ?? node.key}>
              <strong>{node.title ?? node.key}</strong>
              <span className="jfs-react-muted"> {node.scope}</span>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}
