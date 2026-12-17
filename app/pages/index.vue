<script setup lang="ts">
import { personas } from "~/utils/conversations";
const chat = useChatStore();
const settings = useSettingsStore();
const { models, fetchModels, streamChat, verifyLocalModel } = useOllama();
const status = ref<"loading" | "online" | "offline">("loading");
const localModels = computed(() =>
  models.value.filter(
    (m) =>
      !("remote_host" in m || "remote_model" in m) &&
      !/(?:-|:)cloud(?:$|:)/i.test(m.name),
  ),
);
const ready = computed(
  () =>
    status.value === "online" &&
    localModels.value.some((m) => m.name === chat.selectedModel),
);
const selected = computed({
  get: () => chat.selectedModel,
  set: chat.setSelectedModel,
});
const controllers = shallowReactive(new Map<string, AbortController>());
const busy = computed(() => controllers.has(chat.active.id));
const input = ref();
const fileInput = ref<HTMLInputElement>();
const alert = ref("");
const connectionLabel = computed(() => {
  if (status.value === "loading") return "Conectando…";
  if (status.value === "offline") return "Ollama desconectado";
  return localModels.value.length
    ? "Ollama conectado"
    : "Conectado · sin modelos locales";
});
async function refresh() {
  status.value = "loading";
  try {
    await fetchModels();
    status.value = "online";
  } catch {
    status.value = "offline";
  }
}
onMounted(refresh);
watch([() => settings.ollamaHost, () => settings.ollamaPort], refresh);
watch(
  [ready, status, () => chat.active.id, localModels],
  () => {
    if (status.value === "online" && !ready.value)
      chat.setSelectedModel(localModels.value[0]?.name ?? "");
  },
  { immediate: true },
);
watch(
  () => chat.conversations.map((c) => c.id),
  (ids) => {
    for (const [id, controller] of controllers)
      if (!ids.includes(id)) controller.abort();
  },
);
onBeforeUnmount(() => {
  for (const controller of controllers.values()) controller.abort();
});

