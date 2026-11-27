# 002 — Chat + Groq Integration: Especificaciones

> **Fase:** 2 de 3 — Integración real con la API de Groq, eliminación de datos simulados.
> **Fecha:** 2026-11-27
> **Estado:** Propuesta — pendiente de aprobación.

---

## 1. Propósito

Sustituir las respuestas simuladas de la fase 1 por respuestas reales del modelo `qwen/qwen3.8-27b` a través de la API de Groq, manteniendo el diseño visual aprobado. Esta fase establece la comunicación frontend ↔ servidor Next.js ↔ Groq, gestiona los estados reales de carga y error, y prepara la estructura de métricas para la fase 3.

---

## 2. Requisitos funcionales

### RF-01 — Ruta de servidor para la API de chat

La aplicación debe exponer una ruta de servidor en `POST /api/chat` que:

- Acepte peticiones `POST` con `Content-Type: application/json`.
- Reciba en el cuerpo el historial completo de mensajes (`ChatMessage[]`) con `role` y `content`.
- Construya un array de mensajes en el formato esperado por Groq (`{ role, content }`).
- Configure las cabeceras `Authorization: Bearer <GROQ_API_KEY>` y `Content-Type: application/json`.
- Envíe la petición a `https://api.groq.com/openai/v1/chat/completions` con `fetch` nativo y `async/await`.
- Utilice el modelo `qwen/qwen3.8-27b` (ver sección 6 — discrepencia resuelta).
- Devuelva al frontend únicamente los datos necesarios:
  - `content`: texto de la respuesta.
  - `model`: nombre real del modelo utilizado.
  - `usage.prompt_tokens`, `usage.completion_tokens`, `usage.total_tokens`.
- Propague errores HTTP, de autenticación, límites de peticiones, errores de red y respuestas inesperadas con códigos y mensajes coherentes.
- No exponga la API Key en la respuesta.

### RF-02 — Gestión de la conversación en el frontend

El frontend debe:

- Iniciar con una conversación vacía (sin mensajes de demostración).
- Al enviar un mensaje: incorporarlo al historial de React, preparar el array de mensajes para Groq y enviarlo a `/api/chat` mediante `fetch`.
- Recibir la respuesta del servidor, extraer `content` y `usage`, y añadir el mensaje del asistente al historial.
- Enviar el historial completo en cada petición (no solo el último mensaje).
- Bloquear el envío de mensajes vacíos.
- Bloquear peticiones simultáneas (no enviar mientras `status === 'loading'`).
- Conservar el historial ante errores.

### RF-03 — Estados de la interfaz

La interfaz debe reflejar estados reales:

| Estado | Visualización | Condición |
|---|---|---|
| `idle` | Pantalla de bienvenida o historial | Sin actividad, conversación visible |
| `loading` | ThinkingIndicator + «Pensando...» | Petición en curso a Groq |
| `error` | ChatError + mensaje descriptivo + botón Reintentar | Fallo en la petición |

- Al iniciar, la conversación está **vacía** (sin datos demo).
- El indicador de conexión en el header tiene 4 estados:

| Estado | Color | Texto | Condición |
|---|---|---|---|
| `unverified` | Gris neutro | «Sin verificar» | Estado inicial, sin peticiones aún |
| `connecting` | Amarillo | «Conectando...» | Petición en curso |
| `connected` | Verde | «Groq conectado» | Última petición fue satisfactoria |
| `error` | Rojo | «Error de conexión» | Fallo de red (`NETWORK_ERROR`) |

  Los errores de API no relacionados con la red (límite de peticiones, autenticación, error del servidor) se muestran en el panel de chat pero no cambian el indicador de conexión a «Error de conexión»; el indicador permanece en el estado anterior.
- Al reintentar, reenviar el mismo historial sin duplicar mensajes.

### RF-04 — Eliminación de la simulación

- Sustituir las respuestas de demostración por respuestas reales de Groq.
- Eliminar el componente `DemoStateSwitcher` y su lógica asociada.
- Eliminar la etiqueta «Datos de demostración» de la interfaz.
- Eliminar la dependencia de `demo-data.ts` en el flujo principal del orquestador.
- No mostrar estadísticas inventadas si no hay datos reales.

### RF-05 — Preparación de métricas

Almacenar en el estado de React, asociados a cada mensaje del asistente:

- `usage.promptTokens`, `usage.completionTokens`, `usage.totalTokens` (mapeados desde `prompt_tokens`, `completion_tokens`, `total_tokens`).
- `responseTimeMs`: tiempo de ida y vuelta medido desde el frontend.
- `model`: nombre del modelo real.

Estos datos deben persistir en el estado mientras dure la sesión, para su posterior uso en la fase 3.

### RF-06 — Sugerencias iniciales

