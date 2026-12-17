"""Configuración centralizada: lee .env y define los modelos.

Elegidos para una MacBook Intel 2019 (sin GPU usable por Ollama):
- qwen2.5:3b  → chat con soporte de tool calling, bien en español.
- nomic-embed-text → embeddings de 768 dimensiones (coincide con vector(768) en el SQL).
"""

import os

from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
# Usamos la service_role key porque el backend escribe en la tabla (ingesta).
# Nunca exponer esta key en el frontend.
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY", "")

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
CHAT_MODEL = os.getenv("CHAT_MODEL", "qwen2.5:3b")
EMBED_MODEL = os.getenv("EMBED_MODEL", "nomic-embed-text")

TABLE_NAME = "documents"
MATCH_FUNCTION = "match_documents"

FRONTEND_ORIGINS = os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",")
