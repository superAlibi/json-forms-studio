/** @jsxImportSource react */
import type { PaletteSlotProps } from "@jsonforms-studio/core"

export function CustomLeftPalette(props: PaletteSlotProps) {
  return (
    <aside className="jfs-custom-slot" data-testid="custom-left-palette-react">
      <div>
        <h2>自定义左栏 palette</h2>
        <p className="jfs-muted">
          <code>defineRender</code> · <code>isSlot(&quot;palette&quot;)</code> —
          接收原始 json-schema、containers 与 DnD 规则。设计器包只编辑
          ui-schema。
        </p>
      </div>

      <div>
        <h3>容器</h3>
        <ul>
          {props.containers.map((c) => (
            <li key={c.type}>
              <strong>{c.label}</strong> (<code>{c.type}</code>) · 可投放：{" "}
              {c.dropTargets.join(", ")}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3>DnD 指南</h3>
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
        <h3>原始 json-schema</h3>
        <pre>{JSON.stringify(props.jsonSchema, null, 2)}</pre>
      </div>

      <div>
        <h3>属性树</h3>
        {!props.hasSchema ? (
          <p className="jfs-muted">加载 schema 后才会填充 scope。</p>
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
