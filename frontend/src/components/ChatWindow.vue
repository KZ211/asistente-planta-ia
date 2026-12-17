<script setup lang="ts">
/**
 * ChatWindow — contenedor: header + lista + input. Conecta el store con los componentes.
 *
 * Conceptos Vue:
 * - useChatStore()     ≈ useStore de Zustand / useSelector de Redux.
 * - storeToRefs(store) → para desestructurar el STATE sin perder reactividad
 *                         (las actions se desestructuran directo del store).
 * - onMounted          ≈ useEffect(() => {...}, [])
 * - @send="..."        = escuchar un evento emitido por el hijo (≈ onSend={...}).
 */
import { storeToRefs } from 'pinia'
import { onMounted, ref, useTemplateRef } from 'vue'
import { useChatStore } from '../stores/chat'
import ChatInput from './ChatInput.vue'
import MessageList from './MessageList.vue'

const store = useChatStore()
const { messages, isStreaming, isEmpty } = storeToRefs(store)
const { send, cancel, newConversation } = store

const input = useTemplateRef<InstanceType<typeof ChatInput>>('input')

// Estado del backend para el badge del header.
const backend = ref<{ ok: boolean; model?: string }>({ ok: false })

onMounted(async () => {
  try {
    const res = await fetch('/api/health')
    backend.value = res.ok ? await res.json() : { ok: false }
  } catch {
    backend.value = { ok: false }
  }
  input.value?.focus()
})

function reset() {
  newConversation()
  input.value?.focus()
}
</script>

<template>
  <div class="flex h-dvh flex-col bg-base-100">
    <header class="border-b border-base-300 px-3 py-2.5 sm:px-6">
      <div class="mx-auto flex w-full max-w-3xl items-center gap-3">
        <div class="min-w-0 flex-1">
          <h1 class="truncate text-base font-semibold sm:text-lg">Asistente de Planta</h1>
          <p class="flex items-center gap-1.5 text-xs text-base-content/60">
            <span
              class="inline-block h-2 w-2 rounded-full"
              :class="backend.ok ? 'bg-success' : 'bg-error'"
              aria-hidden="true"
            />
            <span v-if="backend.ok">{{ backend.model }} · local</span>
            <span v-else>Backend desconectado</span>
          </p>
        </div>
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          :disabled="isEmpty"
          @click="reset"
        >
          Nueva conversación
        </button>
      </div>
    </header>

    <MessageList :messages="messages" @pick="send" />

    <ChatInput ref="input" :streaming="isStreaming" @send="send" @cancel="cancel" />
  </div>
</template>
