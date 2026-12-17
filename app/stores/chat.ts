import { useLocalStorage } from "@vueuse/core";
import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { v4 as uuid } from "uuid";
import {
  newConversation,
  migrateLegacy,
  importConversation,
  type ChatMessage,
  type Conversation,
} from "~/utils/conversations";

export const useChatStore = defineStore("chat", () => {
  const storageError = ref("");
  const first = newConversation();
  const key = "app:conversations:v1";
  let initial = first;
  try {
    // El formato anterior queda intacto como respaldo.
    if (typeof localStorage !== "undefined" && !localStorage.getItem(key)) {
      const legacy = localStorage.getItem("app:chat");
      if (legacy) initial = migrateLegacy(legacy);
    }
  } catch {
    storageError.value = "No se pudo recuperar el historial anterior.";
  }
  const state = useLocalStorage(
    key,
    { activeId: initial.id, conversations: [initial] },
    {
      onError: () => {
        storageError.value =
          "No se pudo acceder al historial local. Exporta una copia.";
      },
    },
  );
  const conversations = computed(() => state.value.conversations);
  const active = computed(
    () =>
      conversations.value.find((c) => c.id === state.value.activeId) ??
      conversations.value[0]!,
  );
  const messages = computed(() => active.value.messages);
  const selectedModel = computed(() => active.value.selectedModel);
  function select(id: string) {
    state.value.activeId = id;
  }
  function append(c: Conversation) {
    conversations.value.unshift(c);
    select(c.id);
  }
  function create() {
    append(newConversation(selectedModel.value));
  }
  function remove(id: string) {
    const remaining = conversations.value.filter((c) => c.id !== id);
    state.value = {
      conversations: remaining.length ? remaining : [newConversation()],
      activeId: state.value.activeId,
    };
    select(active.value.id);
  }
  function addMessage(message: Omit<ChatMessage, "id">) {
    const createdAt = new Date().toISOString();
    if (
      !messages.value.length &&
      message.role === "user" &&
      active.value.title === "Nuevo chat"
    )
      active.value.title = message.content.slice(0, 60);
    messages.value.push({ ...message, id: uuid(), createdAt });
    active.value.updatedAt = createdAt;
    return messages.value[messages.value.length - 1]!;
  }
  function updateLastMessage(content: string) {
    const last = messages.value.at(-1);
    if (last) last.content = content;
  }
  return {
    conversations,
    active,
    messages,
    selectedModel,
    storageError,
    select,
    create,
    remove,
    addMessage,
    updateLastMessage,
    hasMessages: computed(() => !!messages.value.length),
    isModelSelected: computed(() => !!selectedModel.value),
    clearMessages: () => {
      active.value.messages = [];
    },
    setSelectedModel: (model: string) => {
      active.value.selectedModel = model;
    },
    importChat: (text: string) => append(importConversation(text)),
  };
});
