/**
 * Composable = el "custom hook" de Vue.
 *
 * Diferencias con un hook de React (ver useChatStream.react.ts al lado):
 * - Se ejecuta UNA sola vez (dentro del setup), no en cada render. No hay "reglas de hooks"
 *   ni array de dependencias: podés llamarlo dentro de un if o desde un store de Pinia.
 * - `ref()` devuelve un objeto reactivo: se lee/escribe con `.value` en TS
 *   (en el template no hace falta `.value`).
 * - La limpieza se registra con `onScopeDispose` (equivale al return del useEffect).
 */
import { onScopeDispose, ref } from 'vue'
import type { ChatRequest, StreamEvent } from '../types'

const API_URL = '/api/chat' // el proxy de Vite lo manda a FastAPI :8000

export function useChatStream() {
  const isStreaming = ref(false)
  let controller: AbortController | null = null

  /**
   * Hace POST y va leyendo el cuerpo como stream SSE.
   * Llamamos a `onEvent` por cada evento `data: {...}`.
   */
  async function start(body: ChatRequest, onEvent: (e: StreamEvent) => void) {
    controller?.abort()
    controller = new AbortController()
    isStreaming.value = true

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      })
      if (!res.ok || !res.body) {
        throw new Error(`El backend respondió ${res.status}`)
      }

      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
      let buffer = ''
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += value
        // Un evento SSE termina con una línea en blanco ("\n\n").
        const events = buffer.split('\n\n')
        buffer = events.pop() ?? '' // el último puede estar incompleto
        for (const raw of events) {
          const line = raw.split('\n').find((l) => l.startsWith('data: '))
          if (line) onEvent(JSON.parse(line.slice(6)) as StreamEvent)
        }
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        onEvent({ type: 'done' }) // el usuario canceló: cerramos prolijo
      } else {
        onEvent({
          type: 'error',
          message: 'No pude conectar con el backend. ¿Está corriendo uvicorn en el puerto 8000?',
        })
      }
    } finally {
      isStreaming.value = false
      controller = null
    }
  }

  function cancel() {
    controller?.abort()
  }

  // Si el componente/store que lo usa se destruye, cortamos el stream.
  onScopeDispose(cancel)

  return { isStreaming, start, cancel }
}