- Las sugerencias de la pantalla de bienvenida deben seguir funcionando.
- Al hacer clic en una sugerencia, se envía el texto predefinido como mensaje del usuario a Groq, igual que si se hubiera escrito manualmente.

### RF-07 — Borrado de conversación

- El botón «Borrar conversación» debe limpiar el estado de React.
- No debe afectar a localStorage (no implementado aún).

---

## 3. Flujo de datos

```
┌──────────┐     POST /api/chat      ┌──────────────────┐     POST /v1/chat/completions     ┌────────┐
│ Frontend │  { messages: [...] }    │  Route Handler   │  { model, messages, ... }         │  Groq  │
│ (React)  │ ──────────────────────►  │  src/app/api/    │ ────────────────────────────────►  │  API   │
│          │                         │  chat/route.ts   │                                   │        │
│          │  ◄────────────────────── │                  │ ◄──────────────────────────────── │        │
│          │  { content, model,      │                  │  { choices[0].message,            │        │
│          │    usage }              │                  │    usage, model, ... }            │        │
└──────────┘                         └──────────────────┘                                   └────────┘
```

### Flujo detallado

1. El usuario escribe un mensaje o selecciona una sugerencia.
2. El frontend añade el mensaje del usuario al historial y establece `status: 'loading'`.
3. El frontend envía `POST /api/chat` con el historial completo (`{ messages: [{ role, content }] }`).
4. El route handler de Next.js construye el payload, añade `Authorization: Bearer` y llama a Groq.
5. Groq responde con el mensaje del asistente y los metadatos de uso.
6. El route handler extrae `content`, `model`, `usage` y responde al frontend.
7. El frontend añade el mensaje del asistente al historial con los metadatos.
8. Las métricas del panel lateral se actualizan mediante `computeSessionStats`.
9. Si ocurre un error en cualquier paso, se establece `status: 'error'` y se conserva el historial.

---

## 4. Especificaciones técnicas

### 4.1 Stack de la fase

| Tecnología | Versión | Uso |
|---|---|---|
| Next.js | 16.4.6 | App Router, Route Handler |
| React / TypeScript | 19.3.0 / ^5 | UI y tipado |
| Fetch API (nativa) | — | Comunicación frontend↔servidor y servidor↔Groq |
| Groq API | — | Inferencia del modelo |

No se añaden nuevas dependencias. Todo el código nuevo usa `fetch` nativo y `async/await`.

### 4.2 Archivos a crear

| Archivo | Propósito |
|---|---|
| `src/app/api/chat/route.ts` | Route handler de Next.js para intermediar con Groq |
| `src/lib/tokenflow/api.ts` | Funciones auxiliares para construir payload y parsear respuesta |

### 4.3 Archivos a modificar

| Archivo | Acción |
|---|---|
| `src/components/tokenflow/tokenflow-app.tsx` | Eliminar lógica demo, conectar con API real, estado vacío inicial |
| `src/components/tokenflow/chat/chat-panel.tsx` | Eliminar `DemoStateSwitcher`, adaptar props |
| `src/components/tokenflow/chat/demo-state-switcher.tsx` | **Eliminar** (ya no se necesita) |
| `src/components/tokenflow/header/app-header.tsx` | El indicador de conexión refleja estado real |

### 4.4 Archivos que se conservan sin cambios

| Archivo | Motivo |
|---|---|
| `src/lib/tokenflow/demo-data.ts` | Se conserva como referencia, ya no se importa desde el flujo principal |
| `src/components/ui/*` | No requieren cambios |
| `src/lib/utils.ts` | No requiere cambios |
| `src/lib/tokenflow/types.ts` | Se mantiene; añadir campo `model` a `ChatMessage` |
| `src/lib/tokenflow/stats.ts` | Se mantiene; no requiere cambios |
| `src/app/globals.css` | No requiere cambios |
| `src/app/layout.tsx` | No requiere cambios |
| `src/app/page.tsx` | No requiere cambios |

### 4.5 Ruta de servidor (`src/app/api/chat/route.ts`)

**Endpoint:** `POST /api/chat`

**Request body:**
```typescript
{
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
}
```

**Response (éxito — 200):**
```typescript
{
  content: string
  model: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}
```

**Response (error — 4xx / 5xx):**
```typescript
{
  error: string
  code: 'AUTH_ERROR' | 'RATE_LIMIT' | 'SERVER_ERROR' | 'NETWORK_ERROR' | 'PARSE_ERROR'
}
```

**Payload enviado a Groq:**
```json
{
  "model": "qwen/qwen3.8-27b",
  "messages": [
    { "role": "system", "content": "Eres un asistente útil. Responde en español." },
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
```

### 4.6 Gestión de errores (route handler)

