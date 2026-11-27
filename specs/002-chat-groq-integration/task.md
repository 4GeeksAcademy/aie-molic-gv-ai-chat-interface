# 002 — Chat + Groq Integration: Tareas

> **Fase:** 2 de 3
> **Formato:** Tareas ordenadas, identificadas y verificables mediante checklists.

---

## T-01: Verificar modelo disponible en Groq y actualizar tipos

**Descripción:** Confirmar que `qwen/qwen3.8-27b` responde correctamente y actualizar las referencias al modelo.

### T-01.1: Probar el modelo mediante la API directamente

```bash
curl -X POST "https://api.groq.com/openai/v1/chat/completions" \
  -H "Authorization: Bearer $GROQ_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"qwen/qwen3.8-27b","messages":[{"role":"user","content":"Responde solo OK"}],"max_tokens":10}'
```

**Checklist:**
- [x] La respuesta contiene `choices[0].message.content`
- [x] La respuesta contiene `usage` con `prompt_tokens`, `completion_tokens`, `total_tokens`
- [x] El campo `model` coincide con `qwen/qwen3.8-27b`

### T-01.2: Actualizar `MODEL_INFO` en types.ts

**Archivo:** `src/lib/tokenflow/types.ts`

**Cambio:**
```typescript
export const MODEL_INFO = {
  provider: 'Groq',
  model: 'qwen/qwen3.8-27b',  // ← actualizado
} as const
```

**Checklist:**
- [x] `MODEL_INFO.model` refleja `qwen/qwen3.8-27b`
- [x] El cambio no rompe ningún componente que use `MODEL_INFO`

### T-01.3: Añadir campo `model` a `ChatMessage`

**Archivo:** `src/lib/tokenflow/types.ts`

**Cambio:** Añadir `model?: string` a la interfaz `ChatMessage`.

**Checklist:**
- [x] `ChatMessage` incluye `model?: string`
- [x] El tipo sigue siendo compatible con los datos demo (campo opcional)

---

## T-02: Crear ruta de servidor `/api/chat`

**Descripción:** Implementar el route handler de Next.js en `src/app/api/chat/route.ts`.

**Checklist:**
- [x] Archivo creado en `src/app/api/chat/route.ts`
- [x] Exporta función `POST` asíncrona
- [x] Lee `process.env.GROQ_API_KEY` y devuelve error 500 si no está configurada
- [x] Valida que el body contiene `messages` como array no vacío con `role` y `content`
- [x] Construye payload con modelo `qwen/qwen3.8-27b` y system prompt en español
- [x] Envía petición a `https://api.groq.com/openai/v1/chat/completions` con fetch
- [x] Maneja errores HTTP (401→`AUTH_ERROR`, 429→`RATE_LIMIT`, 5xx→`SERVER_ERROR`)
- [x] Maneja errores de red (catch → `NETWORK_ERROR`)
- [x] Maneja respuestas malformadas (`PARSE_ERROR`)
- [x] Devuelve `{ content, model, usage: { promptTokens, completionTokens, totalTokens } }` en éxito
- [x] Devuelve `{ error, code }` en error
- [x] No expone la API Key en la respuesta
- [x] Solo acepta método POST

---

## T-03: Crear helper API en el frontend

**Descripción:** Implementar `src/lib/tokenflow/api.ts` con la función `sendChatMessage`.

**Checklist:**
- [x] Archivo creado en `src/lib/tokenflow/api.ts`
- [x] Exporta interfaz `ApiSuccess` con `content`, `model` y `usage`
- [x] Exporta interfaz `ApiError` con `error` y `code`
- [x] Exporta clase `ChatError` (o tipo unión) para errores manejados
- [x] Exporta función `sendChatMessage(messages)` que:
  - [x] Envía POST a `/api/chat` con `Content-Type: application/json`
  - [x] Envía el body como `{ messages: [{ role, content }] }`
  - [x] Parsea la respuesta JSON
  - [x] Lanza error si `!response.ok`
  - [x] Devuelve `ApiSuccess` en caso de éxito
