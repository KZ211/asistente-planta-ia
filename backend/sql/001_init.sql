-- Correr en Supabase → SQL Editor.
-- 1) Activa pgvector
create extension if not exists vector;

-- 2) Tabla que usa SupabaseVectorStore de LangChain (768 = dims de nomic-embed-text)
create table if not exists documents (
  id bigserial primary key,
  content text,
  metadata jsonb,
  embedding vector(768)
);

-- 3) Función de búsqueda por similitud (nombre y firma que espera LangChain)
create or replace function match_documents (
  query_embedding vector(768),
  match_count int default null,
  filter jsonb default '{}'
) returns table (
  id bigint,
  content text,
  metadata jsonb,
  similarity float
)
language plpgsql
as $$
#variable_conflict use_column
begin
  return query
  select
    id,
    content,
    metadata,
    1 - (documents.embedding <=> query_embedding) as similarity
  from documents
  where metadata @> filter
  order by documents.embedding <=> query_embedding
  limit match_count;
end;
$$;