async function generate() {
  if (busy.value || !ready.value) return;
  const c = chat.active;
  const model = c.selectedModel;
  const messages = [
    { role: "system", content: personas[c.persona] },
    ...c.messages
      .filter((m) => m.content)
      .map(({ role, content }) => ({ role, content })),
  ];
  // Cada flujo conserva su propio mensaje, incluso al cambiar de conversación.
  const answer = chat.addMessage({ role: "assistant", content: "", model });
  const controller = new AbortController();
  controllers.set(c.id, controller);
  try {
    await verifyLocalModel(model, controller.signal);
    const stream = await streamChat(
      { model, stream: true, messages },
      controller.signal,
    );
    for await (const part of stream) {
      if (controller.signal.aborted) break;
      answer.content += part.message?.content ?? "";
      const thinking =
        part.message && "thinking" in part.message && part.message.thinking;
      if (typeof thinking === "string")
        answer.thinking = (answer.thinking ?? "") + thinking;
      if (part.done) {
        answer.model = part.model || model;
        if (typeof part.total_duration === "number")
          answer.seconds = part.total_duration / 1e9;
        if (typeof part.eval_count === "number") {
          answer.tokens = part.eval_count;
          if (part.eval_duration > 0)
            answer.tokensPerSecond =
              (part.eval_count * 1e9) / part.eval_duration;
        }
      }
    }
  } catch (e) {
    if (!controller.signal.aborted) {
      answer.notice =
        "Error al recibir la respuesta. " +
        (e instanceof Error ? e.message : "Revisa la conexión.");
      await refresh();
    }
  } finally {
    if (controller.signal.aborted) answer.notice = "Generación detenida.";
    controllers.delete(c.id);
  }
}
function send(text: string) {
  if (busy.value || !ready.value || !text.trim()) return;
  chat.addMessage({ role: "user", content: text });
  void generate();
}
function regenerate() {
  if (busy.value || !ready.value || chat.messages.at(-1)?.role !== "assistant")
    return;
  chat.messages.pop();
  void generate();
}
function edit(id: string) {
  const i = chat.messages.findIndex((m) => m.id === id && m.role === "user");
  if (i < 0 || busy.value || !ready.value) return;
  const text = window
    .prompt(
      "Editar y reenviar. Se reemplazarán las respuestas y mensajes posteriores.",
      chat.messages[i]!.content,
    )
    ?.trim();
  if (!text) return;
  chat.messages.splice(i);
  send(text);
}
async function loadFile(event: Event) {
  const el = event.target as HTMLInputElement;
  const file = el.files?.[0];
  el.value = "";
  if (!file) return;
  try {
    if (file.size > 4 * 1024 * 1024) throw new Error("El máximo es 4 MiB.");
    chat.importChat(await file.text());
    alert.value = "";
  } catch {
    alert.value =
      "No se pudo importar. Elige un JSON exportado por OllaMoMa de hasta 4 MiB.";
  }
}
function download(json: boolean) {
  const c = chat.active;
  const text = json
    ? JSON.stringify({ version: 1, conversation: c }, null, 2)
    : [
        c.title,
        ...c.messages.map((m) =>
          [
            m.createdAt,
            m.role === "user" ? "Tú" : m.model || "Asistente",
            m.thinking,
            m.content,
            m.notice,
          ]
            .filter(Boolean)
            .join("\n"),
        ),
      ].join("\n\n");
  const url = URL.createObjectURL(
    new Blob([text], {
      type: json ? "application/json" : "text/plain;charset=utf-8",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download =
    c.title.replace(/[^\p{L}\p{N} -]/gu, "").slice(0, 60) +
    (json ? ".json" : ".txt");
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function clear() {
  if (
    !busy.value &&
    window.confirm("¿Vaciar los mensajes de esta conversación?")
  )
    chat.clearMessages();
}
const actions = computed(() => [
  { label: "Importar JSON", onSelect: () => fileInput.value?.click() },
  { label: "Exportar JSON", onSelect: () => download(true) },
  { label: "Exportar TXT", onSelect: () => download(false) },
  {
    label: "Vaciar conversación",
    disabled: busy.value || !chat.hasMessages,
    onSelect: clear,
  },
]);
</script>
<template>
  <BaseLayout auto-scroll>
    <template #header>
      <div class="flex flex-wrap items-center gap-2 px-3 py-2 bg-muted">
        <AppChatModelDropdown
          v-model="selected"
          :models="localModels"
          :loading="status === 'loading'"
        />
        <USelect
          v-model="chat.active.persona"
          :items="Object.keys(personas)"
          aria-label="Personalidad"
          variant="ghost"
        />
        <UDropdownMenu :items="actions"
          ><UButton
            class="ml-auto"
            variant="ghost"
            icon="i-lucide-ellipsis"
            aria-label="Acciones de conversación"
        /></UDropdownMenu>
        <input
          ref="fileInput"
          hidden
          type="file"
          accept=".json,application/json"
          @change="loadFile"
        />
      </div>
      <div
        class="flex items-center justify-between gap-2 px-4 py-1 text-xs text-muted"
      >
        <span role="status">{{ connectionLabel }}</span>
        <UButton
          variant="ghost"
          size="xs"
          icon="i-lucide-refresh-cw"
          :disabled="status === 'loading'"
          @click="refresh"
          >Reconectar</UButton
        >
      </div>
      <p v-if="alert || chat.storageError" role="alert" class="p-2 text-error">
        {{ alert || chat.storageError }}
      </p>
    </template>
    <template #default>
      <section
        v-if="!chat.hasMessages"
        class="welcome mx-auto max-w-lg px-5 py-12 sm:py-20"
      >
        <UIcon name="i-lucide-messages-square" class="size-10 text-primary" />
        <h1 class="mt-5 text-3xl font-semibold tracking-tight text-highlighted">
          ¿Qué quieres explorar?
        </h1>
        <p class="mt-2 mb-6 text-muted">
          Escribe a tu modelo local o empieza con una pregunta.
        </p>
        <button
          v-for="q in [
            '¿Cómo organizo mi semana de estudio?',
            'Explícame una función de JavaScript',
            'Dame ideas para un proyecto creativo',
          ]"
          :key="q"
          class="suggestion"
          @click="input?.suggest(q)"
        >
          {{ q }} <UIcon name="i-lucide-arrow-up-right" />
        </button>
      </section>
      <AppChatDisplay
        v-else
        :key="chat.active.id"
        :messages="chat.messages"
        :busy="busy"
        :ready="ready"
        @edit="edit"
        @regenerate="regenerate"
      />
    </template>
    <template #footer>
      <p v-if="busy" role="status" class="px-4 pt-1 text-sm text-primary">
        Generando respuesta…
      </p>
      <AppChatInput
        :key="chat.active.id"
        ref="input"
        :ready="ready"
        :is-loading="busy"
        @submit="send"
        @stop="controllers.get(chat.active.id)?.abort()"
      />
    </template>
  </BaseLayout>
</template>
