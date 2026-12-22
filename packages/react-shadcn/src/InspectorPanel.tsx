/** @jsxImportSource react */
import { useEffect, useMemo, useState, type ComponentType } from "react"
import {
  buildControlInspectorGroups,
  isDetailPath,
  patchFromInspectorField,
  readControlInspectorField,
  resolveSelection,
  selectionLabel,
  type InspectorFieldDef,
  type InspectorFieldId,
  type InspectorGroupId,
  type InspectorPropertyGroup,
  type InspectorSlotProps,
  type OptionsSlotProps,
} from "@jsonforms-studio/core"
import { useTranslation } from "./i18n"

export type InspectorPanelProps = InspectorSlotProps & {
  /** Nested `general` (basic) slot override from defineRender. */
  generalRenderer?: ComponentType<InspectorSlotProps>
  /** Nested `options` slot override from defineRender. */
  optionsRenderer?: ComponentType<OptionsSlotProps>
  /** Nested `rule` slot override from defineRender. */
  ruleRenderer?: ComponentType<InspectorSlotProps>
  /**
   * Options override props including business `propsSchema` from the matched
   * defineRender entry.
   */
  optionsSlotProps?: OptionsSlotProps
}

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
  if (field.control === "select") {
    return (
      <label className="jfs-react-field">
        <span>{field.label}</span>
        {field.description ? (
          <p className="jfs-react-field__help">{field.description}</p>
        ) : null}
        <select
          value={String(value)}
          data-testid={field.testId}
          onChange={(e) => onChange(field.id, e.target.value)}
        >
          {(field.options ?? []).map((option) => (
            <option key={`${field.id}:${option.value}`} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    )
  }
  if (field.control === "checkbox") {
    return (
      <div className="jfs-react-field">
        <label className="jfs-react-field--check">
          <input
            type="checkbox"
            checked={Boolean(value)}
            data-testid={field.testId}
            onChange={(e) => onChange(field.id, e.target.checked)}
          />
          <span>{field.label}</span>
        </label>
        {field.description ? (
          <p className="jfs-react-field__help">{field.description}</p>
        ) : null}
      </div>
    )
  }

  const control =
    field.control === "textarea" ? (
      <textarea
        rows={2}
        value={String(value)}
        data-testid={field.testId}
        onChange={(e) => onChange(field.id, e.target.value)}
      />
    ) : field.control === "readonly-text" ? (
      <code data-testid={field.testId}>{String(value)}</code>
    ) : (
      <input
        type="text"
        value={String(value)}
        placeholder={field.placeholder}
        data-testid={field.testId}
        onChange={(e) => onChange(field.id, e.target.value)}
      />
    )

  return (
    <label className="jfs-react-field">
      <span>{field.label}</span>
      {field.description ? (
        <p className="jfs-react-field__help">{field.description}</p>
      ) : null}
      {control}
    </label>
  )
}

function ControlGroups(props: {
  groups: InspectorPropertyGroup[]
  selectionKey: string
  read: (field: InspectorFieldDef) => string | boolean
  onChange: (fieldId: InspectorFieldId, value: unknown) => void
  slotProps: InspectorSlotProps
  optionsSlotProps?: OptionsSlotProps
  generalRenderer?: ComponentType<InspectorSlotProps>
  optionsRenderer?: ComponentType<OptionsSlotProps>
  ruleRenderer?: ComponentType<InspectorSlotProps>
}) {
  const [open, setOpen] = useState<Partial<Record<InspectorGroupId, boolean>>>(
    {},
  )
  useEffect(() => {
    setOpen({})
  }, [props.selectionKey])

  function expanded(group: InspectorPropertyGroup): boolean {
    if (!group.collapsible) return true
    const explicit = open[group.id]
    if (explicit !== undefined) return explicit
    return group.defaultCollapsed === false
  }

  function toggle(group: InspectorPropertyGroup) {
    if (!group.collapsible) return
    setOpen((prev) => ({ ...prev, [group.id]: !expanded(group) }))
  }

  return (
    <div className="jfs-react-inspector-groups" data-testid="inspector-control">
      {props.groups.map((group) => {
        const isOpen = expanded(group)
        // Keep general / options / rule as separate branches (Vue InspectorPanel
        // pattern) so OptionsSlotProps.propsSchema is not required on the
        // InspectorSlotProps overrides.
        const GeneralOverride =
          group.id === "basic" ? props.generalRenderer : undefined
        const OptionsOverride =
          group.id === "options" ? props.optionsRenderer : undefined
        const RuleOverride =
          group.id === "rule" ? props.ruleRenderer : undefined
        const hasOverride = Boolean(
          GeneralOverride || OptionsOverride || RuleOverride,
        )
        return (
          <section
            key={group.id}
            className="jfs-react-inspector-group"
            data-testid={`inspector-group-${group.id}`}
            data-group-kind={group.kind}
            data-object-key={group.objectKey}
            data-collapsible={group.collapsible ? "true" : undefined}
            data-expanded={isOpen ? "true" : "false"}
            data-slot-override={hasOverride ? "true" : undefined}
          >
            {group.collapsible ? (
              <button
                type="button"
                className="jfs-react-inspector-group__toggle"
                data-testid={`inspector-group-toggle-${group.id}`}
                aria-expanded={isOpen}
                onClick={() => toggle(group)}
              >
                <span aria-hidden="true">{isOpen ? "▾" : "▸"}</span>
                <span>
                  <strong>{group.title}</strong>
                  {group.subtitle ? (
                    <span className="jfs-react-inspector-group__subtitle">
                      {" "}
                      （{group.subtitle}）
                    </span>
                  ) : null}
                  {group.description ? <p>{group.description}</p> : null}
                </span>
              </button>
            ) : (
              <header>
                <h3>
                  {group.title}
                  {group.subtitle ? (
                    <span className="jfs-react-inspector-group__subtitle">
                      {" "}
                      （{group.subtitle}）
                    </span>
                  ) : null}
                </h3>
                {group.description ? <p>{group.description}</p> : null}
              </header>
            )}
            {isOpen ? (
              <div className="jfs-react-inspector-group__fields">
                {GeneralOverride ? (
                  <GeneralOverride {...props.slotProps} />
                ) : OptionsOverride ? (
                  <OptionsOverride
                    {...(props.optionsSlotProps ?? {
                      ...props.slotProps,
                      propsSchema: null,
                    })}
                  />
                ) : RuleOverride ? (
                  <RuleOverride {...props.slotProps} />
                ) : (
                  group.fields.map((field) => (
                    <FieldEditor
                      key={field.id}
                      field={field}
                      value={props.read(field)}
                      onChange={props.onChange}
                    />
                  ))
                )}
              </div>
            ) : null}
          </section>
        )
      })}
    </div>
  )
}

export function InspectorPanel(props: InspectorPanelProps) {
  const t = useTranslation()
  const target = resolveSelection(props.doc, props.selection)
  const {
    generalRenderer,
    optionsRenderer,
    ruleRenderer,
    optionsSlotProps,
    ...slotProps
  } = props

  const controlGroups = useMemo(
    () =>
      target?.kind === "control"
        ? buildControlInspectorGroups({
            control: target.node,
            path: target.path,
            jsonSchema: props.doc.jsonSchema,
            messages: t,
          })
        : [],
    [target, props.doc.jsonSchema, t],
  )

  function onFieldChange(fieldId: InspectorFieldId, value: unknown) {
    if (target?.kind !== "control") return
    const patch = patchFromInspectorField(fieldId, value, {
      control: target.node,
      jsonSchema: props.doc.jsonSchema,
    })
    if (!patch) return
    props.onUpdateControl(target.path, patch)
  }

  return (
    <aside className="jfs-react-inspector" data-testid="react-inspector">
      <h2>{t.inspectorTitle}</h2>
      {!target ? (
        <p className="jfs-react-muted">
          {t.selectHint}{" "}
          <button type="button" onClick={props.onSelectPanel}>
            {t.editPanelRoot}
          </button>
        </p>
      ) : target.kind === "control" ? (
        <>
          <p>
            <strong>{selectionLabel(target)}</strong>
          </p>
          <ControlGroups
            groups={controlGroups}
            selectionKey={target.path}
            read={(field) =>
              readControlInspectorField(target.node, target.path, field.id)
            }
            onChange={onFieldChange}
            slotProps={slotProps}
            optionsSlotProps={optionsSlotProps}
            generalRenderer={generalRenderer}
            optionsRenderer={optionsRenderer}
            ruleRenderer={ruleRenderer}
          />
          <button
            type="button"
            data-testid="inspector-remove"
            onClick={() => props.onRemove(target.path)}
          >
            {isDetailPath(target.path)
              ? t.removeFromArrayItem
              : t.removeFromPanel}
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
              {t.remove}
            </button>
          ) : null}
        </div>
      )}
    </aside>
  )
}
