# 002 — Chat + Groq Integration: Plan de integración

> **Fase:** 2 de 3
> **Propósito:** Estrategia detallada para conectar el frontend con Groq, eliminar la simulación y preparar las métricas.

---

## 1. Resumen de la estrategia

La integración se realiza en dos capas:

1. **Ruta de servidor** (`src/app/api/chat/route.ts`): intermediario entre el frontend y Groq. Recibe el historial, lo envía a Groq con la API Key, y devuelve solo los datos necesarios al frontend.
2. **Refactor del frontend**: eliminar la lógica de demostración, conectar con la ruta de servidor, gestionar estados reales y mantener el diseño visual intacto.

**Principios:**
- No añadir nuevas dependencias npm.
- Todo el código nuevo usa `fetch` nativo y `async/await`.
- Los componentes visuales aprobados en la fase 1 no se rediseñan.
- Los archivos de demo se conservan pero se eliminan del flujo principal.

---

## 2. Dependencias

No se añaden nuevas dependencias. Todo el código usa:

- `fetch` nativo (disponible en Node.js 18+ y en el navegador).
- `process.env` para variables de entorno (servidor).
- `useState`, `useRef`, `useMemo`, `useEffect`, `useCallback` (ya existentes en React).

---

## 3. Archivos a crear

### 3.1 `src/app/api/chat/route.ts`

**Propósito:** Route handler de Next.js para el endpoint `POST /api/chat`.

**Responsabilidades:**
1. Validar método HTTP (solo POST).
2. Validar cuerpo de la petición (array de mensajes no vacío).
3. Leer `GROQ_API_KEY` de `process.env`.
4. Construir payload para Groq con modelo, mensajes y system prompt.
5. Enviar petición a `https://api.groq.com/openai/v1/chat/completions`.
6. Procesar respuesta: extraer `content`, `model`, `usage`.
7. Devolver respuesta estructurada al frontend.
8. Gestionar errores y propagar códigos coherentes.

**Estructura del archivo:**
```typescript
export async function POST(request: Request): Promise<Response> {
  // 1. Validar método (App Router ya garantiza POST)
  // 2. Extraer y validar body
  // 3. Construir payload para Groq
  // 4. Enviar petición con fetch
  // 5. Manejar errores HTTP de Groq
  // 6. Extraer datos de la respuesta
  // 7. Responder al frontend
}
```

**Mapeo de campos:**
| Groq API | Frontend |
|---|---|
| `choices[0].message.content` | `content` |
| `model` | `model` |
| `usage.prompt_tokens` | `usage.promptTokens` |
| `usage.completion_tokens` | `usage.completionTokens` |
| `usage.total_tokens` | `usage.totalTokens` |

### 3.2 `src/lib/tokenflow/api.ts`

**Propósito:** Funciones auxiliares para la comunicación con la ruta de servidor.

**Exportaciones:**
- `sendChatMessage(messages: ChatMessage[]): Promise<ApiResponse>`: envía el historial a `/api/chat` y devuelve la respuesta parseada.
- Tipos auxiliares `ApiResponse`, `ApiError` (si es necesario).

**Estructura sugerida:**
```typescript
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

export type ApiResponse = ApiSuccess | ApiError

export async function sendChatMessage(messages: ChatMessage[]): Promise<ApiSuccess> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: messages.map(({ role, content }) => ({ role, content })),
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    const apiError = data as ApiError
    throw new ChatError(apiError.error, apiError.code)
  }

  return data as ApiSuccess
}
```

---

## 4. Archivos a modificar

### 4.1 `src/lib/tokenflow/types.ts`

**Cambio:** Añadir campo `model` a `ChatMessage`.

```typescript
export interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  createdAt: string
  usage?: TokenUsage
  responseTimeMs?: number
  model?: string  // ← NUEVO: nombre real del modelo
}
```

**Cambio:** Actualizar `MODEL_INFO` con el modelo real verificado.

```typescript
export const MODEL_INFO = {
  provider: 'Groq',
  model: 'qwen/qwen3.8-27b',  // ← ACTUALIZADO tras verificación en Groq API
} as const
```

### 4.2 `src/components/tokenflow/tokenflow-app.tsx`

