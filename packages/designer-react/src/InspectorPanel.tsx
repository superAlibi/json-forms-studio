/** @jsxImportSource react */
import {
  buildControlInspectorGroups,
  isDetailPath,
  patchFromInspectorField,
  readControlInspectorField,
  resolveSelection,
  selectionLabel,
  type InspectorFieldDef,
  type InspectorFieldId,
  type InspectorPropertyGroup,
  type InspectorSlotProps,
} from "@jfs/core"

function FieldEditor(props: {
  field: InspectorFieldDef
  value: string | boolean
  onChange: (fieldId: InspectorFieldId, value: unknown) => void
}) {
  const { field, value, onChange } = props
  if (field.control === "hint") {
    return (
      <p className="jfs-react-hint" data-testid={field.testId}>
        {field.description ?? field.label}
      </p>
    )
  }
  if (field.control === "readonly-text") {
    return (
      <label className="jfs-react-field">
        <span>{field.label}</span>
        <code data-testid={field.testId}>{String(value)}</code>
      </label>
    )
  }
  if (field.control === "checkbox") {
    return (
      <label className="jfs-react-field jfs-react-field--check">
        <input
          type="checkbox"
          checked={Boolean(value)}
          data-testid={field.testId}
          onChange={(e) => onChange(field.id, e.target.checked)}
        />
        <span>
          {field.objectKey ? `${field.objectKey}.${field.label}` : field.label}
        </span>
      </label>
    )
  }
  if (field.control === "textarea") {
    return (
      <label className="jfs-react-field">
        <span>{field.label}</span>
        <textarea
          rows={2}
          value={String(value)}
          data-testid={field.testId}
          onChange={(e) => onChange(field.id, e.target.value)}
        />
      </label>
    )
  }
  return (
    <label className="jfs-react-field">
      <span>{field.label}</span>
      <input
        type="text"
        value={String(value)}
        placeholder={field.placeholder}
        data-testid={field.testId}
        onChange={(e) => onChange(field.id, e.target.value)}
      />
    </label>
  )
}

function ControlGroups(props: {
  groups: InspectorPropertyGroup[]
  read: (field: InspectorFieldDef) => string | boolean
  onChange: (fieldId: InspectorFieldId, value: unknown) => void
}) {
  return (
    <div className="jfs-react-inspector-groups" data-testid="inspector-control">
      {props.groups.map((group) => (
        <section
          key={group.id}
          className="jfs-react-inspector-group"
          data-testid={`inspector-group-${group.id}`}
          data-group-kind={group.kind}
          data-object-key={group.objectKey}
        >
          <header>
            <h3>{group.title}</h3>
            {group.description ? <p>{group.description}</p> : null}
          </header>
          <div className="jfs-react-inspector-group__fields">
            {group.fields.map((field) => (
              <FieldEditor
                key={field.id}
                field={field}
                value={props.read(field)}
                onChange={props.onChange}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function InspectorPanel(props: InspectorSlotProps) {
  const target = resolveSelection(props.doc, props.selection)

  const controlGroups =
    target?.kind === "control"
      ? buildControlInspectorGroups({
          control: target.node,
          path: target.path,
          jsonSchema: props.doc.jsonSchema,
        })
      : []

  function onFieldChange(fieldId: InspectorFieldId, value: unknown) {
    if (target?.kind !== "control") return
    const patch = patchFromInspectorField(fieldId, value)
    if (!patch) return
    props.onUpdateControl(target.path, patch)
  }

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
      ) : target.kind === "control" ? (
        <>
          <p>
            <strong>{selectionLabel(target)}</strong>
          </p>
          <ControlGroups
            groups={controlGroups}
            read={(field) =>
              readControlInspectorField(target.node, target.path, field.id)
            }
            onChange={onFieldChange}
          />
          <button
            type="button"
            data-testid="inspector-remove"
            onClick={() => props.onRemove(target.path)}
          >
            {isDetailPath(target.path)
              ? "Remove from array item"
              : "Remove from panel"}
          </button>
        </>
      ) : (
        <div>
          <p>
            <strong>{selectionLabel(target)}</strong>
          </p>
          <p className="jfs-react-muted">{target.kind}</p>
          {props.selection && props.selection !== "panel" ? (
            <button
              type="button"
              data-testid="inspector-remove"
              onClick={() => props.onRemove(props.selection!)}
            >
              Remove
            </button>
          ) : null}
        </div>
      )}
    </aside>
  )
}
