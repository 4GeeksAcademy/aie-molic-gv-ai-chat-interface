# 003 — Analytics & Persistence: Tareas

> **Fase:** 3 de 3
> **Formato:** Tareas ordenadas, identificadas y verificables mediante checklists.

---

## Decisiones aprobadas

Las siguientes decisiones fueron aprobadas por el usuario y deben reflejarse en la implementación:

| Decisión | Valor / Regla |
|---|---|
| D-01: Clave localStorage | `tokenflow_session` |
| D-02: Validación al restaurar | Validar `id`, `role` válido, `content`; si hay `usage`, números finitos no negativos; no inventar métricas |
| D-03: sessionVersion | `useRef(0)`, incrementar en clear, capturar en fetchReply, descartar si cambió |
| D-04: Protección localStorage | `try/catch` en todas las operaciones; continuar sin persistencia si no disponible; warning discreto si falla |
| D-05: Orden README | READMEs después de validación final (T-05, último) |
| D-06: Capturas | No incluir; el usuario las añadirá manualmente |

---

## T-01: Validación de métricas

**Descripción:** Revisar que todas las métricas se calculan correctamente a partir de los datos reales de Groq, sin duplicidades ni valores artificiales.

### T-01.1: Revisión de `stats.ts`

**Archivo:** `src/lib/tokenflow/stats.ts`

**Checklist:**
- [ ] `computeSessionStats` solo suma `usage.promptTokens` y `usage.completionTokens` de mensajes con `role === 'assistant'` y `usage` definido
- [ ] No existen otras fuentes de acumulación de métricas en el código
- [ ] `totalTokens` es siempre `promptTokens + completionTokens` (no se almacena independientemente)
- [ ] `completedRequests` cuenta respuestas con `usage` (no mensajes sin respuesta)
- [ ] `lastResponseTimeMs` y `lastTokensPerSecond` se derivan de la última respuesta
- [ ] `lastTokensPerSecond` se calcula como `completionTokens / (responseTimeMs / 1000)` redondeado a entero
- [ ] No hay valores simulados, estimaciones ni duplicaciones

### T-01.2: Validación en el orquestador

**Archivo:** `src/components/tokenflow/tokenflow-app.tsx`

**Checklist:**
- [ ] `stats` se calcula únicamente mediante `useMemo(() => computeSessionStats(messages), [messages])`
- [ ] No hay estados paralelos de métricas
- [ ] `responseTimeMs` se mide con `performance.now()` en `fetchReply`
- [ ] `usage` se obtiene exclusivamente de la respuesta de Groq
- [ ] Los `usage` individuales se almacenan en cada `ChatMessage` del asistente

### T-01.3: Verificación de componentes de estadísticas

**Archivos:** `src/components/tokenflow/stats/*`

**Checklist:**
- [ ] `MetricCard` muestra valores de `SessionStats` sin transformaciones que dupliquen o inventen datos
- [ ] `TotalTokensCard` muestra `totalTokens` directamente
- [ ] `TokenDistribution` calcula porcentajes como `(prompt / total) * 100` y `100 - promptPct`
- [ ] `LastInteractionCard` muestra datos de `lastUsage`, `lastResponseTimeMs` y `lastTokensPerSecond`
- [ ] `ModelInfoCard` muestra `MODEL_INFO.model` y el modelo real de la última respuesta
- [ ] `StatsPanel` recibe `stats: SessionStats` y distribuye a los subcomponentes

---

## T-02: Persistencia con localStorage

**Descripción:** Implementar guardado y recuperación del historial de mensajes usando localStorage.

### T-02.1: Añadir constantes y referencias

**Archivo:** `src/components/tokenflow/tokenflow-app.tsx`

**Cambios:**
- Añadir `const STORAGE_KEY = 'tokenflow_session'` fuera del componente.
- Añadir `const isRestored = useRef(false)` para controlar la inicialización.
- Añadir `const sessionVersion = useRef(0)` para seguridad ante borrado durante petición.

**Checklist:**
- [ ] `STORAGE_KEY` definida como constante
- [ ] `isRestored` es un `useRef<boolean>(false)`
- [ ] `sessionVersion` es un `useRef<number>(0)`

### T-02.2: Función de validación y useEffect de recuperación

**Archivo:** `src/components/tokenflow/tokenflow-app.tsx`

Se extrae la lógica de validación a una función independiente `isValidMessage`:

```typescript
function isValidMessage(m: unknown): m is ChatMessage {
  if (typeof m !== 'object' || m === null) return false
  const msg = m as Record<string, unknown>
  if (typeof msg.id !== 'string') return false
  if (msg.role !== 'user' && msg.role !== 'assistant') return false
  if (typeof msg.content !== 'string') return false
  if ('usage' in msg) {
    if (typeof msg.usage !== 'object' || msg.usage === null) return false
    const u = msg.usage as Record<string, unknown>
    if (!Number.isFinite(u.promptTokens) || (u.promptTokens as number) < 0) return false
    if (!Number.isFinite(u.completionTokens) || (u.completionTokens as number) < 0) return false
    if (!Number.isFinite(u.totalTokens) || (u.totalTokens as number) < 0) return false
  }
  return true
}
```

