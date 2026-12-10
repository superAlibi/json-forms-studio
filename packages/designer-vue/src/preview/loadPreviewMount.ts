import type {
  PreviewMountFn,
  PreviewTargetId,
} from "@jfs/preview-registry"

/**
 * Dynamically load a preview mount adapter.
 * Kept as string-literal imports so Vite can code-split and
 * React/Solid/Vuetify stay out of the designer main compile graph.
 */
export async function loadPreviewMount(
  id: PreviewTargetId,
): Promise<PreviewMountFn> {
  switch (id) {
    case "vue-vanilla": {
      const mod = await import("@jfs/preview-vue/vanilla")
      return mod.mountVueVanilla
    }
    case "vue-vuetify": {
      const mod = await import("@jfs/preview-vue/vuetify")
      return mod.mountVueVuetify
    }
    case "react-vanilla": {
      const mod = await import("@jfs/preview-react")
      return mod.mountReactVanilla
    }
    case "react-material": {
      const mod = await import("@jfs/preview-react")
      return mod.mountReactMaterial
    }
    case "solid-vanilla": {
      const mod = await import("@jfs/preview-solid")
      return mod.mountSolidVanilla
    }
    default: {
      const _exhaustive: never = id
      throw new Error(`Unsupported preview target: ${_exhaustive}`)
    }
  }
}
