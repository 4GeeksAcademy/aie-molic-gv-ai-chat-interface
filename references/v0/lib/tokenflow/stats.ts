import type { ChatMessage, SessionStats } from './types'

export function computeSessionStats(messages: ChatMessage[]): SessionStats {
  const responses = messages.filter((m) => m.role === 'assistant' && m.usage)
  const promptTokens = responses.reduce((sum, m) => sum + (m.usage?.promptTokens ?? 0), 0)
  const completionTokens = responses.reduce((sum, m) => sum + (m.usage?.completionTokens ?? 0), 0)
  const last = responses.at(-1)
  const lastResponseTimeMs = last?.responseTimeMs ?? null
  const lastTokensPerSecond =
    last?.usage && lastResponseTimeMs
      ? Math.round(last.usage.completionTokens / (lastResponseTimeMs / 1000))
      : null

  return {
    promptTokens,
    completionTokens,
    totalTokens: promptTokens + completionTokens,
    completedRequests: responses.length,
    lastResponseTimeMs,
    lastTokensPerSecond,
    lastUsage: last?.usage ?? null,
  }
}

const numberFormatter = new Intl.NumberFormat('es-ES')

export function formatNumber(value: number) {
  return numberFormatter.format(value)
}

export function formatDuration(ms: number | null) {
  if (ms === null) return '—'
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2).replace('.', ',')} s`
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
}
