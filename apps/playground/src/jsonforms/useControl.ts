import { useJsonFormsControl } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"

/** Shared control binding used by the Nuxt UI JSON Forms renderers. */
export function useControlBinding(props: Record<string, unknown>) {
  return useJsonFormsControl(props as never)
}

export function readMaxUploads(uischema: ControlElement | undefined): number {
  const raw = uischema?.options?.maxUploads
  if (typeof raw === "number" && Number.isFinite(raw) && raw >= 1) {
    return Math.floor(raw)
  }
  return 1
}

export function parseFileRefs(value: unknown): string[] {
  if (typeof value !== "string" || value.trim() === "") return []
  const trimmed = value.trim()
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as unknown
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === "string")
      }
    } catch {
      return [trimmed]
    }
  }
  return [trimmed]
}

export function serializeFileRefs(refs: string[], maxUploads: number): string {
  const clipped = refs.slice(0, Math.max(1, maxUploads))
  if (maxUploads <= 1) return clipped[0] ?? ""
  return JSON.stringify(clipped)
}