- [x] No importa dependencias externas (solo fetch nativo)

---

## T-04: Refactorizar el orquestador (`tokenflow-app.tsx`)

**Descripción:** Modificar `TokenFlowApp` para usar datos reales y eliminar la simulación.

**Archivo:** `src/components/tokenflow/tokenflow-app.tsx`

**Checklist:**
- [x] Estado inicial `messages: []` (conversación vacía)
- [x] Estado inicial `demoState: null` (sin demo)
- [x] Eliminar import de `createDemoReply` y `DEMO_CONVERSATION`
- [x] Eliminar import de `DemoState` (del tipo)
- [x] Eliminar `replyCount`, `timer`, `cancelPending`, `SIMULATED_LATENCY_MS`
- [x] Implementar `fetchReply` que:
  - [x] Mide tiempo con `performance.now()`
  - [x] Llama a `sendChatMessage(history)`
  - [x] Añade `responseTimeMs` calculado
  - [x] Añade mensaje del asistente con `usage` real del servidor
  - [x] Establece `status: 'idle'` al recibir respuesta
  - [x] Captura error y establece `status: 'error'`
- [x] `handleSend` añade mensaje del usuario y llama a `fetchReply`
- [x] `handleClear` limpia mensajes y establece `status: 'idle'`
- [x] Eliminar `handleDemoState`
- [x] Eliminar prop `demoState` y `onDemoStateChange` de `<ChatPanel>`
- [x] Indicador de conexión refleja estado real
- [x] No hay referencias a datos demo en el flujo principal

---

## T-05: Refactorizar `ChatPanel` y eliminar `DemoStateSwitcher`

**Descripción:** Adaptar `ChatPanel` para que ya no use el control de estados demo.

### T-05.1: Modificar `chat-panel.tsx`

**Archivo:** `src/components/tokenflow/chat/chat-panel.tsx`

**Checklist:**
- [x] Eliminar import de `DemoStateSwitcher`
- [x] Eliminar import de tipo `DemoState`
- [x] Eliminar props `demoState` y `onDemoStateChange`
- [x] Eliminar la toolbar que contenía `DemoStateSwitcher`
- [x] Conservar solo el botón «Borrar conversación» en la toolbar
- [x] El componente sigue funcionando correctamente sin las props eliminadas

### T-05.2: Eliminar `demo-state-switcher.tsx`

**Archivo:** `src/components/tokenflow/chat/demo-state-switcher.tsx`

**Checklist:**
- [x] Archivo eliminado del disco
- [x] No hay imports rotos en otros archivos
- [x] `npm run build` no muestra errores de módulo no encontrado

---

## T-06: Crear archivo `.env.example`

**Descripción:** Documentar las variables de entorno necesarias.

**Archivo:** `.env.example` (raíz del proyecto)

**Contenido:**
```
# Groq API — https://console.groq.com/
GROQ_API_KEY=tu_clave_aqui
```

**Checklist:**
- [x] Archivo creado en la raíz
- [x] No contiene valores reales de credenciales
- [ ] Aparece en el listado de Git (`git status`)
- [ ] Incluido en el commit final

---

## T-07: Validación final

**Descripción:** Verificar que todo funciona correctamente.

### T-07.1: Pruebas de la ruta de servidor

```bash
# Prueba básica
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Responde solo OK"}],"max_tokens":10}'

# Prueba con body inválido
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"invalid": true}'

# Prueba con método GET (debe fallar)
curl http://localhost:3000/api/chat
```

**Checklist:**
- [x] `POST /api/chat` con mensaje válido devuelve `200` con `content`, `model`, `usage`
- [x] `POST /api/chat` con body inválido devuelve `400`
- [x] `GET /api/chat` devuelve `405` (Method Not Allowed)

### T-07.2: Pruebas de compilación y lint

```bash
npm run lint
npm run build
```

**Checklist:**
- [x] `npm run lint` sin errores
- [x] `npm run build` exitoso

### T-07.3: Pruebas visuales manuales — integración real

