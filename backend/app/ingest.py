"""Carga los manuales de backend/data/*.md en Supabase.

Uso:  uv run python -m app.ingest
"""

from pathlib import Path

from langchain_core.documents import Document
from langchain_text_splitters import MarkdownHeaderTextSplitter, RecursiveCharacterTextSplitter

from app.vectorstore import add_documents, clear_documents

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

# 1) Cortamos por títulos de markdown: cada sección queda como un chunk con su contexto.
header_splitter = MarkdownHeaderTextSplitter(
    headers_to_split_on=[("#", "manual"), ("##", "seccion")],
    strip_headers=False,
)
# 2) Si una sección es muy larga, la partimos más (con solapamiento para no perder contexto).
size_splitter = RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=100)


def load_chunks() -> list[Document]:
    chunks: list[Document] = []
    for path in sorted(DATA_DIR.glob("*.md")):
        sections = header_splitter.split_text(path.read_text(encoding="utf-8"))
        for doc in size_splitter.split_documents(sections):
            doc.metadata["source"] = path.name
            chunks.append(doc)
    return chunks


def main() -> None:
    chunks = load_chunks()
    print(f"{len(chunks)} chunks de {len(list(DATA_DIR.glob('*.md')))} manuales")
    clear_documents()
    n = add_documents(chunks)
    print(f"Insertados {n} chunks en Supabase ✔")


if __name__ == "__main__":
    main()
