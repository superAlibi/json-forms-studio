/** @jsxImportSource react */
import type { InspectorSlotProps } from "@jsonforms-studio/core"

export function CustomRightInspector(props: InspectorSlotProps) {
  return (
    <aside
      className="jfs-custom-slot jfs-custom-slot--right"
      data-testid="custom-right-inspector-react"
    >
      <div>
        <h2>自定义右栏 inspector</h2>
        <p className="jfs-muted">
          <code>defineRender</code> · <code>isSlot(&quot;inspector&quot;)</code> —
          接收选中的 <code>uiSchema</code> + 解析后的{" "}
          <code>jsonSchema</code>（以及层级 / 可编辑属性 schema）。
        </p>
      </div>

      <div>
        <h3>选中类型</h3>
        {props.selectionType ? (
          <p>
            <code>{props.selectionType}</code>
            {props.selection ? (
              <span className="jfs-muted"> · path {props.selection}</span>
            ) : null}
          </p>
        ) : (
          <p className="jfs-muted">尚未选中 — 在画布点击一个节点。</p>
        )}
      </div>

      <div>
        <h3>uiSchema（选中节点）</h3>
        {props.uiSchema ? (
          <pre>{JSON.stringify(props.uiSchema, null, 2)}</pre>
        ) : (
          <p className="jfs-muted">画布有选中前为 null。</p>
        )}
      </div>

      <div>
        <h3>jsonSchema（由 scope 解析）</h3>
        {props.jsonSchema ? (
          <pre>{JSON.stringify(props.jsonSchema, null, 2)}</pre>
        ) : (
          <p className="jfs-muted">
            非 Control 或无法解析时显式为 <code>null</code>。
          </p>
        )}
      </div>

      <div>
        <h3>层级</h3>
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
          <p className="jfs-muted">有画布选中前为空。</p>
        )}
      </div>

      <div>
        <h3>可编辑属性 schema</h3>
        {props.availablePropertiesSchema ? (
          <pre>{JSON.stringify(props.availablePropertiesSchema, null, 2)}</pre>
        ) : (
          <p className="jfs-muted">选中节点前无 schema。</p>
        )}
      </div>
    </aside>
  )
}