Abrir http://localhost:3000 y verificar:

- [x] La aplicación inicia con conversación vacía (pantalla de bienvenida)
- [x] No aparece el control «Datos de demostración» ni los botones Vacía/Activa/Generando/Error
- [x] Al escribir un mensaje y pulsar Enter, aparece el indicador «Pensando...»
- [x] Tras la respuesta, el mensaje del asistente se muestra con formato Markdown
- [x] Cada respuesta del asistente muestra tokens reales (entrada/salida/total)
- [x] El panel de estadísticas muestra métricas reales
- [x] El header muestra «Groq conectado» tras respuesta exitosa
- [x] Las sugerencias de bienvenida funcionan al hacer clic
- [x] El botón «Borrar conversación» limpia el historial y vuelve a la bienvenida
- [x] El diálogo de confirmación de borrado funciona correctamente

### T-07.4: Pruebas de gestión de errores

- [ ] Desconectar internet, enviar mensaje → ver «No se pudo conectar con Groq»
- [ ] Pulsar «Reintentar» tras error → reenvía el historial sin duplicar mensajes
- [ ] La entrada de texto se deshabilita durante la carga y se rehabilita tras respuesta/error
- [ ] El historial se conserva durante el error

### T-07.5: Pruebas de contexto de conversación

- [x] Enviar un primer mensaje («Dime tu nombre»)
- [x] Enviar un segundo mensaje («¿Recuerdas qué te pregunté antes?»)
- [x] El asistente debe referirse al contexto del primer mensaje

---

## Resumen de archivos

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
1. `src/lib/tokenflow/types.ts`
2. `src/components/tokenflow/tokenflow-app.tsx`
3. `src/components/tokenflow/chat/chat-panel.tsx`

### Archivos eliminados (1)
1. `src/components/tokenflow/chat/demo-state-switcher.tsx`

---

## Correcciones posteriores a T-07

### C-01: Indicador de conexión de 4 estados

**Problema:** El indicador solo tenía 2 estados (`connected` | `error`) y mostraba «Sin conexión» en rojo al abrir la aplicación sin haber realizado ninguna petición.

**Solución:** Se amplió a 4 estados con un tipo `ConnectionStatus`:

| Estado | Color | Texto | Condición |
|---|---|---|---|
| `unverified` | Gris neutro | «Sin verificar» | Estado inicial sin peticiones |
| `connecting` | Amarillo | «Conectando...» | Petición en curso |
| `connected` | Verde | «Groq conectado» | Última petición satisfactoria |
| `error` | Rojo | «Error de conexión» | Fallo de red (`NETWORK_ERROR`) |

**Archivos modificados:**
- `src/lib/tokenflow/types.ts` — Nuevo tipo `ConnectionStatus`
- `src/components/tokenflow/tokenflow-app.tsx` — Lógica de conexión 4 estados, captura `lastErrorCode` para distinguir `NETWORK_ERROR`
- `src/components/tokenflow/header/app-header.tsx` — Mapeo de estados a estilos visuales con `CONNECTION_CONFIG`
- `src/app/globals.css` — Añadida variable `--color-warning` / `--warning`

### C-02: Corrección del gráfico de distribución de tokens

**Problema:** El gráfico de anillo (`TokenDistribution`) dibujaba el segmento violeta (salida) primero sin desplazamiento, y luego el segmento cian (entrada) con un desplazamiento igual al negativo del segmento de salida, provocando que los segmentos no fueran contiguos y el violeta quedara oculto o mal posicionado.

**Solución:** Se invirtió el orden de dibujo:
1. Dibujar primero el segmento cian de entrada (`stroke-prompt`) comenzando en offset 0.
2. Dibujar después el segmento violeta de salida (`stroke-completion`) comenzando en `-promptLength`.

Esto asegura que ambos segmentos sean contiguos y visibles, empezando desde las 12 en punto y avanzando en sentido horario.

**Archivo modificado:**
- `src/components/tokenflow/stats/token-distribution.tsx`