**Cambios:**
1. Import `sendChatMessage` en lugar de `createDemoReply`, `DEMO_CONVERSATION`.
2. Estado inicial: `messages: []` (conversación vacía).
3. Estado inicial: `demoState: null` (sin demo).
4. Eliminar `replyCount`, `timer`, `cancelPending`, `SIMULATED_LATENCY_MS`.
5. Reemplazar `simulateReply` por `fetchReply`:
   - Mide tiempo con `performance.now()`.
   - Llama a `sendChatMessage(history)`.
   - Añade respuesta con `usage` y `responseTimeMs`.
   - Captura errores y establece `status: 'error'`.
6. Eliminar `handleDemoState`.
7. Indicador de conexión real: `connection` de tipo `ConnectionStatus` con 4 estados:
   - `'unverified'` (gris, «Sin verificar») — estado inicial, sin peticiones realizadas.
   - `'connecting'` (amarillo, «Conectando...») — petición en curso.
   - `'connected'` (verde, «Groq conectado») — última petición satisfactoria.
   - `'error'` (rojo, «Error de conexión») — fallo de red (`NETWORK_ERROR`).
   Otros errores de API (rate limit, autenticación, servidor) se muestran como error en el panel de chat, pero el indicador de conexión solo refleja la capacidad de comunicación con Groq.
8. Eliminar import de `demo-data.ts`.

### 4.3 `src/components/tokenflow/chat/chat-panel.tsx`

**Cambios:**
1. Eliminar import de `DemoStateSwitcher`.
2. Eliminar prop `demoState` y `onDemoStateChange`.
3. Eliminar la toolbar que contenía `DemoStateSwitcher`.
4. Conservar el botón «Borrar conversación».
5. Simplificar: toolbar solo con el botón de borrar.

### 4.4 `src/components/tokenflow/chat/demo-state-switcher.tsx`

**Acción:** Eliminar el archivo. Ya no es necesario.

### 4.5 `src/lib/tokenflow/demo-data.ts`

**Acción:** El archivo se conserva en el repositorio pero se elimina de los imports del flujo principal. Se mantiene como referencia y para posibles pruebas futuras.

---

## 5. Archivos a eliminar

| Archivo | Motivo |
|---|---|
| `src/components/tokenflow/chat/demo-state-switcher.tsx` | Funcionalidad de demo eliminada |

---

## 6. Archivos a conservar sin cambios

| Archivo | Motivo |
|---|---|
| `src/components/ui/*` | Diseño aprobado, no requiere cambios |
| `src/app/globals.css` | No requiere cambios |
| `src/app/layout.tsx` | No requiere cambios |
| `src/app/page.tsx` | No requiere cambios |
| `src/lib/utils.ts` | No requiere cambios |
| `src/lib/tokenflow/stats.ts` | Funciona con datos reales sin cambios |
| `src/components/tokenflow/chat/*` (excepto `demo-state-switcher.tsx` y `chat-panel.tsx`) | No requieren cambios |
| `src/components/tokenflow/header/*` | No requieren cambios (el indicador de conexión se controla desde fuera) |
| `src/components/tokenflow/stats/*` | No requieren cambios |
| `src/components/theme-provider.tsx` | No requiere cambios |

---

## 7. Configuraciones a modificar

### 7.1 `.env.example` (CREAR)

Crear archivo `.env.example` en la raíz del proyecto:

```
GROQ_API_KEY=tu_clave_aqui
```

Nunca incluir valores reales. Este archivo sirve como documentación para otros desarrolladores.

### 7.2 `tsconfig.json` y `eslint.config.mjs`

No requieren cambios. Las exclusiones de `references/` ya están configuradas.

---

## 8. Tratamiento de errores detallado

### 8.1 Route handler (`route.ts`)