| Condición | Código HTTP | Código interno | Mensaje |
|---|---|---|---|
| API Key no configurada | 500 | `AUTH_ERROR` | La API Key de Groq no está configurada |
| Groq devuelve 401 | 502 | `AUTH_ERROR` | Error de autenticación con Groq |
| Groq devuelve 429 | 502 | `RATE_LIMIT` | Límite de peticiones alcanzado |
| Groq devuelve 5xx | 502 | `SERVER_ERROR` | Error del servidor de Groq |
| Error de red (fetch) | 502 | `NETWORK_ERROR` | No se pudo conectar con Groq |
| Respuesta inesperada | 502 | `PARSE_ERROR` | Respuesta inesperada de Groq |
| Petición malformada | 400 | — | Mensajes inválidos o vacíos |

### 4.7 Gestión de errores (frontend)

- `status: 'error'` activa `ChatError` con mensaje descriptivo.
- El botón «Reintentar» reenvía la misma petición (mismo historial).
- El historial se conserva intacto durante el error.
- La entrada de texto se habilita durante el error (el usuario puede escribir mientras).

---

## 5. Seguridad

- La API Key se obtiene mediante `process.env.GROQ_API_KEY` en el servidor.
- No se expone la API Key en ninguna respuesta del route handler.
- No se envía la API Key al frontend.
- El frontend solo conoce la ruta `/api/chat`.
- `.env.local` permanece ignorado por Git.
- Se debe crear un archivo `.env.example` con `GROQ_API_KEY=tu_clave_aqui` como documentación (sin valor real).

---

## 6. Modelo — Discrepancia resuelta

**Problema:** El README del proyecto especifica `qwen/qwen3.6-27b`, pero este identificador **no existe** en la API de Groq.

**Verificación:** Se consultó `GET https://api.groq.com/openai/v1/models` con autenticación válida. El único modelo Qwen disponible es `qwen/qwen3.8-27b`.

**Decisión:** Se utiliza `qwen/qwen3.8-27b`. Se actualizará `MODEL_INFO` en `types.ts` y cualquier referencia al modelo.

---

## 7. Criterios de aceptación

### CA-01 — La ruta de servidor responde correctamente

- [ ] `POST /api/chat` con mensajes válidos devuelve `200` con `content`, `model` y `usage`.
- [ ] La respuesta incluye tokens reales de la API.
- [ ] La API Key no aparece en la respuesta.

### CA-02 — El frontend envía y recibe mensajes reales

- [ ] Al enviar un mensaje, se añade al historial y se muestra el indicador de carga.
- [ ] La respuesta de Groq se añade al historial con `usage` real.
- [ ] Las sugerencias de bienvenida funcionan igual que el envío manual.

### CA-03 — Los estados de interfaz son correctos

- [ ] La aplicación inicia con conversación vacía (sin demo).
- [ ] El indicador «Pensando...» aparece durante la petición.
- [ ] Los errores HTTP, de autenticación, rate-limit y red muestran el componente `ChatError`.
- [ ] El botón «Reintentar» reenvía la petición sin duplicar mensajes.
- [ ] La entrada se deshabilita durante la carga.

### CA-04 — Los datos de demostración se han eliminado del flujo principal

- [ ] `demo-state-switcher.tsx` ya no existe en `src/components/tokenflow/chat/`.
- [ ] `demo-data.ts` ya no se importa desde `tokenflow-app.tsx` ni desde `chat-panel.tsx`.
- [ ] No aparece la etiqueta «Datos de demostración» en la interfaz.

### CA-05 — Las métricas están preparadas para la fase 3

- [ ] Cada mensaje del asistente tiene `usage` con `promptTokens`, `completionTokens`, `totalTokens`.
- [ ] Cada mensaje del asistente tiene `responseTimeMs`.
- [ ] `computeSessionStats` se actualiza con datos reales.
- [ ] El panel de estadísticas muestra métricas reales (o valores cero).

### CA-06 — El proyecto compila y lint sin errores

- [ ] `npm run lint` sin errores.
- [ ] `npm run build` exitoso.

---

## 8. Restricciones

- Mantener el diseño visual aprobado en la fase 1.
- Reutilizar los componentes y tipos existentes sin reescribirlos.
- No añadir nuevas dependencias npm.
- No implementar streaming.
- No implementar autenticación de usuarios.
- No implementar bases de datos.
- No implementar persistencia con localStorage (fase 3).
- No exponer la API Key al navegador.
- No leer, mostrar, copiar ni modificar `.env.local`.
- No modificar los archivos originales de `references/v0/`.
- No modificar `globals.css`, `layout.tsx`, `page.tsx` ni los componentes UI base.
- El modelo final a usar es `qwen/qwen3.8-27b` (discrepencia resuelta).