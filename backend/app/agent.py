"""Agente LangGraph: el modelo decide si busca en los manuales (tool) o responde directo.

    START → agent ──(¿pidió una tool?)──► tools ──► agent ──► ... ──► END
                  └──────────(no)──────────────────────────────────► END

- `MessagesState`: el estado del grafo es la lista de mensajes.
- `ToolNode` / `tools_condition`: piezas prearmadas de langgraph.prebuilt.
- `MemorySaver`: guarda el estado por `thread_id` → memoria de la conversación.
"""

from langchain_core.messages import SystemMessage
from langchain_core.tools import tool
from langchain_ollama import ChatOllama
from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, START, MessagesState, StateGraph
from langgraph.prebuilt import ToolNode, tools_condition

from app import config
from app.vectorstore import similarity_search

SYSTEM_PROMPT = """Sos un asistente técnico para operarios de planta industrial.
Respondés en español rioplatense, claro y breve (máximo 6 líneas o una lista corta).
Para cualquier pregunta sobre equipos, sensores, PLC, calibración, mantenimiento, fallas o
seguridad, SIEMPRE usá primero la herramienta `buscar_manual`.
Basate solo en lo que devuelve la herramienta. Si no está en los manuales, decí que no lo sabés.
Si la pregunta es un saludo o charla general, respondé sin usar herramientas."""


@tool
def buscar_manual(consulta: str) -> str:
    """Busca en los manuales técnicos de la planta (sensores, PLC, mantenimiento, fallas).

    Args:
        consulta: qué buscar, en pocas palabras. Ej: "frecuencia de calibración sensor de caudal".
    """
    docs = similarity_search(consulta, k=4)
    if not docs:
        return "No se encontró información en los manuales."
    return "\n\n---\n\n".join(
        f"[Fuente: {d.metadata.get('source', '?')}]\n{d.page_content}" for d in docs
    )


TOOLS = [buscar_manual]

# temperature baja: respuestas más fieles al manual. num_ctx moderado para no saturar 16 GB.
llm = ChatOllama(
    model=config.CHAT_MODEL,
    base_url=config.OLLAMA_BASE_URL,
    temperature=0.2,
    num_ctx=4096,
).bind_tools(TOOLS)


async def agent_node(state: MessagesState) -> dict:
    messages = [SystemMessage(SYSTEM_PROMPT), *state["messages"]]
    # ainvoke (async): LangGraph igual captura los tokens para stream_mode="messages".
    return {"messages": [await llm.ainvoke(messages)]}


def build_graph():
    g = StateGraph(MessagesState)
    g.add_node("agent", agent_node)
    g.add_node("tools", ToolNode(TOOLS))
    g.add_edge(START, "agent")
    g.add_conditional_edges("agent", tools_condition, {"tools": "tools", END: END})
    g.add_edge("tools", "agent")
    return g.compile(checkpointer=MemorySaver())


graph = build_graph()
