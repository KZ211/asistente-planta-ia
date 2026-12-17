/**
 * ⚛️ SOLO REFERENCIA — equivalente React de ChatWindow.vue
 *
 * | Vue                                          | React                                          |
 * |----------------------------------------------|------------------------------------------------|
 * | const store = useChatStore()                 | const messages = useChatStore(s => s.messages) |
 * | storeToRefs(store) para desestructurar state | un selector por valor (evita re-renders)       |
 * | onMounted(async () => {...})                 | useEffect(() => {...}, [])                     |
 * | <ChatInput ref="input" />                    | <ChatInput ref={input} />                      |
 * | @send="send"  (escucha un emit)              | onSend={send}                                  |
 * | <template> con un root o varios              | un solo nodo raíz (o <>fragment</>)            |
 *
 * El `send` vive acá (no en el store) porque usa un hook: ver nota al final de chat.store.react.tsx.
 */
import { useEffect, useRef, useState } from 'react'
import { useChatStream } from '../composables/useChatStream.react'
import { useChatStore } from '../stores/chat.store.react'
import { ChatInput, type ChatInputHandle } from './ChatInput.react'
import { MessageList } from './MessageList.react'

export function ChatWindow() {
  const messages = useChatStore((s) => s.messages)
  const threadId = useChatStore((s) => s.threadId)
  const addExchange = useChatStore((s) => s.addExchange)
  const applyEvent = useChatStore((s) => s.applyEvent)
  const newConversation = useChatStore((s) => s.newConversation)
  const { isStreaming, start, cancel } = useChatStream()

  const input = useRef<ChatInputHandle>(null)
  const [backend, setBackend] = useState<{ ok: boolean; model?: string }>({ ok: false })

  // ≈ onMounted
  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : { ok: false }))
      .then(setBackend)
      .catch(() => setBackend({ ok: false }))
    input.current?.focus()
  }, [])

  async function send(text: string) {
    const message = text.trim()
    if (!message || isStreaming) return
    const replyId = addExchange(message)
    await start({ message, thread_id: threadId }, (e) => applyEvent(replyId, e))
  }

  function reset() {
    cancel()
    newConversation()
    input.current?.focus()
  }

  return (
    <div className="flex h-dvh flex-col bg-base-100">
      <header className="border-b border-base-300 px-3 py-2.5 sm:px-6">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-semibold sm:text-lg">Asistente de Planta</h1>
            <p className="flex items-center gap-1.5 text-xs text-base-content/60">
              <span className={`inline-block h-2 w-2 rounded-full ${backend.ok ? 'bg-success' : 'bg-error'}`} />
              {backend.ok ? `${backend.model} · local` : 'Backend desconectado'}
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" disabled={messages.length === 0} onClick={reset}>
            Nueva conversación
          </button>
        </div>
      </header>

      <MessageList messages={messages} onPick={send} />
      <ChatInput ref={input} streaming={isStreaming} onSend={send} onCancel={cancel} />
    </div>
  )
}
