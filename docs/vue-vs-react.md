# Vue 3 vs React — cheat sheet para la entrevista

Cada `.vue` del proyecto tiene al lado su `.react.tsx` equivalente. Abrilos lado a lado.

## La idea de fondo (si te preguntan "¿qué diferencia a Vue de React?")
- **Reactividad:** Vue usa Proxies. Mutás el estado (`count.value++`, `msg.content += t`) y Vue sabe
  exactamente qué componentes dependen de eso. React re-ejecuta la función del componente y compara;
  el estado es inmutable (`setMessages([...messages, nuevo])`).
- **El setup corre una vez:** en Vue, `<script setup>` se ejecuta una sola vez por instancia. En React,
  el cuerpo del componente corre en cada render. Por eso Vue no necesita `useCallback`, `useMemo` para
  evitar re-creaciones, ni arrays de dependencias, ni "reglas de hooks".
- **Templates vs JSX:** Vue usa HTML con directivas (`v-if`, `v-for`, `v-model`); el compilador
  optimiza las partes estáticas. React usa JS puro (JSX).

## Tabla rápida
| Concepto | Vue 3 (Composition API) | React |
|---|---|---|
| Estado | `const n = ref(0)`; `n.value++` | `const [n, setN] = useState(0)` |
| Estado objeto | `reactive({ a: 1 })` | `useState({ a: 1 })` + spread |
| Derivado | `computed(() => n.value * 2)` | `useMemo(() => n * 2, [n])` |
| Efecto por cambio | `watch(n, (nuevo, viejo) => …)` | `useEffect(() => …, [n])` |
| Efecto automático | `watchEffect(() => …)` | — (siempre declarás deps) |
| Montado | `onMounted(() => …)` | `useEffect(() => …, [])` |
| Desmontado | `onUnmounted` / `onScopeDispose` | `return () => …` dentro del useEffect |
| Esperar el DOM | `await nextTick()` | (el efecto ya corre post-render) |
| Props | `defineProps<{ msg: string }>()` | `function C({ msg }: Props)` |
| Eventos hijo→padre | `defineEmits` + `emit('send', x)`; padre `@send="fn"` | prop `onSend={fn}` |
| Two-way binding | `v-model="text"` | `value` + `onChange` |
| v-model en componente propio | `defineModel()` | `value` + `onChange` como props |
| Condicional | `v-if` / `v-else-if` / `v-else` / `v-show` | `cond ? <A/> : <B/>`, `&&` |
| Lista | `v-for="m in list" :key="m.id"` | `list.map(m => <X key={m.id}/>)` |
| Clases | `:class="{ activo: cond }"` | `className={clsx({ activo: cond })}` |
| Bind de atributo | `:disabled="x"` (`:` = expresión JS) | `disabled={x}` |
| Evento + modificador | `@submit.prevent`, `@keydown.enter.exact` | `e.preventDefault()`, chequear `e.key` |
| Children | `<slot />` | `props.children` |
| Children con nombre | `<slot name="x" />` + `<template #x>` | prop `x={<…/>}` / render props |
| Ref al DOM | `useTemplateRef('el')` + `ref="el"` | `useRef(null)` + `ref={el}` |
| Exponer métodos | `defineExpose({ focus })` | `useImperativeHandle` |
| Context / DI | `provide('k', v)` / `inject('k')` | `createContext` / `useContext` |
| Lógica reutilizable | composable `useX()` | custom hook `useX()` |
| HTML crudo | `v-html` ⚠️ XSS | `dangerouslySetInnerHTML` ⚠️ XSS |
| Archivo | SFC `.vue` (template + script + style scoped) | `.tsx` + CSS modules / Tailwind |

## Estado global: Pinia
- Es el estándar oficial (reemplazó a Vuex). Equivale a Zustand en simplicidad.
- `defineStore('id', () => { state = ref; getters = computed; actions = function })`.
- Para desestructurar state sin perder reactividad: `const { messages } = storeToRefs(store)`.
  Las actions se desestructuran directo: `const { send } = store`.
- Dentro de un store se pueden usar composables (en este proyecto: `useChatStream` dentro del store).
  En React eso no se puede con hooks.
- DevTools de Vue muestran el estado y el timeline de cambios del store.

## Ecosistema equivalente
| Necesidad | Vue | React / Angular |
|---|---|---|
| Router | Vue Router | React Router / Angular Router |
| Estado | Pinia | Zustand, Redux / NgRx |
| Librería UI | PrimeVue, Vuetify, Quasar, Naive UI | PrimeReact, MUI / PrimeNG, Angular Material |
| Meta-framework (SSR) | Nuxt | Next.js / Angular SSR |
| Utilidades | VueUse | usehooks-ts, ahooks |
| Tests | Vitest + Vue Test Utils | Vitest/Jest + Testing Library |
| Forms | VeeValidate + Zod | React Hook Form + Zod / Reactive Forms |

## Viniendo de Angular (te sirve como puente)
- `v-if`/`v-for` ≈ `@if`/`@for` (o `*ngIf`/`*ngFor`). `v-model` ≈ `[(ngModel)]`.
- `:prop="x"` ≈ `[prop]="x"`; `@evento="fn"` ≈ `(evento)="fn()"`.
- `ref()`/`computed()` ≈ `signal()`/`computed()` de Angular — el modelo mental es casi idéntico.
- `defineEmits` ≈ `@Output()` / `output()`; `defineProps` ≈ `@Input()` / `input()`.
- `provide/inject` ≈ inyección de dependencias (más simple, sin decoradores).

## Frases para la entrevista
- "Vengo de React y Angular. Vue me resultó natural: el Composition API es muy parecido a los
  signals de Angular, y la reactividad por Proxies me ahorra el manejo inmutable de React."
- "Armé un chat con Vue 3 + Pinia que consume un agente LangGraph por SSE: muestro los tokens a
  medida que llegan, el estado intermedio cuando el agente usa una tool, y las fuentes del RAG."
