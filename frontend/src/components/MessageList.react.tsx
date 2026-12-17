/**
 * ⚛️ SOLO REFERENCIA — equivalente React de MessageList.vue
 *
 * | Vue                                        | React                                         |
 * |--------------------------------------------|-----------------------------------------------|
 * | useTemplateRef('scroller') + ref="scroller"| useRef<HTMLDivElement>(null) + ref={scroller} |
 * | watch(() => [a, b], cb)                    | useEffect(cb, [a, b])                         |
 * | await nextTick() antes de tocar el DOM     | no hace falta: useEffect corre post-render    |
 * | defineEmits<{ pick: [text] }>()            | prop onPick: (text: string) => void           |
 * | emit('pick', s)                            | onPick(s)                                     |
 * | @click="..."                               | onClick={...}                                 |
 *
 * Ojo con la trampa típica de React: si olvidás una dependencia en el array del useEffect,
 * el efecto no corre (o usa valores viejos). En Vue, `watch` con getter rastrea solo lo que lee.
 */
import { useEffect, useRef } from 'react'
import type { ChatMessage } from '../types'
import { MessageBubble } from './MessageBubble.react'

interface Props {
  messages: ChatMessage[]
  onPick: (text: string) => void
}

const suggestions = [
  '¿Cada cuánto se calibra el caudalímetro FX-200?',
  '¿Qué significa el LED ERR rojo intermitente en el PLC?',
  '¿Cuáles son los pasos del bloqueo LOTO?',
]

export function MessageList({ messages, onPick }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const last = messages.at(-1)

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
  }, [messages.length, last?.content.length, last?.tool])

  return (
    <div ref={scroller} className="flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-1">
        {messages.length === 0 ? (
          <section className="flex flex-col gap-4 pt-6 sm:pt-12">
            <div>
              <h2 className="text-xl font-semibold text-balance sm:text-2xl">
                ¿Qué necesitás saber de la planta?
              </h2>
              <p className="mt-1 text-sm text-base-content/70">
                Respondo con los manuales técnicos cargados.
              </p>
            </div>
            <ul className="flex flex-col gap-2">
              {suggestions.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    className="btn btn-block h-auto min-h-12 justify-start border-base-300 bg-base-100 py-3 text-left font-normal normal-case shadow-none hover:border-primary hover:bg-base-200"
                    onClick={() => onPick(s)}
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          messages.map((m) => <MessageBubble key={m.id} message={m} />)
        )}
      </div>
    </div>
  )
}
