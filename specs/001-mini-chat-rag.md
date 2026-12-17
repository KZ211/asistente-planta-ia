# Spec 001 — Mini chat RAG (Vue 3 + LangGraph + Ollama + Supabase)

## Objetivo
Chat web donde un operario consulta manuales técnicos industriales. Un agente LangGraph decide
cuándo buscar en los manuales (tool `buscar_manual` sobre Supabase pgvector) y responde en streaming.
Proyecto de aprendizaje: cada componente Vue tiene al lado su equivalente React de referencia.

## Requisitos funcionales
- RF1. El usuario escribe una pregunta y ve la respuesta token a token (streaming).
- RF2. Mientras el agente usa una tool, la UI muestra el estado ("Buscando en manuales: <query>").
- RF3. Debajo de la respuesta se listan las fuentes (archivo del manual) usadas.
- RF4. La conversación tiene memoria: preguntas de seguimiento usan el contexto (mismo `thread_id`).
- RF5. Botón "Nueva conversación" que genera un `thread_id` nuevo y limpia la UI.
- RF6. Se puede cancelar una respuesta en curso.
- RF7. Script de ingesta que carga `backend/data/*.md` en Supabase.

## Requisitos no funcionales
- Corre en MacBook Intel i7 2019, 16 GB, sin GPU: modelo `qwen2.5:3b` (fallback `qwen2.5:1.5b`).
- Embeddings locales `nomic-embed-text` (768 dims). Sin claves de pago.
- Mobile first (360–414 px), luego desktop.
- `prefers-reduced-motion` respetado.

## Contrato API
`POST /chat` body `{ "message": string, "thread_id": string }` → `text/event-stream`.
Cada evento: `data: <json>\n\n` con `type`:
| type | payload |
|---|---|
| `token` | `{ content }` |
| `tool_start` | `{ name, query }` |
| `tool_end` | `{ name, sources: string[] }` |
| `done` | `{}` |
| `error` | `{ message }` |

`GET /health` → `{ ok: true, model }`.

## Modelo de datos (Supabase)
Tabla `documents(id bigserial pk, content text, metadata jsonb, embedding vector(768))`.
Función `match_documents(query_embedding vector(768), match_count int, filter jsonb)` → id, content, metadata, similarity (coseno).
`metadata.source` = nombre del archivo.

## Grafo LangGraph
`START → agent → tools_condition → (tools → agent) | END`, checkpointer `MemorySaver`.

## Criterios de aceptación
- CA1. "¿Cada cuánto se calibra el sensor?" dispara `tool_start` y responde con dato del manual.
- CA2. Pregunta de seguimiento ("¿y qué herramientas necesito para eso?") se resuelve con contexto.
- CA3. `npm run build` pasa; los archivos `*.react.tsx` no se compilan.
- CA4. Sin backend levantado, la UI muestra un error entendible, no se rompe.

## Decisiones
- SSE en vez de WebSockets: flujo unidireccional servidor→cliente, más simple.
- Supabase cloud (free) en vez de local: evita Docker en 16 GB junto a Ollama.
- `MemorySaver` en memoria: suficiente para demo; en producción → checkpointer Postgres.
