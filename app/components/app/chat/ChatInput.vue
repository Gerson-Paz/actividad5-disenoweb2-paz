<script setup lang="ts">
import { readAttachment } from "~/utils/conversations";
const props = defineProps<{ isLoading: boolean; ready: boolean }>();
const emit = defineEmits<{ submit: [message: string]; stop: [] }>();
const message = ref("");
const attachment = ref<Awaited<ReturnType<typeof readAttachment>>>();
const reading = ref(false);
const error = ref("");
const picker = ref<HTMLInputElement>();
const input = ref();
const valid = computed(
  () =>
    props.ready &&
    !reading.value &&
    !props.isLoading &&
    !!(message.value.trim() || attachment.value),
);
async function attach(event: Event) {
  const el = event.target as HTMLInputElement;
  const file = el.files?.[0];
  el.value = "";
  if (!file) return;
  reading.value = true;
  error.value = "";
  try {
    attachment.value = await readAttachment(file);
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Error al leer el archivo.";
  } finally {
    reading.value = false;
  }
}
function submit() {
  if (!valid.value) return;
  const file = attachment.value;
  emit(
    "submit",
    [
      message.value.trim(),
      file && "Archivo: " + file.name + "\n" + file.content,
    ]
      .filter(Boolean)
      .join("\n\n"),
  );
  message.value = "";
  attachment.value = undefined;
}
defineExpose({
  suggest(text: string) {
    message.value = text;
    nextTick(() => input.value?.textarea?.focus());
  },
});
</script>
<template>
  <form class="composer" @submit.prevent="submit">
    <p v-if="error" role="alert" class="text-error">{{ error }}</p>
    <UButton
      v-if="attachment"
      trailing-icon="i-lucide-x"
      color="neutral"
      variant="soft"
      @click="attachment = undefined"
      >Retirar {{ attachment.name }}</UButton
    >
    <UTextarea
      ref="input"
      v-model="message"
      aria-label="Mensaje"
      placeholder="Escribe un mensaje…"
      autoresize
      :rows="1"
      :maxrows="5"
      variant="none"
      class="w-full"
      @keydown.enter.exact="
        (e) => {
          if (!e.isComposing) {
            e.preventDefault();
            submit();
          }
        }
      "
    />
    <div class="flex items-center justify-between">
      <input
        ref="picker"
        type="file"
        accept=".txt,text/plain"
        hidden
        @change="attach"
      />
      <UButton
        icon="i-lucide-file-text"
        variant="ghost"
        color="neutral"
        :disabled="reading"
        @click="picker?.click()"
        >Adjuntar TXT</UButton
      >
      <UButton
        v-if="isLoading"
        icon="i-lucide-square"
        variant="soft"
        @click="emit('stop')"
        >Detener</UButton
      >
      <UButton v-else class="chat-action" type="submit" icon="i-lucide-arrow-up" :disabled="!valid"
        >Enviar</UButton
      >
    </div>
  </form>
</template>
