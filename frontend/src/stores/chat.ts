/**
 * Store de Pinia en formato "setup store" (el más parecido a un custom hook).
 *
 *   ref()      → state     (como useState, pero mutable)
 *   computed() → getters   (como useMemo, pero sin array de dependencias: las detecta solo)
 *   function   → actions   (se pueden llamar directo, sin dispatch ni reducers)
 *
 * Comparalo con chat.store.react.tsx: en React/Zustand actualizás de forma INMUTABLE
 * (copiar arrays y objetos con spread). En Vue mutás directo (`msg.content += token`) y el
 * sistema de reactividad (Proxies) se entera solo y re-renderiza lo que cambió.
 */
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useChatStream } from '../composables/useChatStream'
import type { ChatMessage, StreamEvent } from '../types'

const newId = () => crypto.randomUUID()

export const useChatStore = defineStore('chat', () => {
  // ---- state ----
  const messages = ref<ChatMessage[]>([])
  const threadId = ref(newId()) // identifica la conversación en el MemorySaver de LangGraph

  const { isStreaming, start, cancel } = useChatStream()

  // ---- getters ----
  const isEmpty = computed(() => messages.value.length === 0)

  // ---- actions ----
  async function send(text: string) {
    const message = text.trim()
    if (!message || isStreaming.value) return

    messages.value.push({
      id: newId(),
      role: 'user',
      content: message,
      status: 'done',
      tool: null,
      sources: [],
    })
    messages.value.push({
      id: newId(),
      role: 'assistant',
      content: '',
      status: 'streaming',
      tool: null,
      sources: [],
    })
    // Tomamos el objeto DESDE el array: así obtenemos el Proxy reactivo y cada mutación
    // se refleja en pantalla.
    const reply = messages.value[messages.value.length - 1]!

    await start({ message, thread_id: threadId.value }, (event: StreamEvent) => {
      switch (event.type) {
        case 'token':
          reply.tool = null
          reply.content += event.content
          break
        case 'tool_start':
          reply.tool = { name: event.name, query: event.query }
          break
        case 'tool_end':
          reply.sources = [...new Set([...reply.sources, ...event.sources])]
          break
        case 'done':
          reply.tool = null
          if (reply.status === 'streaming') reply.status = 'done'
          if (!reply.content) reply.content = '(respuesta cancelada)'
          break
        case 'error':
          reply.tool = null
          reply.status = 'error'
          reply.content = event.message
          break
      }
    })
  }

  function newConversation() {
    cancel()
    messages.value = []
    threadId.value = newId()
  }

  return { messages, threadId, isStreaming, isEmpty, send, cancel, newConversation }
})
