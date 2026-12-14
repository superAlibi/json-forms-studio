/**
 * file-ref control package surface: business propsSchema marker + JSON Forms component.
 * `FileRefField` is the business UI composed by `FileRefControl`.
 * Does not re-export JSON Forms renderer props as business props.
 */
export { fileRefProps, type FileRefControlProps } from "./fileRefProps"
export { default as FileRefControl } from "./FileRefControl.vue"
export { default as FileRefField } from "./FileRefField.vue"
export type { FileRefControlCopy } from "./fileRefCopy"
export { default } from "./FileRefControl.vue"
