<script setup lang="ts">
  import DarkMode from "~/components/app/settings/appearance/DarkMode.vue";
  import ThemeSelector from "~/components/app/settings/appearance/ThemeSelector.vue";
  import NeutralSelector from "~/components/app/settings/appearance/NeutralSelector.vue";
  import BorderSelector from "~/components/app/settings/appearance/BorderSelector.vue";
  import MaxWidthSelector from "~/components/app/settings/appearance/MaxWidthSelector.vue";
  import OllamaURL from "~/components/app/settings/connection/OllamaURL.vue";
  import OllamaPort from "~/components/app/settings/connection/OllamaPort.vue";
  import AirplaneModeToggle from "~/components/app/settings/connection/AirplaneModeToggle.vue";
  import ResetSettings from "~/components/app/settings/ResetSettings.vue";
</script>

<template>
  <BaseLayout>
    <template #header>
      <div class="text-xl font-semibold flex items-center py-4 px-4 bg-muted">
        <h1 class="text-[var(--ui-text)]">Configuración</h1>
      </div>
    </template>
    <template #default>
      <div class="settings-list flex flex-col gap-3 p-3">
        <h2 class="text-sm font-semibold text-muted">Preferencias</h2>

        <DarkMode />
        <ThemeSelector />
        <NeutralSelector />
        <BorderSelector />
        <MaxWidthSelector />
        <h2 class="text-sm font-semibold text-muted">Conexión local</h2>
        <AirplaneModeToggle />
        <OllamaURL />
        <OllamaPort />
        <ResetSettings />
      </div>
    </template>
    <template #footer>
      <div class="text-xs flex items-center justify-center h-12">
        <div class="flex items-center gap-1">
          <span>Hecho con</span>
          <UIcon
            name="i-lucide-heart"
            class="w-4 h-4 text-[var(--ui-primary)]" />
          <span>por EndoTheDev</span>
        </div>
      </div>
    </template>
  </BaseLayout>
</template>
