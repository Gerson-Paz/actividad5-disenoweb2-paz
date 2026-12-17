// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app: { head: { htmlAttrs: { lang: "es" } } },
  modules: ["@nuxt/ui", "@pinia/nuxt", "@vueuse/nuxt", "@nuxt/eslint"],
  css: ["~/assets/main.css"],
  compatibilityDate: "2024-11-01",
  // Aplicación estática: Ollama atiende directamente las peticiones del navegador.
  ssr: false,
  devtools: { enabled: false },
  nitro: { prerender: { routes: ["/", "/models", "/modelfile", "/settings"] } },
  icon: {
    provider: "none",
    fallbackToApi: false,
    clientBundle: { icons: ["lucide:arrow-down", "lucide:arrow-left", "lucide:arrow-right", "lucide:arrow-up", "lucide:arrow-up-right", "lucide:box", "lucide:brain", "lucide:check", "lucide:chevron-down", "lucide:chevron-left", "lucide:chevron-right", "lucide:chevron-up", "lucide:chevrons-left", "lucide:chevrons-right", "lucide:circle-alert", "lucide:circle-check", "lucide:circle-x", "lucide:clipboard", "lucide:clipboard-check", "lucide:clock", "lucide:cloud", "lucide:copy", "lucide:copy-check", "lucide:database", "lucide:ellipsis", "lucide:eye", "lucide:eye-off", "lucide:file", "lucide:file-text", "lucide:files", "lucide:folder", "lucide:folder-open", "lucide:grip-vertical", "lucide:hash", "lucide:heart", "lucide:info", "lucide:lightbulb", "lucide:loader-circle", "lucide:menu", "lucide:messages-square", "lucide:minus", "lucide:monitor", "lucide:moon", "lucide:panel-left-close", "lucide:panel-left-open", "lucide:plus", "lucide:refresh-cw", "lucide:rotate-ccw", "lucide:search", "lucide:settings", "lucide:sort-asc", "lucide:sparkles", "lucide:square", "lucide:square-pen", "lucide:sun", "lucide:trash-2", "lucide:triangle-alert", "lucide:upload", "lucide:user", "lucide:x"] },
  },
  future: {
    compatibilityVersion: 4,
  },
  ui: {
    fonts: false,
    theme: {
      colors: [
        "primary",
        "secondary",
        "success",
        "info",
        "warning",
        "error",
        "neutral",
      ],
    },
  },
});
