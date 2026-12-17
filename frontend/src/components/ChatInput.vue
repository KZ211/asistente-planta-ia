<script setup lang="ts">
/**
 * ChatInput — textarea + botón enviar / cancelar.
 *
 * Conceptos Vue:
 * - v-model="text"  = two-way binding. En React: value={text} onChange={e => setText(e.target.value)}
 * - @keydown.enter.exact.prevent  → modificadores de evento: Enter solo (sin Shift) y preventDefault.
 *   En React lo hacés a mano dentro del handler.
 * - defineEmits     ≈ props callback (onSend, onCancel).
 * - defineExpose    ≈ useImperativeHandle: le deja al padre llamar a focus().
 */
import { ref, useTemplateRef } from 'vue'

defineProps<{ streaming: boolean }>()
const emit = defineEmits<{ send: [text: string]; cancel: [] }>()

const text = ref('')
const textarea = useTemplateRef<HTMLTextAreaElement>('textarea')

function submit() {
  if (!text.value.trim()) return
  emit('send', text.value)
  text.value = ''
}

function focus() {
  textarea.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <form
    class="border-t border-base-300 bg-base-100 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6"
    @submit.prevent="submit"
  >
    <div class="mx-auto flex w-full max-w-3xl items-end gap-2">
      <label for="chat-input" class="sr-only">Escribí tu pregunta</label>
      <textarea
        id="chat-input"
        ref="textarea"
        v-model="text"
        rows="1"
        placeholder="Preguntá sobre un equipo, una falla o un procedimiento…"
        class="textarea textarea-bordered field-sizing-content max-h-40 min-h-12 flex-1 resize-none text-base"
        @keydown.enter.exact.prevent="submit"
      />
      <button
        v-if="streaming"
        type="button"
        class="btn btn-square btn-outline h-12 w-12"
        aria-label="Detener respuesta"
        @click="emit('cancel')"
      >
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="currentColor" aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      </button>
      <button
        v-else
        type="submit"
        class="btn btn-square btn-primary h-12 w-12"
        :disabled="!text.trim()"
        aria-label="Enviar"
      >
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>
    <p class="mx-auto mt-1.5 hidden max-w-3xl text-xs text-base-content/50 sm:block">
      Enter para enviar · Shift + Enter para nueva línea
    </p>
  </form>
</template>
