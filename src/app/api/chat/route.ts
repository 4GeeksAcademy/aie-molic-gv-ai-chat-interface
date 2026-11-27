import { NextResponse } from 'next/server'

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'qwen/qwen3.8-27b'
const SYSTEM_PROMPT = 'Eres un asistente útil. Responde en español de forma clara y concisa.'

interface GroqMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface RequestBody {
  messages: { role: 'user' | 'assistant'; content: string }[]
}

function buildErrorResponse(error: string, code: string, status: number) {
  return NextResponse.json({ error, code }, { status })
}

export async function POST(request: Request) {
  try {
    // 1. Validar API Key
    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return buildErrorResponse(
        'La API Key de Groq no está configurada en el servidor.',
        'AUTH_ERROR',
        500,
      )
    }

    // 2. Validar body
    let body: RequestBody
    try {
      body = await request.json()
    } catch {
      return buildErrorResponse('El cuerpo de la petición no es JSON válido.', 'BAD_REQUEST', 400)
    }

    if (
      !body.messages ||
      !Array.isArray(body.messages) ||
      body.messages.length === 0
    ) {
      return buildErrorResponse(
        'El campo "messages" debe ser un array no vacío con objetos { role, content }.',
        'BAD_REQUEST',
        400,
      )
    }

    for (const msg of body.messages) {
      if (
        !msg.role ||
        !msg.content ||
        !['user', 'assistant'].includes(msg.role) ||
        typeof msg.content !== 'string'
      ) {
        return buildErrorResponse(
          'Cada mensaje debe tener "role" (user/assistant) y "content" (string).',
          'BAD_REQUEST',
          400,
        )
      }
    }

    // 3. Construir payload para Groq
    const groqMessages: GroqMessage[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...body.messages,
    ]

    const payload = {
      model: MODEL,
      messages: groqMessages,
    }

    // 4. Enviar petición a Groq
    let groqResponse: Response
    try {
      groqResponse = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })
    } catch {
      return buildErrorResponse(
        'No se pudo conectar con Groq. Comprueba tu conexión de red.',
        'NETWORK_ERROR',
        502,
      )
    }

    // 5. Manejar errores HTTP de Groq
    if (groqResponse.status === 401) {
      return buildErrorResponse(
        'Error de autenticación con Groq. La API Key no es válida.',
        'AUTH_ERROR',
        502,
      )
    }

    if (groqResponse.status === 429) {
      return buildErrorResponse(
        'Límite de peticiones alcanzado. Espera unos segundos e inténtalo de nuevo.',
        'RATE_LIMIT',
        502,
      )
    }

    if (groqResponse.status >= 500) {
      return buildErrorResponse(
        'Error del servidor de Groq. Inténtalo de nuevo más tarde.',
        'SERVER_ERROR',
        502,
      )
    }

    if (!groqResponse.ok) {
      return buildErrorResponse(
        `Groq respondió con el código ${groqResponse.status}.`,
        'SERVER_ERROR',
        502,
      )
    }

    // 6. Parsear respuesta
    let groqData: Record<string, unknown>
    try {
      groqData = await groqResponse.json()
    } catch {
      return buildErrorResponse(
        'No se pudo interpretar la respuesta de Groq.',
        'PARSE_ERROR',
        502,
      )
    }

    const choices = groqData.choices as Array<{ message?: { content?: string } }> | undefined
    const usageRaw = groqData.usage as
      | { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number }
      | undefined
    const modelName = typeof groqData.model === 'string' ? groqData.model : MODEL

    const content = choices?.[0]?.message?.content
    if (typeof content !== 'string') {
      return buildErrorResponse(
        'La respuesta de Groq no contiene texto válido.',
        'PARSE_ERROR',
        502,
      )
    }

    // 7. Responder al frontend
    return NextResponse.json({
      content,
      model: modelName,
      usage: {
        promptTokens: usageRaw?.prompt_tokens ?? 0,
        completionTokens: usageRaw?.completion_tokens ?? 0,
        totalTokens: usageRaw?.total_tokens ?? 0,
      },
    })
  } catch (error) {
    console.error('Error inesperado en /api/chat:', error)
    return buildErrorResponse('Error interno del servidor.', 'SERVER_ERROR', 500)
  }
}