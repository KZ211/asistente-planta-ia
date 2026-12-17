<script setup lang="ts">
/**
 * MessageBubble — una burbuja de chat.
 *
 * Conceptos Vue:
 * - defineProps<T>()  ≈ tipar las props de la función en React. Son de solo lectura.
 * - computed()        ≈ useMemo, pero se recalcula solo cuando cambia lo que lee.
 * - v-if / v-else     ≈ `cond ? <A/> : <B/>` o `cond && <A/>`
 * - :class="{...}"    ≈ className con clsx(). El ":" significa "esto es JS, no un string".
 */
import { computed } from 'vue'
import type { ChatMessage } from '../types'
import ToolStatus from './ToolStatus.vue'

const props = defineProps<{ message: ChatMessage }>()

const isUser = computed(() => props.message.role === 'user')
const isThinking = computed(
  () => props.message.status === 'streaming' && !props.message.content,
)
</script>

<template>
  <div class="chat" :class="isUser ? 'chat-end' : 'chat-start'">
    <div class="chat-header mb-1 text-xs opacity-60">
      {{ isUser ? 'Vos' : 'Asistente' }}
    </div>

    <div
      class="chat-bubble max-w-[85%] whitespace-pre-wrap break-words leading-relaxed sm:max-w-[75%]"
      :class="{
        'chat-bubble-primary': isUser,
        'bg-base-200 text-base-content': !isUser && message.status !== 'error',
        'chat-bubble-error': message.status === 'error',
      }"
    >
      <!-- Estado intermedio del agente: usando una tool o esperando el primer token -->
      <ToolStatus v-if="message.tool" :query="message.tool.query">
        Buscando en manuales:
      </ToolStatus>
      <ToolStatus v-else-if="isThinking" />

      <!-- {{ }} escapa el HTML: seguro contra XSS (como {} en JSX). Nada de v-html acá. -->
      <template v-else>
        {{ message.content }}<span
          v-if="message.status === 'streaming'"
          class="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 bg-current motion-safe:animate-pulse"
          aria-hidden="true"
        />
      </template>
    </div>

    <div v-if="message.sources.length" class="chat-footer mt-1 flex flex-wrap gap-1">
      <span class="text-xs opacity-60">Fuentes:</span>
      <!-- v-for ≈ .map(); :key cumple el mismo rol que key en React -->
      <span v-for="src in message.sources" :key="src" class="badge badge-ghost badge-sm">
        {{ src }}
      </span>
    </div>
  </div>
</template>
