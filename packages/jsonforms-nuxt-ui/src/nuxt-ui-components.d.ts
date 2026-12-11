/**
 * Ambient Nuxt UI components for package typecheck.
 * Host apps still register Nuxt UI components (Nuxt module or Vue plugin).
 */
declare module "vue" {
  export interface GlobalComponents {
    UButton: (typeof import("@nuxt/ui/components/Button.vue"))["default"]
    UCheckbox: (typeof import("@nuxt/ui/components/Checkbox.vue"))["default"]
    UFormField: (typeof import("@nuxt/ui/components/FormField.vue"))["default"]
    USelect: (typeof import("@nuxt/ui/components/Select.vue"))["default"]
    UInput: (typeof import("@nuxt/ui/components/Input.vue"))["default"]
  }
}

export {}
