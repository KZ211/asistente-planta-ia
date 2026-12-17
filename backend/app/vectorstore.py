"""Vector store mínimo sobre Supabase (pgvector).

¿Por qué no `SupabaseVectorStore` de LangChain? Vive en `langchain-community`, que está
deprecado. Además, escribirlo a mano deja claro qué es un RAG por dentro:

  ingesta:  texto → embedding (Ollama) → insert en la tabla `documents`
  búsqueda: pregunta → embedding → RPC `match_documents` (similitud coseno) → top-k chunks
"""

from functools import lru_cache

from langchain_core.documents import Document
from langchain_ollama import OllamaEmbeddings
from supabase import Client, create_client

from app import config


@lru_cache
def get_embeddings() -> OllamaEmbeddings:
    return OllamaEmbeddings(model=config.EMBED_MODEL, base_url=config.OLLAMA_BASE_URL)


@lru_cache
def get_client() -> Client:
    if not config.SUPABASE_URL or not config.SUPABASE_SERVICE_KEY:
        raise RuntimeError("Faltan SUPABASE_URL / SUPABASE_SERVICE_KEY en backend/.env")
    return create_client(config.SUPABASE_URL, config.SUPABASE_SERVICE_KEY)


# nomic-embed-text rinde mejor con estos prefijos de tarea (doc vs. consulta).
DOC_PREFIX = "search_document: "
QUERY_PREFIX = "search_query: "


def add_documents(docs: list[Document], batch_size: int = 16) -> int:
    """Calcula embeddings e inserta en lotes. Devuelve cuántos chunks insertó."""
    client = get_client()
    emb = get_embeddings()
    total = 0
    for i in range(0, len(docs), batch_size):
        batch = docs[i : i + batch_size]
        vectors = emb.embed_documents([DOC_PREFIX + d.page_content for d in batch])
        rows = [
            {"content": d.page_content, "metadata": d.metadata, "embedding": v}
            for d, v in zip(batch, vectors)
        ]
        client.table(config.TABLE_NAME).insert(rows).execute()
        total += len(rows)
    return total


def clear_documents() -> None:
    """Borra todo (para re-ingestar sin duplicados)."""
    get_client().table(config.TABLE_NAME).delete().gte("id", 0).execute()


def similarity_search(query: str, k: int = 4) -> list[Document]:
    vector = get_embeddings().embed_query(QUERY_PREFIX + query)
    res = (
        get_client()
        .rpc(config.MATCH_FUNCTION, {"query_embedding": vector, "match_count": k, "filter": {}})
        .execute()
    )
    return [
        Document(
            page_content=row["content"],
            metadata={**(row.get("metadata") or {}), "similarity": row.get("similarity")},
        )
        for row in res.data or []
    ]
