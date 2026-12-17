<script setup lang="ts">
const chat = useChatStore();
const settings = useSettingsStore();
const search = ref("");
const groups = computed(() => {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const grouped = new Map<string, typeof chat.conversations>();
  for (const c of [...chat.conversations].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  )) {
    if (
      !c.title
        .toLocaleLowerCase()
        .includes(search.value.trim().toLocaleLowerCase())
    )
      continue;
    const d = new Date(c.updatedAt);
    const day =
      d.toDateString() === today.toDateString()
        ? "Hoy"
        : d.toDateString() === yesterday.toDateString()
          ? "Ayer"
          : d.toLocaleDateString("es");
    if (!grouped.has(day)) grouped.set(day, []);
    grouped.get(day)!.push(c);
  }
  return grouped;
});
function openChat(id?: string) {
  if (id) chat.select(id);
  else chat.create();
  if (window.innerWidth < 768 && settings.sidebarOpen) settings.toggleSidebar();
  navigateTo("/");
}
function rename(c: typeof chat.active) {
  const title = window.prompt("Nombre de la conversación", c.title)?.trim();
  if (title) c.title = title;
}
function remove(c: typeof chat.active) {
  if (window.confirm("¿Eliminar «" + c.title + "» y sus mensajes?"))
    chat.remove(c.id);
}
</script>
<template>
  <section class="flex min-h-0 flex-col gap-2 px-1 pt-3">
    <UButton class="chat-action" icon="i-lucide-square-pen" @click="openChat()">Nuevo chat</UButton>
    <UInput
      v-model="search"
      icon="i-lucide-search"
      placeholder="Buscar conversación"
      aria-label="Buscar conversación"
    />
    <div class="overflow-y-auto">
      <div v-for="[day, entries] in groups" :key="day" class="mb-4">
        <h2 class="p-2 text-xs font-semibold text-muted">{{ day }}</h2>
        <div
          v-for="c in entries"
          :key="c.id"
          class="flex items-center rounded-sm"
          :class="{ 'bg-elevated': chat.active.id === c.id }"
        >
          <button
            class="min-w-0 flex-1 truncate px-2 py-2 text-left text-sm"
            :title="c.title"
            @click="openChat(c.id)"
          >
            {{ c.title }}
          </button>
          <UDropdownMenu
            :items="[
              { label: 'Renombrar', onSelect: () => rename(c) },
              { label: 'Eliminar', onSelect: () => remove(c) },
            ]"
          >
            <UButton
              icon="i-lucide-ellipsis"
              variant="ghost"
              size="xs"
              :aria-label="'Opciones de ' + c.title"
            />
          </UDropdownMenu>
        </div>
      </div>
      <p v-if="!groups.size" class="text-sm text-muted">Sin coincidencias</p>
    </div>
  </section>
</template>
