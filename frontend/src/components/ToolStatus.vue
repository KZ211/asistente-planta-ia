<script setup lang="ts">
/**
 * ToolStatus — muestra qué está haciendo el agente ("Buscando en manuales…").
 *
 * Concepto Vue clave: SLOTS (≈ `children` / render props de React).
 * - <slot /> por defecto          ≈ props.children
 * - <slot name="detail" />        ≈ una prop extra tipo `detail={<... />}`
 * - el contenido "de fábrica" entre <slot>...</slot> se usa si el padre no pasa nada.
 */
defineProps<{
  /** Lo que el agente está buscando. */
  query?: string
}>()
</script>

<template>
  <div class="flex items-center gap-2 text-sm text-base-content/70" role="status" aria-live="polite">
    <span class="loading loading-dots loading-sm text-primary" aria-hidden="true" />
    <span>
      <slot>Pensando…</slot>
    </span>
    <!-- slot con nombre: el padre lo llena con <template #detail> -->
    <span v-if="query || $slots.detail" class="truncate font-medium text-base-content">
      <slot name="detail">“{{ query }}”</slot>
    </span>
  </div>
</template>