| Escenario | Detección | Respuesta |
|---|---|---|
| API Key no definida | `!process.env.GROQ_API_KEY` | `500 { error: "...", code: "AUTH_ERROR" }` |
| Groq 401 Unauthorized | `response.status === 401` | `502 { error: "...", code: "AUTH_ERROR" }` |
| Groq 429 Rate Limit | `response.status === 429` | `502 { error: "...", code: "RATE_LIMIT" }` |
| Groq 5xx | `response.status >= 500` | `502 { error: "...", code: "SERVER_ERROR" }` |
| Error de red | `catch (e)` | `502 { error: "...", code: "NETWORK_ERROR" }` |
| Respuesta malformada | Validación de campos | `502 { error: "...", code: "PARSE_ERROR" }` |
| Body inválido | Validación de request | `400 { error: "...", code: "BAD_REQUEST" }` |

### 8.2 Frontend

| Escenario | Visualización | Acción |
|---|---|---|
| Error en `sendChatMessage` | `ChatError` con mensaje del servidor | Botón «Reintentar» reenvía la petición |
| Error de red (fetch lanza) | `ChatError` con mensaje genérico | Botón «Reintentar» reenvía la petición |
| Timeout | No implementado explícitamente | El fetch nativo no tiene timeout configurable |
| Petición duplicada | No ocurre | `status === 'loading'` bloquea el envío |

---

## 9. Consideraciones de diseño

### 9.1 Mantener la integridad visual

- El diseño, colores, tipografía, espaciado y layout aprobados en la fase 1 no se modifican.
- Solo se cambian la fuente de datos (de simulada a real) y los controles de demo.
- El panel de estadísticas sigue funcionando, ahora con datos reales o valores cero.

### 9.2 Transparencia para el usuario

- El indicador de conexión en el header muestra «Groq conectado» tras una petición exitosa o «Sin conexión» tras un error.
- El modelo real (`qwen/qwen3.8-27b`) se muestra en el header y en la tarjeta de información del modelo.

### 9.3 Conservación de datos demo

El archivo `demo-data.ts` se conserva intacto en `src/lib/tokenflow/demo-data.ts` por si es necesario para pruebas o demostraciones offline. Simplemente se deja de importar desde el flujo principal.

---

## 10. Validación

### 10.1 Pruebas de la ruta de servidor

```bash
# Prueba básica (requiere GROQ_API_KEY en .env.local)
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hola, responde solo sí"}]}'

# Prueba sin API Key (desactivar temporalmente)
GROQ_API_KEY="" npx tsx -e "
  fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({messages: [{role: 'user', content: 'Hola'}]})
  }).then(r => r.json()).then(console.log)
"

# Prueba con payload inválido
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"invalid": true}'
```

### 10.2 Pruebas de integración

```bash
npm run dev       # Verificar que arranca sin errores
npm run lint      # Sin errores
npm run build     # Build exitoso
```

### 10.3 Pruebas visuales manuales

Ver sección T-05 (Validación final) en `task.md`.

---

## 11. Resumen de cambios

| Categoría | Crear | Modificar | Eliminar | Total |
|---|---|---|---|---|
| Ruta de servidor | 1 | 0 | 0 | 1 |
| Tipos | 0 | 1 | 0 | 1 |
| API helper | 1 | 0 | 0 | 1 |
| Orquestador | 0 | 1 | 0 | 1 |
| Chat components | 0 | 1 | 1 | 2 |
| Config | 1 | 0 | 0 | 1 |
| **Total** | **3** | **3** | **1** | **7** |

### Archivos creados (3)
1. `src/app/api/chat/route.ts`
2. `src/lib/tokenflow/api.ts`
3. `.env.example`

### Archivos modificados (3)
1. `src/lib/tokenflow/types.ts` — campo `model` en `ChatMessage`, `MODEL_INFO` actualizado, nuevo tipo `ConnectionStatus`
2. `src/components/tokenflow/tokenflow-app.tsx` — lógica real, sin demo, conexión 4 estados, captura `lastErrorCode`
3. `src/components/tokenflow/chat/chat-panel.tsx` — sin `DemoStateSwitcher`

### Archivos modificados (adicionales, correcciones)
4. `src/components/tokenflow/header/app-header.tsx` — mapeo de `ConnectionStatus` a estilos visuales
5. `src/components/tokenflow/stats/token-distribution.tsx` — corrección orden de dibujo de segmentos en gráfico de anillo
6. `src/app/globals.css` — añadida variable `--warning`

### Archivos eliminados (1)
1. `src/components/tokenflow/chat/demo-state-switcher.tsx`