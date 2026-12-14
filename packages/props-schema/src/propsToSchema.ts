import type { PropsJsonSchema } from "./types.js"

/**
 * Author API for a UI **component library** (directory of controls).
 *
 * Mark serializable designer props with:
 *
 * ```ts
 * export interface FileRefControlProps {
 *   maxUploads?: number
 * }
 * export const fileRefProps = propsToSchema<FileRefControlProps>()
 * ```
 *
 * The Vite plugin scans these exports and replaces the call with the generated
 * JSON Schema. Do **not** hand-export `from "./generated/propsSchema"`.
 *
 * Founding scope: only JSON-serializable props. Function props / runtime
 * callbacks are intentionally unsupported (ADR-0016).
 *
 * Without the plugin (e.g. plain tsc), this returns an empty object schema stub.
 */
export function propsToSchema<T = unknown>(
  _typescriptPropsDefine?: T,
): PropsJsonSchema {
  void _typescriptPropsDefine
  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    type: "object",
    title: "Props",
    properties: {},
    additionalProperties: false,
  }
}
