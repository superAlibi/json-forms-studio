/**
 * Full designer chrome / inspector message catalog (jse-style flat keys).
 * Hosts may override partially via {@link MessageOverrides}.
 */
export interface Translation {
  // —— Shell chrome ——
  appTitle: string
  sampleSchema: string
  importSchema: string
  importDocument: string
  export: string
  editStep: string
  addStep: string
  removeStep: string
  panelFallback: string
  layoutHint: string
  panelRoot: string
  orientationVertical: string
  orientationHorizontal: string
  importSchemaTitle: string
  importDocumentTitle: string
  importHint: string
  cancel: string
  importAction: string
  exportTitle: string
  exportIncludeCategorization: string
  downloadDesignerDocument: string
  downloadJsonFormsBundle: string
  close: string
  toastBundleExported: string
  addNameControl: string

  // —— Step edit ——
  stepEditTitle: string
  stepEditHint: string
  stepEditIcon: string
  stepEditTitleLabel: string
  stepEditTitlePlaceholder: string
  stepEditDescriptionLabel: string
  stepEditDescriptionPlaceholder: string
  stepEditSave: string
  stepIconNone: string

  // —— Palette ——
  containers: string
  verticalLayout: string
  horizontalLayout: string
  group: string
  properties: string
  usedInAnyStep: string
  importSchemaEmpty: string
  schemaNoProperties: string
  usedCount: string
  browseOnly: string
  dragHintObject: string
  dragHintArray: string
  nestingDepthWarning: string

  // —— Inspector chrome ——
  inspectorTitle: string
  nothingSelected: string
  selectHint: string
  editPanelRoot: string
  rootOrientation: string
  panelRootMapsTo: string
  layoutType: string
  labelGroup: string
  optionalGroupLabel: string
  removeFromPanel: string
  removeFromArrayItem: string
  remove: string

  // —— Inspector groups ——
  groupBasicTitle: string
  groupBasicDescription: string
  groupOptionsTitle: string
  groupOptionsDescription: string
  groupOptionsDescriptionArray: string
  groupRuleTitle: string
  /** Optional gloss beside the rule group title. Empty when the title is already localized. */
  groupRuleSubtitle: string
  groupRuleDescription: string
  /** Accessible name for the inspector group "?" help control. */
  groupDescriptionHelp: string

  // —— Inspector fields (short labels; ids stay options.* / rule.*) ——
  fieldScope: string
  fieldLabel: string
  fieldLabelPlaceholder: string
  fieldDescription: string
  fieldPath: string
  fieldArrayItemHint: string
  fieldArrayItemHintDescription: string
  fieldOptionsReadonly: string
  fieldOptionsReadonlyDescription: string
  fieldOptionsShowUnfocusedDescription: string
  fieldOptionsShowUnfocusedDescriptionDescription: string
  fieldOptionsShowSortButtons: string
  fieldOptionsShowSortButtonsDescription: string
  fieldOptionsElementLabelProp: string
  fieldOptionsElementLabelPropPlaceholder: string
  fieldOptionsElementLabelPropDescription: string
  fieldOptionsDetail: string
  fieldOptionsDetailDescription: string
  fieldRuleHide: string
  fieldRuleHideDescription: string
  fieldRuleScope: string
  fieldRuleScopeDescription: string
  fieldRuleScopeEmpty: string
  fieldRuleOperator: string
  fieldRuleOperatorDescription: string
  fieldRuleOperatorEmpty: string
  fieldRuleOperatorEqual: string
  fieldRuleOperatorNot: string
  fieldRuleConst: string
  fieldRuleConstDescription: string
  fieldRuleConstPlaceholder: string
  fieldRuleConstEmpty: string
  fieldRuleEffect: string
  fieldRuleEffectDescription: string
  fieldRuleEffectEmpty: string
}
