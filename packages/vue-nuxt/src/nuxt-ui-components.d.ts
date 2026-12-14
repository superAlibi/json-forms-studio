/**
 * Ambient Nuxt UI components for package typecheck.
 * Host apps still auto-import via `@nuxt/ui` Vite plugin.
 */
declare module "vue" {
  export interface GlobalComponents {
    UButton: (typeof import("@nuxt/ui/components/Button.vue"))["default"]
    UTabs: (typeof import("@nuxt/ui/components/Tabs.vue"))["default"]
    UIcon: (typeof import("@nuxt/ui/components/Icon.vue"))["default"]
    UModal: (typeof import("@nuxt/ui/components/Modal.vue"))["default"]
    UFormField: (typeof import("@nuxt/ui/components/FormField.vue"))["default"]
    USelect: (typeof import("@nuxt/ui/components/Select.vue"))["default"]
    UInput: (typeof import("@nuxt/ui/components/Input.vue"))["default"]
    UTextarea: (typeof import("@nuxt/ui/components/Textarea.vue"))["default"]
    UTooltip: (typeof import("@nuxt/ui/components/Tooltip.vue"))["default"]
    UCheckbox: (typeof import("@nuxt/ui/components/Checkbox.vue"))["default"]
  }
}

export {}
