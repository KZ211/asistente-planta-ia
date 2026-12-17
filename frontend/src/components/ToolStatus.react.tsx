/**
 * ⚛️ SOLO REFERENCIA — equivalente React de ToolStatus.vue
 *
 * Slots de Vue  →  children / props que reciben JSX en React:
 *   <slot>Pensando…</slot>            →  {children ?? 'Pensando…'}
 *   <slot name="detail">…</slot>      →  {detail ?? …}           (prop de tipo ReactNode)
 *   <template #detail>…</template>    →  <ToolStatus detail={<b>…</b>} />
 *   $slots.detail                     →  detail !== undefined
 *
 * Otras diferencias: `class` → `className`, `aria-live` igual, y las props se reciben como
 * argumento de la función (en Vue: defineProps).
 */
import type { ReactNode } from 'react'

interface Props {
  query?: string
  children?: ReactNode
  detail?: ReactNode
}

export function ToolStatus({ query, children, detail }: Props) {
  return (
    <div className="flex items-center gap-2 text-sm text-base-content/70" role="status" aria-live="polite">
      <span className="loading loading-dots loading-sm text-primary" aria-hidden="true" />
      <span>{children ?? 'Pensando…'}</span>
      {(query || detail) && (
        <span className="truncate font-medium text-base-content">{detail ?? `“${query}”`}</span>
      )}
    </div>
  )
}
