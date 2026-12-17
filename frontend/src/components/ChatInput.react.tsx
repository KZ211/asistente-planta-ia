/**
 * ⚛️ SOLO REFERENCIA — equivalente React de ChatInput.vue
 *
 * | Vue                                   | React                                                  |
 * |---------------------------------------|--------------------------------------------------------|
 * | const text = ref('')                  | const [text, setText] = useState('')                   |
 * | v-model="text"                        | value={text} onChange={e => setText(e.target.value)}   |
 * | @submit.prevent="submit"              | onSubmit={e => { e.preventDefault(); submit() }}       |
 * | @keydown.enter.exact.prevent="submit" | onKeyDown: chequear e.key, e.shiftKey... a mano        |
 * | defineEmits<{ send, cancel }>()       | props onSend / onCancel                                |
 * | defineExpose({ focus })               | forwardRef + useImperativeHandle (o ref como prop, R19)|
 * | :disabled="!text.trim()"              | disabled={!text.trim()}                                |
 *
 * Bonus: en Vue 3.4+ existe `defineModel()` para que el PADRE haga v-model sobre este
 * componente (<ChatInput v-model="draft" />). En React sería value + onChange como props.
 */
import { useImperativeHandle, useRef, useState, type FormEvent, type KeyboardEvent, type Ref } from 'react'

export interface ChatInputHandle {
  focus: () => void
}

interface Props {
  streaming: boolean
  onSend: (text: string) => void
  onCancel: () => void
  ref?: Ref<ChatInputHandle> // React 19: `ref` llega como prop común
}

export function ChatInput({ streaming, onSend, onCancel, ref }: Props) {
  const [text, setText] = useState('')
  const textarea = useRef<HTMLTextAreaElement>(null)

  useImperativeHandle(ref, () => ({ focus: () => textarea.current?.focus() }), [])

  function submit() {
    if (!text.trim()) return
    onSend(text)
    setText('')
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Lo que en Vue resuelve el modificador `.enter.exact.prevent`
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault()
      submit()
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    submit()
  }

  return (
    <form className="border-t border-base-300 bg-base-100 px-3 pt-3 pb-3 sm:px-6" onSubmit={onSubmit}>
      <div className="mx-auto flex w-full max-w-3xl items-end gap-2">
        <label htmlFor="chat-input" className="sr-only">
          Escribí tu pregunta
        </label>
        <textarea
          id="chat-input"
          ref={textarea}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          placeholder="Preguntá sobre un equipo, una falla o un procedimiento…"
          className="textarea textarea-bordered field-sizing-content max-h-40 min-h-12 flex-1 resize-none text-base"
        />
        {streaming ? (
          <button type="button" className="btn btn-square btn-outline h-12 w-12" aria-label="Detener respuesta" onClick={onCancel}>
            ■
          </button>
        ) : (
          <button type="submit" className="btn btn-square btn-primary h-12 w-12" disabled={!text.trim()} aria-label="Enviar">
            →
          </button>
        )}
      </div>
    </form>
  )
}
