export interface ApiSuccess {
  content: string
  model: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

export interface ApiError {
  error: string
  code: string
}

export class ChatError extends Error {
  code: string

  constructor(message: string, code: string) {
    super(message)
    this.name = 'ChatError'
    this.code = code
  }
}

export async function sendChatMessage(
  messages: { role: 'user' | 'assistant'; content: string }[],
): Promise<ApiSuccess> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  })

  const data: ApiSuccess | ApiError = await response.json()

  if (!response.ok) {
    const apiError = data as ApiError
    throw new ChatError(
      apiError.error || 'Error desconocido al comunicarse con el servidor.',
      apiError.code || 'UNKNOWN',
    )
  }

  return data as ApiSuccess
}