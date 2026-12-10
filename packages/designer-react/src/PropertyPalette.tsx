/** @jsxImportSource react */
import type { PaletteSlotProps } from "@jfs/core"
import { useTranslation } from "./i18n"

export function PropertyPalette(props: PaletteSlotProps) {
  const t = useTranslation()
  return (
    <aside className="jfs-react-palette" data-testid="react-palette">
      <h2>{t.properties}</h2>
      {!props.hasSchema ? (
        <p className="jfs-react-muted">{t.importSchemaEmpty}</p>
      ) : props.propertyTree.length === 0 ? (
        <p className="jfs-react-muted">{t.schemaNoProperties}</p>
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
