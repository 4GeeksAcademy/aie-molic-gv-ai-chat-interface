import type { ChatMessage } from './types'

/**
 * DATOS DE DEMOSTRACIÓN — se usan únicamente para mostrar el diseño.
 * Sustituir por respuestas reales de Groq en la integración posterior.
 */
export const DEMO_CONVERSATION: ChatMessage[] = [
  {
    id: 'demo-1',
    role: 'user',
    content: '¿Qué es un token en un modelo de lenguaje y por qué importa su consumo?',
    createdAt: '2026-11-27T10:02:00.000Z',
  },
  {
    id: 'demo-2',
    role: 'assistant',
    content: `Un **token** es la unidad mínima de texto que procesa un modelo de lenguaje. Puede ser una palabra completa, una parte de ella o un signo de puntuación.

Su consumo importa por tres motivos:

- **Coste:** las APIs facturan por tokens de entrada y de salida.
- **Contexto:** cada modelo tiene un límite máximo de tokens por conversación.
- **Latencia:** más tokens generados implican respuestas más lentas.

Como referencia, en español un token equivale aproximadamente a 3 o 4 caracteres.`,
    createdAt: '2026-11-27T10:02:04.000Z',
    usage: { promptTokens: 42, completionTokens: 128, totalTokens: 170 },
    responseTimeMs: 820,
  },
  {
    id: 'demo-3',
    role: 'user',
    content: '¿Cómo puedo estimar los tokens de un texto en JavaScript?',
    createdAt: '2026-11-27T10:03:10.000Z',
  },
  {
    id: 'demo-4',
    role: 'assistant',
    content: `Puedes hacer una estimación rápida dividiendo el número de caracteres entre 4:

\`\`\`ts
export function estimateTokens(text: string): number {
  return Math.ceil(text.trim().length / 4)
}

estimateTokens('Hola, ¿cómo estás?') // ≈ 5
\`\`\`

Para obtener cifras exactas:

1. Usa el tokenizador oficial del modelo.
2. Consulta el campo \`usage\` que devuelve la API en cada respuesta.
3. Acumula los valores para calcular el consumo de la sesión.`,
    createdAt: '2026-11-27T10:03:13.000Z',
    usage: { promptTokens: 214, completionTokens: 156, totalTokens: 370 },
    responseTimeMs: 960,
  },
]

const DEMO_REPLIES = [
  `Esta es una **respuesta simulada** para demostrar el diseño de la interfaz.

En la versión final, aquí aparecerá la respuesta real generada por \`qwen/qwen3.6-27b\` a través de Groq, junto con:

- Los tokens de entrada enviados.
- Los tokens de salida generados.
- El tiempo de respuesta y la velocidad en tokens por segundo.`,
  `Respuesta de demostración. Un ejemplo de bloque de código con formato:

\`\`\`ts
const usage = { prompt: 120, completion: 240 }
const total = usage.prompt + usage.completion
\`\`\`

Las métricas del panel lateral se actualizan con cada interacción.`,
]

export function createDemoReply(history: ChatMessage[], index: number): ChatMessage {
  const content = DEMO_REPLIES[index % DEMO_REPLIES.length]
  const promptTokens =
    Math.ceil(history.reduce((sum, m) => sum + m.content.length, 0) / 4) + 24
  const completionTokens = Math.ceil(content.length / 4)
  const responseTimeMs = 650 + completionTokens * 3

  return {
    id: `demo-reply-${Date.now()}`,
    role: 'assistant',
    content,
    createdAt: new Date().toISOString(),
    usage: { promptTokens, completionTokens, totalTokens: promptTokens + completionTokens },
    responseTimeMs,
  }
}
