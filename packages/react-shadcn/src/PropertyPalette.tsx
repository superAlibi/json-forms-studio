/** @jsxImportSource react */
import type { ComponentType } from "react"
import type {
  ContainerSlotProps,
  PaletteSlotProps,
  PropertySlotProps,
} from "@jsonforms-studio/core"
import { useTranslation } from "./i18n"

export type PropertyPaletteProps = PaletteSlotProps & {
  containerRenderer?: ComponentType<ContainerSlotProps>
  propertyRenderer?: ComponentType<PropertySlotProps>
  containerSlotProps?: ContainerSlotProps
  propertySlotProps?: PropertySlotProps
}

export function PropertyPalette(props: PropertyPaletteProps) {
  const t = useTranslation()
  const {
    containerRenderer: ContainerOverride,
    propertyRenderer: PropertyOverride,
    containerSlotProps,
    propertySlotProps,
    ...palette
  } = props

  return (
    <aside className="jfs-react-palette" data-testid="react-palette">
      {ContainerOverride && containerSlotProps ? (
        <div data-slot-override="container">
          <ContainerOverride {...containerSlotProps} />
        </div>
      ) : (
        <div data-testid="palette-containers-default">
          <h2>{t.containers}</h2>
          <ul>
            {palette.containers.map((item) => (
              <li key={item.type}>
                <strong>{item.label}</strong>
                <span className="jfs-react-muted"> {item.type}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {PropertyOverride && propertySlotProps ? (
        <div data-slot-override="property">
          <PropertyOverride {...propertySlotProps} />
        </div>
      ) : (
        <div data-testid="palette-properties-default">
          <h2>{t.properties}</h2>
          {!palette.hasSchema ? (
            <p className="jfs-react-muted">{t.importSchemaEmpty}</p>
          ) : palette.propertyTree.length === 0 ? (
            <p className="jfs-react-muted">{t.schemaNoProperties}</p>
          ) : (
            <ul>
              {palette.propertyTree.map((node) => (
                <li key={node.scope ?? node.key}>
                  <strong>{node.title ?? node.key}</strong>
                  <span className="jfs-react-muted"> {node.scope}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </aside>
  )
}
