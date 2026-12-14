/**
 * Designer-facing / serializable props for the file-ref Nuxt UI control.
 *
 * Founding scope: only JSON-serializable fields belong here. Function props,
 * callbacks, and other runtime-memory bindings are intentionally unsupported
 * on the designer config surface (ADR-0016) — they cannot enter uiSchema.options.
 *
 * `@jfs/props-schema` converts this interface into `propsSchema` at build time.
 * Do not hand-write `src/generated/propsSchema.ts`.
 *
 * Runtime-only bindings (`modelValue`, `label`, events, slots) live on the Vue
 * component and are excluded from propsSchema by the generator defaults.
 */
export interface FileRefControlProps {
  /**
   * Maximum number of local file references this field may keep.
   * Written by designer options panels into `uiSchema.options.maxUploads`.
   * @default 1
   * @minimum 1
   * @maximum 20
   */
  maxUploads?: number
}
