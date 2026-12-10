let counter = 0

/** Stable-enough id helper for scaffold stubs. Replace with UUID in a later PR if needed. */
export function createId(prefix = "id"): string {
  counter += 1
  return `${prefix}_${counter}_${Date.now().toString(36)}`
}

/** Test / reset helper — not part of the public designer API surface. */
export function __resetIdCounter(): void {
  counter = 0
}