El `useEffect` de recuperación se ejecuta después de la hidratación. Usa `startTransition` para evitar que ESLint marque `setState` síncrono en un efecto:

```typescript
useEffect(() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.every(isValidMessage)) {
        startTransition(() => {
          setMessages(parsed)
        })
      }
    }
  } catch {
    // localStorage not available or corrupt JSON — continue with empty session
  } finally {
    isRestored.current = true
  }
}, [])
```

**Checklist:**
- [ ] `useState<ChatMessage[]>([])` — estado inicial vacío, servidor y cliente coinciden
- [ ] Dependencia vacía (`[]`) — se ejecuta una vez después del montaje e hidratación
- [ ] Envuelto en `try/catch` para errores de parseo y acceso a localStorage
- [ ] Usa `isValidMessage` para validación completa (id, role, content, usage)
- [ ] Usa `startTransition` para ajustarse a las reglas de ESLint de React 19
- [ ] No lanza errores al usuario si los datos están corruptos
- [ ] Marca `isRestored.current = true` al finalizar (éxito o error)

### T-02.3: useEffect de guardado

**Archivo:** `src/components/tokenflow/tokenflow-app.tsx`

```typescript
useEffect(() => {
  if (!isRestored.current) return
  if (messages.length === 0) {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // localStorage not available — ignore
    }
  } else {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    } catch {
      // localStorage full or unavailable — silently ignore
    }
  }
}, [messages])
```

**Checklist:**
- [ ] Dependencia `[messages]` — se ejecuta en cada cambio del historial
- [ ] Inhibido hasta que `isRestored.current === true` (evita sobrescribir antes de restaurar)
- [ ] Si `messages.length === 0`, elimina la clave de localStorage
- [ ] Envuelto en `try/catch`
- [ ] No guarda estados temporales ni de conexión

### T-02.4: Conexión tras restauración

**Checklist:**
- [ ] Al restaurar mensajes, `connection` es `'unverified'` (no `'connected'`)
- [ ] Solo cambia a `'connected'` tras una nueva petición satisfactoria
- [ ] No se realizan peticiones adicionales a Groq solo para verificar conexión

---

## T-03: Borrado completo de sesión

**Descripción:** Adaptar `handleClear` para que elimine los datos persistentes y evite la restauración accidental de conversaciones eliminadas.

### T-03.1: Modificar `handleClear`

**Archivo:** `src/components/tokenflow/tokenflow-app.tsx`

**Checklist:**
- [ ] Incrementa `sessionVersion.current++`
- [ ] Llama a `localStorage.removeItem(STORAGE_KEY)`
- [ ] Ejecuta `setMessages([])`
- [ ] Ejecuta `setStatus('idle')`
- [ ] Ejecuta `setLastErrorCode(null)`

### T-03.2: Seguridad en `fetchReply`

**Archivo:** `src/components/tokenflow/tokenflow-app.tsx`

**Checklist:**
- [ ] Al inicio de `fetchReply`, captura `const versionAtStart = sessionVersion.current`
- [ ] Antes de `setMessages` con la respuesta, comprueba `if (sessionVersion.current !== versionAtStart) return`
- [ ] Una respuesta de Groq recibida después de un borrado no modifica el estado

---

## T-04: Validación final

**Descripción:** Ejecutar todas las pruebas definidas tras la implementación.

### T-04.1: Compilación y lint

```bash
npm run lint
npm run build
```

**Checklist:**
- [ ] `npm run lint` sin errores
- [ ] `npm run build` exitoso

### T-04.2: Pruebas de persistencia

- [ ] Abrir la aplicación, enviar 2-3 mensajes, recargar la página → la conversación aparece completa
- [ ] Después de recargar, el indicador de conexión muestra «Sin verificar»
- [ ] Enviar un mensaje tras la recarga → Groq responde considerando el contexto previo
- [ ] Las métricas acumuladas (tokens) se recuperan y coinciden con los valores previos a la recarga

### T-04.3: Pruebas de borrado

- [ ] Borrar la conversación → los mensajes desaparecen, aparece la pantalla de bienvenida
- [ ] Recargar la página después de borrar → la aplicación sigue en blanco (pantalla de bienvenida)
- [ ] Borrar mientras una petición está en curso → la respuesta se descarta (comprobar que el mensaje no aparece)

### T-04.4: Pruebas de tolerancia a errores

