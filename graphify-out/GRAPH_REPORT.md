# Graph Report - langchain  (2026-12-17)

## Corpus Check
- Corpus is ~8,651 words - fits in a single context window. You may not need a graph.

## Summary
- 258 nodes · 371 edges · 13 communities (11 shown, 2 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 29 edges (avg confidence: 0.87)
- Token cost: 117,287 input · 0 output

## Community Hubs (Navigation)
- Agente LangGraph y RAG
- Componentes Vue del chat
- Dependencias frontend
- Referencias React
- Docs y cheat sheet Vue/React
- API FastAPI + SSE
- Manuales de planta (datos RAG)
- Config TS Node
- Config TS App
- Config TS React
- Favicon e identidad
- tsconfig raíz
- Proyecto backend

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 15 edges
2. `compilerOptions` - 11 edges
3. `ChatMessage` - 10 edges
4. `vue` - 9 edges
5. `compilerOptions` - 8 edges
6. `add_documents()` - 7 edges
7. `react` - 7 edges
8. `ChatWindow()` - 7 edges
9. `Manual del caudalímetro FX-200` - 7 edges
10. `Vue 3 vs React cheat sheet` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Functional requirements RF1–RF7 (streaming, tool status, sources, memory, cancel, ingest)` --references--> `Mantenimiento preventivo — Línea de envasado 3`  [INFERRED]
  specs/001-mini-chat-rag.md → backend/data/mantenimiento-preventivo.md
- `Functional requirements RF1–RF7 (streaming, tool status, sources, memory, cancel, ingest)` --references--> `Manual del PLC NOVA-S7`  [INFERRED]
  specs/001-mini-chat-rag.md → backend/data/plc-nova-s7.md
- `Functional requirements RF1–RF7 (streaming, tool status, sources, memory, cancel, ingest)` --references--> `Manual del caudalímetro FX-200`  [INFERRED]
  specs/001-mini-chat-rag.md → backend/data/sensor-caudal-fx200.md
- `Supabase documents table + match_documents()` --shares_data_with--> `nomic-embed-text embeddings`  [INFERRED]
  specs/001-mini-chat-rag.md → README.md
- `Backend setup (uv, ingest, uvicorn)` --references--> `Mantenimiento preventivo — Línea de envasado 3`  [INFERRED]
  README.md → backend/data/mantenimiento-preventivo.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **RAG chat pipeline (LangGraph agent → buscar_manual → Supabase pgvector → SSE)** — specs_001_mini_chat_rag_langgraph_graph, specs_001_mini_chat_rag_buscar_manual_tool, specs_001_mini_chat_rag_documents_table, readme_nomic_embed_text, readme_qwen2_5_3b, specs_001_mini_chat_rag_sse_contract [EXTRACTED 1.00]
- **Ingested fictional plant manual corpus** — backend_data_mantenimiento_preventivo, backend_data_plc_nova_s7, backend_data_sensor_caudal_fx200 [INFERRED 0.95]
- **Spec 001 design decisions** — specs_001_mini_chat_rag_decision_sse_over_websockets, specs_001_mini_chat_rag_decision_supabase_cloud, specs_001_mini_chat_rag_decision_memorysaver [EXTRACTED 1.00]

## Communities (13 total, 2 thin omitted)

### Community 0 - "Agente LangGraph y RAG"
Cohesion: 0.07
Nodes (10): agent_node(), build_graph(), buscar_manual(), load_chunks(), main(), add_documents(), clear_documents(), get_client() (+2 more)

### Community 1 - "Componentes Vue del chat"
Cohesion: 0.07
Nodes (24): dependencies, pinia@^4.1.1, vue@^3.5.47, emit, submit(), text, textarea, backend (+16 more)

### Community 2 - "Dependencias frontend"
Cohesion: 0.08
Nodes (33): devDependencies, daisyui@^5.8.3, react@^19.3.1, tailwindcss@^4.3.5, @tailwindcss/vite@^4.3.5, @types/node@^26.6.12, @types/react@^19.3.4, typescript@~6.0.3 (+25 more)

### Community 3 - "Referencias React"
Cohesion: 0.12
Nodes (25): ChatInput(), onKeyDown(), onSubmit(), submit(), ChatInputHandle, Props, ChatWindow(), MessageBubble() (+17 more)

### Community 4 - "Docs y cheat sheet Vue/React"
Cohesion: 0.14
Nodes (18): Vue 3 vs React cheat sheet, Angular → Vue bridge (signals ≈ ref/computed), Vue Composition API ↔ React hooks mapping table, Vue vs React/Angular ecosystem equivalents, Frases para la entrevista, Pinia (global state), Asistente de Planta README, Vue → FastAPI → LangGraph → Ollama/Supabase flow (+10 more)

### Community 5 - "API FastAPI + SSE"
Cohesion: 0.14
Nodes (5): chat(), ChatRequest, health(), run_agent(), sse()

### Community 6 - "Manuales de planta (datos RAG)"
Cohesion: 0.13
Nodes (18): Mantenimiento preventivo — Línea de envasado 3, Elementos de protección personal (EPP), Maintenance frequencies (daily→annual), Bloqueo y etiquetado (LOTO) procedure, Manual del PLC NOVA-S7, NOVA-S7 4-20 mA analog sensor inputs, NOVA-S7 battery replacement and program backup, NOVA-S7 LED indicators (RUN/ERR/BAT) (+10 more)

### Community 7 - "Config TS Node"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 8 - "Config TS App"
Cohesion: 0.15
Nodes (12): compilerOptions, allowArbitraryExtensions, erasableSyntaxOnly, noFallthroughCasesInSwitch, noUnusedLocals, noUnusedParameters, tsBuildInfoFile, types (+4 more)

### Community 9 - "Config TS React"
Cohesion: 0.15
Nodes (12): compilerOptions, allowImportingTsExtensions, jsx, lib, module, moduleResolution, noEmit, skipLibCheck (+4 more)

### Community 10 - "Favicon e identidad"
Cohesion: 0.67
Nodes (3): favicon.svg (app favicon), Chat speech-bubble icon (white bubble on teal rounded square #0f766e), Teal brand color #0f766e

## Knowledge Gaps
- **12 isolated node(s):** `chat-rag-backend`, `@vue/tsconfig/tsconfig.dom.json`, `Supabase setup (001_init.sql, service_role)`, `Elementos de protección personal (EPP)`, `NOVA-S7 LED indicators (RUN/ERR/BAT)` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 119 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vue` connect `Componentes Vue del chat` to `Dependencias frontend`, `Referencias React`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **What connects `chat-rag-backend`, `@vue/tsconfig/tsconfig.dom.json`, `Supabase setup (001_init.sql, service_role)` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Agente LangGraph y RAG` be split into smaller, more focused modules?**
  _Cohesion score 0.07073170731707316 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Referencias React` to `Dependencias frontend`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `Componentes Vue del chat` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
- **Should `Dependencias frontend` be split into smaller, more focused modules?**
  _Cohesion score 0.07899159663865546 - nodes in this community are weakly interconnected._
- **Should `Referencias React` be split into smaller, more focused modules?**
  _Cohesion score 0.11596638655462185 - nodes in this community are weakly interconnected._