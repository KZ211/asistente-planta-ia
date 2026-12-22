# Asistente de Planta — mini chat RAG con IA local

Asistente para técnicos de planta: le preguntás algo ("¿cada cuánto se calibra el caudalímetro FX-200?")
y un **agente de IA** busca la respuesta en manuales técnicos, responde citando de qué manual la sacó
y recuerda la conversación para que puedas repreguntar.

**Todo corre local**: el modelo de lenguaje vive en una MacBook 2019 (i7, 16 GB, sin GPU) con Ollama.
Sin APIs pagas y sin que la documentación salga de la máquina.

## ¿Por qué hice este proyecto?
Es un proyecto de aprendizaje con tres objetivos:

1. **Aprender Vue 3** viniendo de React y Angular. Cada componente `.vue` tiene al lado su equivalente
   `*.react.tsx` (solo referencia, no se compila) con comentarios sobre qué cambia y por qué:
   reactividad mutable vs inmutable, `v-model` vs `useState`, slots vs `children`, Pinia vs Zustand.
   Resumen en [`docs/vue-vs-react.md`](docs/vue-vs-react.md).
2. **Practicar LangChain + LangGraph** armando un agente real con *tool calling*, RAG y memoria
   por conversación, con streaming token a token hasta el navegador.
3. **Probar IA local en hardware modesto**: elegir modelos chicos (`qwen2.5:3b` + `nomic-embed-text`)
   que soporten herramientas y respondan bien en español sin agotar la RAM.

Los manuales de `backend/data/` son **ficticios**, escritos para la demo.
Se trabajó con Spec Driven Development: [`specs/001-mini-chat-rag.md`](specs/001-mini-chat-rag.md).

## Stack
| Capa | Tecnología |
|---|---|
| Frontend | Vue 3 (`<script setup>`) + TypeScript + Pinia + Tailwind 4 + DaisyUI 5 + Vite |
| Backend | Python 3.12 + FastAPI, streaming con Server-Sent Events |
| Agente | LangGraph (`StateGraph`, `ToolNode`, `MemorySaver`) + LangChain (`ChatOllama`, `@tool`) |
| Modelos | Ollama: `qwen2.5:3b` (chat) y `nomic-embed-text` (embeddings, 768 dims) |
| Vectores | Supabase + pgvector, búsqueda por similitud coseno con una función RPC |

## Arquitectura
```
Vue (5173) ──POST /api/chat──► FastAPI (8000) ──► LangGraph agent ──► Ollama qwen2.5:3b
     ▲        (proxy de Vite)        │                 │
     └──── SSE: token / tool_* ──────┘                 └─► tool buscar_manual
                                                             └─► Ollama nomic-embed-text
                                                             └─► Supabase match_documents()
```

## 1. Ollama (una sola vez)
```bash
brew install ollama          # o descargar la app desde ollama.com
ollama serve                 # deja el servidor en :11434 (la app de escritorio lo hace sola)
ollama pull qwen2.5:3b       # chat con tool calling (~1,9 GB)
ollama pull nomic-embed-text # embeddings (~270 MB)
```
Mac Intel sin GPU: si las respuestas tardan mucho, usá `qwen2.5:1.5b` (cambiá `CHAT_MODEL` en `.env`).
Cerrá Chrome y otras apps pesadas mientras lo usás: el modelo ocupa ~3 GB de RAM.

## 2. Supabase (una sola vez)
1. Crear un proyecto gratis en https://supabase.com.
2. SQL Editor → pegar y ejecutar [`backend/sql/001_init.sql`](backend/sql/001_init.sql).
3. Project Settings → API → copiar la URL y la key `service_role`.

## 3. Backend
```bash
cd backend
cp .env.example .env               # completar SUPABASE_URL y SUPABASE_SERVICE_KEY
uv sync
uv run python -m app.ingest        # carga los manuales de data/ en Supabase
uv run uvicorn app.main:app --reload --port 8000
```
Probar sin frontend:
```bash
curl -N -X POST localhost:8000/chat -H 'Content-Type: application/json' \
  -d '{"message":"¿Cada cuánto se calibra el caudalímetro?","thread_id":"t1"}'
```

## 4. Frontend
```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
npm run build          # vue-tsc + vite build
npm run check:react    # type-check de los archivos React de referencia
```

## Qué mirar en el código
| Archivo | Concepto |
|---|---|
| `backend/app/agent.py` | Grafo LangGraph: `agent ⇄ tools`, `ToolNode`, `tools_condition`, `MemorySaver` |
| `backend/app/main.py` | `astream(stream_mode=["messages","updates"])` → eventos SSE |
| `backend/app/vectorstore.py` | RAG a mano: embeddings + RPC `match_documents` |
| `frontend/src/composables/useChatStream.ts` | Leer SSE con `fetch` + `ReadableStream`, cancelar con `AbortController` |
| `frontend/src/stores/chat.ts` | Pinia setup store, mutación reactiva token a token |
| `frontend/src/components/*.vue` | props, emits, slots, v-model, watch, template refs |

## Próximos pasos para llevarlo a producción
- `MemorySaver` → `PostgresSaver` (la memoria sobrevive reinicios y escala a varias instancias).
- Autenticación + RLS en Supabase; la `service_role` key solo en el servidor.
- Renderizar markdown sanitizado (DOMPurify) en las respuestas.
- Evaluaciones del RAG (preguntas con respuesta esperada) y trazas con LangSmith.
- Umbral de similitud en la búsqueda para no mostrar fuentes poco relevantes.
