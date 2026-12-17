/**
 * ⚛️ SOLO REFERENCIA — equivalente React (Zustand) de stores/chat.ts (Pinia).
 *
 * Pinia vs Zustand / Redux:
 * | Pinia (Vue)                         | Zustand (React)                         | Redux Toolkit          |
 * |-------------------------------------|-----------------------------------------|------------------------|
 * | defineStore('chat', () => {...})    | create((set, get) => ({...}))           | createSlice + store    |
 * | ref() = state                       | propiedades del objeto                  | initialState           |
 * | computed() = getters                | selectores / derivar en el componente   | createSelector         |
 * | funciones = actions                 | funciones que llaman a set()            | reducers + dispatch    |
 * | MUTÁS directo: msg.content += t     | INMUTABLE: copiar con spread / map      | Immer (parece mutable) |
 * | storeToRefs() para desestructurar   | useChatStore(s => s.messages)           | useSelector            |
 * | app.use(createPinia())              | sin provider                            | <Provider store>       |
 *
 * La diferencia más importante para la entrevista: en Vue la reactividad es por Proxies
 * (mutás y Vue sabe qué cambió); en React el estado es inmutable y comparás por referencia.
 */
import { create } from 'zustand'
import type { ChatMessage, StreamEvent } from '../types'

const newId = () => crypto.randomUUID()

interface ChatState {
  messages: ChatMessage[]
  threadId: string
  addExchange: (text: string) => string // devuelve el id del mensaje del asistente
  applyEvent: (replyId: string, e: StreamEvent) => void
  newConversation: () => void
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  threadId: newId(),

  addExchange: (text) => {
    const replyId = newId()
    set((s) => ({
      messages: [
        ...s.messages,
        { id: newId(), role: 'user', content: text, status: 'done', tool: null, sources: [] },
        { id: replyId, role: 'assistant', content: '', status: 'streaming', tool: null, sources: [] },
      ],
    }))
    return replyId
  },

  // En Pinia: `reply.content += event.content`. Acá hay que reconstruir el array y el objeto.
  applyEvent: (replyId, e) =>
    set((s) => ({
      messages: s.messages.map((m) => {
        if (m.id !== replyId) return m
        switch (e.type) {
          case 'token':
            return { ...m, tool: null, content: m.content + e.content }
          case 'tool_start':
            return { ...m, tool: { name: e.name, query: e.query } }
          case 'tool_end':
            return { ...m, sources: [...new Set([...m.sources, ...e.sources])] }
          case 'done':
            return {
              ...m,
              tool: null,
              status: m.status === 'streaming' ? 'done' : m.status,
              content: m.content || '(respuesta cancelada)',
            }
          case 'error':
            return { ...m, tool: null, status: 'error', content: e.message }
        }
      }),
    })),

  newConversation: () => set({ messages: [], threadId: newId() }),
}))

/*
 * La action `send` de Pinia usa el composable useChatStream DENTRO del store.
 * En React no se puede (reglas de hooks), así que el "send" vive en el componente:
 *
 *   const { start, isStreaming } = useChatStream()
 *   const { addExchange, applyEvent, threadId } = useChatStore()
 *   async function send(text: string) {
 *     const replyId = addExchange(text)
 *     await start({ message: text, thread_id: threadId }, (e) => applyEvent(replyId, e))
 *   }
 */
