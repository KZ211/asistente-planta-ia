/**
 * ⚛️ SOLO REFERENCIA — equivalente React de MessageBubble.vue
 *
 * | Vue                                   | React                                       |
 * |---------------------------------------|---------------------------------------------|
 * | defineProps<{ message }>()            | function MessageBubble({ message }: Props)  |
 * | computed(() => ...)                   | const x = ... (o useMemo si es costoso)     |
 * | v-if / v-else-if / v-else             | ternarios o && en JSX                       |
 * | :class="{ 'a': cond }"                | className={clsx({ a: cond })} o template    |
 * | v-for="s in list" :key="s"            | list.map(s => <X key={s} />)                |
 * | {{ texto }} (escapa HTML)             | {texto} (escapa HTML)                       |
 * | v-html (peligroso)                    | dangerouslySetInnerHTML (peligroso)         |
 *
 * Nota: en Vue, `computed` se cachea y solo recalcula si cambia lo que lee. En React,
 * una constante se recalcula en cada render (barato acá, por eso no hace falta useMemo).
 */
import type { ChatMessage } from '../types'
import { ToolStatus } from './ToolStatus.react'

interface Props {
  message: ChatMessage
}

export function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user'
  const isThinking = message.status === 'streaming' && !message.content

  const bubbleClass = [
    'chat-bubble max-w-[85%] whitespace-pre-wrap break-words leading-relaxed sm:max-w-[75%]',
    isUser && 'chat-bubble-primary',
    !isUser && message.status !== 'error' && 'bg-base-200 text-base-content',
    message.status === 'error' && 'chat-bubble-error',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={`chat ${isUser ? 'chat-end' : 'chat-start'}`}>
      <div className="chat-header mb-1 text-xs opacity-60">{isUser ? 'Vos' : 'Asistente'}</div>

      <div className={bubbleClass}>
        {message.tool ? (
          <ToolStatus query={message.tool.query}>Buscando en manuales:</ToolStatus>
        ) : isThinking ? (
          <ToolStatus />
        ) : (
          <>
            {message.content}
            {message.status === 'streaming' && (
              <span
                className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 bg-current motion-safe:animate-pulse"
                aria-hidden="true"
              />
            )}
          </>
        )}
      </div>

      {message.sources.length > 0 && (
        <div className="chat-footer mt-1 flex flex-wrap gap-1">
          <span className="text-xs opacity-60">Fuentes:</span>
          {message.sources.map((src) => (
            <span key={src} className="badge badge-ghost badge-sm">
              {src}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
