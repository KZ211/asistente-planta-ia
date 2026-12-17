// Tipos compartidos (los usan tanto los archivos Vue como las referencias React).

export type Role = 'user' | 'assistant'
export type MessageStatus = 'streaming' | 'done' | 'error'

export interface ToolInfo {
  name: string
  query: string
}

export interface ChatMessage {
  id: string
  role: Role
  content: string
  status: MessageStatus
  /** Tool que el agente está ejecutando ahora (null si no hay ninguna). */
  tool: ToolInfo | null
  /** Manuales usados para responder. */
  sources: string[]
}

/** Eventos SSE que manda el backend (ver specs/001-mini-chat-rag.md). */
export type StreamEvent =
  | { type: 'token'; content: string }
  | { type: 'tool_start'; name: string; query: string }
  | { type: 'tool_end'; name: string; sources: string[] }
  | { type: 'done' }
  | { type: 'error'; message: string }

export interface ChatRequest {
  message: string
  thread_id: string
}
