import { createApp } from "vue"
import ui from "@nuxt/ui/vue-plugin"
import App from "./App.vue"
import { applyHostLocale } from "./i18n/locale"
import "./style.css"

applyHostLocale()
createApp(App).use(ui).mount("#app")
