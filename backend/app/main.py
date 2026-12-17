"""API HTTP: FastAPI + streaming SSE del agente LangGraph.

Correr:  uv run uvicorn app.main:app --reload --port 8000

Protocolo SSE (ver specs/001-mini-chat-rag.md): cada evento es `data: {json}\n\n`
con type = token | tool_start | tool_end | done | error.
"""

import json
import re
from collections.abc import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from langchain_core.messages import AIMessage, HumanMessage, ToolMessage
from pydantic import BaseModel, Field

from app import config
from app.agent import graph

app = FastAPI(title="Mini chat RAG")
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.FRONTEND_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    thread_id: str = Field(min_length=1, max_length=100)


def sse(event: dict) -> str:
    return f"data: {json.dumps(event, ensure_ascii=False)}\n\n"


SOURCE_RE = re.compile(r"\[Fuente: ([^\]]+)\]")


async def run_agent(req: ChatRequest) -> AsyncIterator[str]:
    cfg = {"configurable": {"thread_id": req.thread_id}}
    inputs = {"messages": [HumanMessage(req.message)]}
    try:
        # Dos modos a la vez:
        #  - "messages": tokens del LLM a medida que se generan.
        #  - "updates":  lo que devuelve cada nodo al terminar (para tool_start / tool_end).
        async for mode, chunk in graph.astream(inputs, cfg, stream_mode=["messages", "updates"]):
            if mode == "messages":
                msg, meta = chunk
                if (
                    isinstance(msg, AIMessage)  # AIMessageChunk hereda de AIMessage
                    and meta.get("langgraph_node") == "agent"
                    and isinstance(msg.content, str)
                    and msg.content
                ):
                    yield sse({"type": "token", "content": msg.content})

            elif mode == "updates":
                for node, update in chunk.items():
                    for m in (update or {}).get("messages", []):
                        if node == "agent" and isinstance(m, AIMessage):
                            for call in m.tool_calls:
                                yield sse({
                                    "type": "tool_start",
                                    "name": call["name"],
                                    "query": call["args"].get("consulta", ""),
                                })
                        elif node == "tools" and isinstance(m, ToolMessage):
                            sources = sorted(set(SOURCE_RE.findall(str(m.content))))
                            yield sse({"type": "tool_end", "name": m.name, "sources": sources})

        yield sse({"type": "done"})
    except Exception as exc:  # noqa: BLE001 — se informa al cliente en vez de cortar el stream
        yield sse({"type": "error", "message": f"{type(exc).__name__}: {exc}"})


@app.post("/chat")
async def chat(req: ChatRequest) -> StreamingResponse:
    return StreamingResponse(
        run_agent(req),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.get("/health")
async def health() -> dict:
    return {"ok": True, "model": config.CHAT_MODEL, "embeddings": config.EMBED_MODEL}
