export type ChatRole = 'user' | 'assistant'

export type ConnectionStatus = 'unverified' | 'connecting' | 'connected' | 'error'

export interface TokenUsage {
  promptTokens: number
  completionTokens: number
  totalTokens: number
}

export interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  createdAt: string
  usage?: TokenUsage
  responseTimeMs?: number
  model?: string
}

export type ChatStatus = 'idle' | 'loading' | 'error'

export interface SessionStats {
  promptTokens: number
  completionTokens: number
  totalTokens: number
  completedRequests: number
  lastResponseTimeMs: number | null
  lastTokensPerSecond: number | null
  lastUsage: TokenUsage | null
}

export const MODEL_INFO = {
  provider: 'Groq',
  model: 'qwen/qwen3.8-27b',
} as const