- [ ] Guardar manualmente en `localStorage` un JSON inválido (`localStorage.setItem('tokenflow_session', '{malformed')`) y recargar → la aplicación carga sin errores con pantalla de bienvenida
- [ ] Guardar manualmente un array vacío y recargar → pantalla de bienvenida
- [ ] Enviar mensaje sin conexión a internet → mensaje de error, historial conservado
- [ ] Pulsar Reintentar tras error → la petición se reenvía sin duplicar mensajes

### T-04.5: Pruebas de acumulación de tokens

- [ ] Enviar 3 mensajes con respuestas conocidas
- [ ] Sumar manualmente `promptTokens`, `completionTokens` y `totalTokens` de cada respuesta
- [ ] Verificar que los totales en el panel de estadísticas coinciden
- [ ] Verificar que los porcentajes del gráfico son correctos
- [ ] Recargar y repetir la verificación

### T-04.6: Pruebas de diseño y seguridad

- [ ] Interfaz responsive: probar en pantalla pequeña (≤768px) y grande
- [ ] Tema claro y oscuro: alternar y verificar legibilidad
- [ ] No hay `NEXT_PUBLIC_GROQ` en ningún archivo de `src/`
- [ ] `GROQ_API_KEY` solo aparece en `src/app/api/chat/route.ts` y en `.env.local`
- [ ] `.env.local` está en `.gitignore` y no rastreado por Git

### T-04.7: Checklist de 4Geeks

Marcar en `context.md` las siguientes comprobaciones:

- [ ] La aplicación llama correctamente a Groq usando `fetch`.
- [ ] Cada petición incluye `Authorization: Bearer`.
- [ ] Cada petición incluye `Content-Type: application/json`.
- [ ] Se envía el historial completo de conversación a la API.
- [ ] Se utiliza `async/await`.
- [ ] Existe un estado de carga visible.
- [ ] Los errores HTTP y de red se capturan y se muestran comprensiblemente.
- [ ] `useState` gestiona mensajes, carga y métricas.
- [ ] `useEffect` recupera y sincroniza el historial con `localStorage`.
- [ ] Se extrae correctamente el objeto `usage`.
- [ ] Se acumulan los tokens de prompt.
- [ ] Se acumulan los tokens de completado.
- [ ] Se muestran los tokens totales.
- [ ] Se muestra al menos una métrica adicional.
- [ ] La conversación sobrevive a una recarga.
- [ ] Existe un mecanismo para borrar el historial.
- [ ] La interfaz funciona y resulta legible.

### T-04.8: Pruebas visuales manuales — checklist

En la sección 10 de `context.md`:

- [ ] Envío del primer mensaje.
- [ ] Envío de varios mensajes consecutivos.
- [ ] Groq recibe el contexto previo en peticiones posteriores.
- [ ] Cabeceras HTTP requeridas.
- [ ] Indicador de carga durante el procesamiento.
- [ ] Formato y roles de los mensajes.
- [ ] Procesamiento correcto de `usage`.
- [ ] Acumulación correcta de contadores, sin duplicados.
- [ ] Recarga y restauración de la conversación.
- [ ] Continuación de la conversación restaurada.
- [ ] Borrado del historial.
- [ ] Simulación de un error HTTP (detener servidor, enviar mensaje).
- [ ] Simulación de un fallo de red (desconectar internet).

---

## T-05: Documentación definitiva

**Descripción:** Crear README.md y README.es.md al final, después de validar todo el funcionamiento.

### T-05.1: Crear README.md

**Archivo:** `README.md` (raíz)

**Checklist:**
- [ ] Descripción del proyecto
- [ ] Funcionalidades principales
- [ ] Stack tecnológico
- [ ] Arquitectura y flujo de comunicación con Groq (diagrama o texto)
- [ ] Instrucciones de instalación y ejecución
- [ ] Configuración de `GROQ_API_KEY` mediante `.env.local`
- [ ] Modelo utilizado y justificación del cambio (`qwen/qwen3.8-27b`)
- [ ] Explicación de las métricas de consumo
- [ ] Persistencia mediante localStorage
- [ ] Enlace a README.es.md
- [ ] Metodología SDD
- [ ] Instrucciones de validación

### T-05.2: Crear README.es.md

**Archivo:** `README.es.md` (raíz)

**Checklist:**
- [ ] Mismo contenido que README.md pero en español
- [ ] Misma estructura y secciones
- [ ] Enlace a README.md

---

## Resumen de archivos

| Categoría | Modificar | Crear | Total |
|---|---|---|---|
| Orquestador | 1 | 0 | 1 |
| Documentación | 0 | 2 | 2 |
| **Total** | **1** | **2** | **3** |

### Archivos a modificar (1)
1. `src/components/tokenflow/tokenflow-app.tsx`

### Archivos a crear (2)
1. `README.md`
2. `README.es.md`