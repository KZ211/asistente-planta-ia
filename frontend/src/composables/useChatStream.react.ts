/**
 * ⚛️ SOLO REFERENCIA — equivalente React de useChatStream.ts (no se compila en la app).
 *
 * Qué cambia respecto de Vue:
 * 1. useState en vez de ref(): leés `isStreaming` directo (sin .value) y escribís con setIsStreaming.
 * 2. El AbortController va en useRef: en React el cuerpo del hook se re-ejecuta en CADA render,
 *    así que una variable `let` común se perdería. En Vue el setup corre una sola vez.
 * 3. Las funciones conviene envolverlas en useCallback para que no cambien de identidad en cada
 *    render (si no, rompés memo/useEffect de los hijos). En Vue no existe ese problema.
 * 4. La limpieza al desmontar va en el return de useEffect (en Vue: onScopeDispose).
 * 5. Reglas de hooks: no se puede llamar dentro de if/loops ni fuera de un componente/hook.
 *    (Por eso en React no podés usarlo dentro de un store de Zustand como sí hacemos en Pinia.)
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChatRequest, StreamEvent } from '../types'

const API_URL = '/api/chat'

export function useChatStream() {
  const [isStreaming, setIsStreaming] = useState(false)
  const controllerRef = useRef<AbortController | null>(null)

  const start = useCallback(async (body: ChatRequest, onEvent: (e: StreamEvent) => void) => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setIsStreaming(true)

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      })
      if (!res.ok || !res.body) throw new Error(`El backend respondió ${res.status}`)

      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
      let buffer = ''
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += value
        const events = buffer.split('\n\n')
        buffer = events.pop() ?? ''
        for (const raw of events) {
          const line = raw.split('\n').find((l) => l.startsWith('data: '))
          if (line) onEvent(JSON.parse(line.slice(6)) as StreamEvent)
        }
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') onEvent({ type: 'done' })
      else onEvent({ type: 'error', message: 'No pude conectar con el backend.' })
    } finally {
      setIsStreaming(false)
      controllerRef.current = null
    }
  }, [])

  const cancel = useCallback(() => controllerRef.current?.abort(), [])

  // ≈ onScopeDispose(cancel)
  useEffect(() => cancel, [cancel])

  return { isStreaming, start, cancel }
}
