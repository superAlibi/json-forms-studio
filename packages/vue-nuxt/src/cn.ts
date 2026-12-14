import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * shadcn-style className helper: `clsx` + `tailwind-merge`.
 * Chrome skins target Tailwind CSS (ADR-0012).
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

export type { ClassValue }
