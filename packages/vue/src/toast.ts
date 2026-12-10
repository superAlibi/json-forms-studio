import { type InjectionKey, inject, provide } from "vue"

export type DesignerNoticeColor = "error" | "success" | "warning" | "neutral" | string

export type DesignerNotice = {
  title: string
  description?: string
  color?: DesignerNoticeColor
}

/** UI-agnostic toast / notice API for designer chrome skins. */
export type DesignerToastApi = {
  add: (notice: DesignerNotice) => void
}

export const DesignerToastKey: InjectionKey<DesignerToastApi> = Symbol(
  "JfsDesignerToast",
)

const fallbackToast: DesignerToastApi = {
  add(notice) {
    if (typeof console !== "undefined") {
      const level =
        notice.color === "error"
          ? "error"
          : notice.color === "warning"
            ? "warn"
            : "info"
      console[level](`[jfs] ${notice.title}`, notice.description ?? "")
    }
  },
}

export function provideDesignerToast(api: DesignerToastApi): void {
  provide(DesignerToastKey, api)
}

/** Inject toast API; falls back to console when no skin provided one. */
export function useDesignerToast(): DesignerToastApi {
  return inject(DesignerToastKey, fallbackToast)
}
