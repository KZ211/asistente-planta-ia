<script setup lang="ts">
/**
 * MessageList — lista de mensajes con auto-scroll y estado vacío con sugerencias.
 *
 * Conceptos Vue:
 * - Template ref: `const el = useTemplateRef('scroller')` + `ref="scroller"` ≈ useRef + ref={...}
 * - watch(fuente, cb)      ≈ useEffect(cb, [deps]) pero SOLO corre cuando cambia la fuente.
 * - nextTick()             = esperar a que Vue actualice el DOM (no hay equivalente directo
 *                            en React; allá el efecto ya corre después del render).
 * - defineEmits            ≈ pasar callbacks por props (onPick). En Vue el hijo "emite" y el
 *                            padre escucha con @pick="...".
 */
import { nextTick, useTemplateRef, watch } from 'vue'
import type { ChatMessage } from '../types'
import MessageBubble from './MessageBubble.vue'

const props = defineProps<{ messages: ChatMessage[] }>()
const emit = defineEmits<{ pick: [text: string] }>()

const suggestions = [
  '¿Cada cuánto se calibra el caudalímetro FX-200?',
  '¿Qué significa el LED ERR rojo intermitente en el PLC?',
  '¿Cuáles son los pasos del bloqueo LOTO?',
]

const scroller = useTemplateRef<HTMLElement>('scroller')

// Observamos la cantidad de mensajes Y el largo del último (crece token a token).
watch(
  () => [props.messages.length, props.messages.at(-1)?.content.length, props.messages.at(-1)?.tool],
  async () => {
    await nextTick()
    const el = scroller.value
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
  },
)
</script>

<template>
  <div ref="scroller" class="flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-6">
    <div class="mx-auto flex w-full max-w-3xl flex-col gap-1">
      <!-- Estado vacío -->
      <section v-if="messages.length === 0" class="flex flex-col gap-4 pt-6 sm:pt-12">
        <div>
          <h2 class="text-xl font-semibold text-balance sm:text-2xl">
            ¿Qué necesitás saber de la planta?
          </h2>
          <p class="mt-1 text-sm text-base-content/70">
            Respondo con los manuales técnicos cargados: caudalímetro FX-200, PLC NOVA-S7 y
            mantenimiento preventivo.
          </p>
        </div>
        <ul class="flex flex-col gap-2">
          <li v-for="s in suggestions" :key="s">
            <button
              type="button"
              class="btn btn-block h-auto min-h-12 justify-start border-base-300 bg-base-100 py-3 text-left font-normal normal-case shadow-none hover:border-primary hover:bg-base-200"
              @click="emit('pick', s)"
            >
              {{ s }}
            </button>
          </li>
        </ul>
      </section>

      <!-- v-else y v-for en elementos separados: no se mezclan en el mismo tag -->
      <template v-else>
        <MessageBubble v-for="m in messages" :key="m.id" :message="m" />
      </template>
    </div>
  </div>
</template>
