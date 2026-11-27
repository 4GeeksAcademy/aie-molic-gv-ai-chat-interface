# 003 — Analytics & Persistence: Especificaciones

> **Fase:** 3 de 3 — Persistencia de sesión, validación de métricas y documentación definitiva.
> **Fecha:** 2026-11-27
> **Estado:** Aprobada — decisiones incorporadas.

---

## 1. Propósito

Completar la funcionalidad de TokenFlow AI mediante tres objetivos:

1. **Validación de métricas**: garantizar que todos los indicadores de consumo se calculan correctamente a partir de los datos reales de Groq, sin duplicidades ni valores artificiales.
2. **Persistencia con localStorage**: conservar la conversación y las métricas acumuladas al recargar la página, usando React Hooks y respetando el flujo natural de inicialización.
3. **Borrado completo de sesión**: adaptar el mecanismo existente para que también elimine los datos persistentes y reinicie todas las métricas.

Esta fase no altera el diseño visual, el modelo de IA ni la arquitectura de comunicación con Groq.

---

## 2. Estado actual — requisitos ya implementados

Antes de definir el alcance de la fase 3, se identifican los requisitos funcionales y no funcionales ya cubiertos por las fases 001 y 002:

| Requisito | Estado | Dónde |
|---|---|---|
| Interfaz de chat con burbujas diferenciadas por rol | ✅ Implementado | ChatPanel, MessageBubble |
| Campo de texto y envío de mensajes | ✅ Implementado | ChatInput |
| Indicador de carga «Pensando...» | ✅ Implementado | ThinkingIndicator |
| Ruta de servidor POST /api/chat | ✅ Implementado | route.ts |
| Comunicación frontend → servidor → Groq mediante fetch | ✅ Implementado | api.ts, route.ts |
| Envío del historial completo en cada petición | ✅ Implementado | tokenflow-app.tsx — handleSend |
| Bloqueo de peticiones simultáneas (isFetching guard) | ✅ Implementado | tokenflow-app.tsx |
| Gestión de errores HTTP, red y parseo | ✅ Implementado | route.ts (6 códigos), api.ts, ChatError |
| Reintento sin duplicar mensajes | ✅ Implementado | handleRetry |
| Indicador de conexión de 4 estados | ✅ Implementado | types.ts, app-header.tsx |
| extracción de usage (prompt, completion, total) | ✅ Implementado | route.ts, api.ts |
| Cálculo de métricas acumuladas (computeSessionStats) | ✅ Implementado | stats.ts |
| Tokens por segundo | ✅ Implementado | stats.ts (completionTokens / (responseTimeMs/1000)) |
| Tiempo de respuesta (responseTimeMs) | ✅ Implementado | tokenflow-app.tsx (performance.now) |
| Panel de estadísticas (tokens, modelo, tiempos, distribución) | ✅ Implementado | StatsPanel + componentes |
| Gráfico de distribución de tokens (anillo) | ✅ Implementado, corregido | token-distribution.tsx |
| Nombre real del modelo | ✅ Implementado | route.ts devuelve model de Groq |
| Pantalla de bienvenida con sugerencias | ✅ Implementado | WelcomeScreen |
| Borrado de conversación (estado React) | ✅ Implementado | handleClear + ClearChatDialog |
| Tema claro/oscuro | ✅ Implementado | globals.css, ThemeToggle, ThemeProvider |
| Diseño responsive | ✅ Implementado | Tailwind breakpoints |
| Protección de credenciales (GROQ_API_KEY en servidor) | ✅ Implementado | route.ts, .gitignore |
| .env.example | ✅ Implementado | raíz del proyecto |

---

## 3. Requisitos funcionales de la fase 3

### RF-01 — Validación de métricas

Revisar y garantizar el funcionamiento correcto de todas las métricas:

1. **Tokens acumulados de entrada**: suma de `usage.promptTokens` de todas las respuestas del asistente en la sesión.
2. **Tokens acumulados de salida**: suma de `usage.completionTokens` de todas las respuestas del asistente.
3. **Tokens totales acumulados**: suma de promptTokens + completionTokens.
4. **Número de peticiones completadas**: conteo de mensajes del asistente con `usage` definido.
5. **Última interacción**: mostrar `lastUsage`, `lastResponseTimeMs` y `lastTokensPerSecond` de la respuesta más reciente.
6. **Gráfico de distribución**: prompt% vs completion% calculados sobre el total de la sesión.
7. **Nombre del modelo**: el devuelto por Groq en la última respuesta (`model`).
8. **Tiempo de respuesta**: `responseTimeMs` medido con `performance.now()` en el frontend.
9. **Tokens por segundo**: `completionTokens / (responseTimeMs / 1000)`, redondeado a entero.

Reglas:
- Todas las métricas se derivan exclusivamente del array `messages` en el estado de React, usando `computeSessionStats()`.
- No existen fuentes duplicadas de métricas. No se almacenan acumulados independientes.
- No se usan estimaciones ni valores simulados.
- La acumulación debe ser verificable: la suma de `promptTokens` de cada respuesta debe coincidir con `promptTokens` del `SessionStats`.

### RF-02 — Persistencia con localStorage

La aplicación debe conservar la conversación al recargar la página, usando exclusivamente React Hooks y `localStorage`.

#### RF-02.1 — Guardado

- Escuchar cambios en `messages` mediante `useEffect`.
- Serializar el array completo de `ChatMessage[]` a JSON.
- Almacenar en `localStorage` bajo una clave fija (ej: `tokenflow_session`).
- Guardar únicamente los mensajes. No guardar:
  - Estados temporales (`status`, `isFetching`, `lastErrorCode`).
  - Estados de conexión (`connection`).
  - Estados de UI (`panelOpen`).

#### RF-02.2 — Recuperación

- Al montar el componente, usar un `useEffect` con dependencia vacía (`[]`).
- Leer la clave de `localStorage`.
- Si existe y el JSON es válido, parsearlo y establecerlo como estado inicial de `messages`.
- Si el JSON está corrupto o hay un error de `localStorage`, ignorarlo y mostrar la pantalla de bienvenida.
- No sobrescribir el almacenamiento antes de completar la recuperación.

#### RF-02.3 — Inicialización segura

Flujo de inicialización:

1. Componente se monta con `messages: []` — el servidor y el primer render del cliente coinciden.
2. Después de la hidratación, `useEffect` de recuperación lee `localStorage`.
3. Si hay datos válidos → `setMessages(datos)` usando `startTransition` para evitar cascadas de render.
4. Si no hay datos o están corruptos → no hacer nada (pantalla de bienvenida).
5. El `useEffect` de guardado ignora la escritura hasta que la recuperación haya terminado (usar `useRef` como bandera `isRestored`).

#### RF-02.4 — Conexión tras restauración

Después de recargar y restaurar una conversación previa, el indicador de conexión debe comenzar como `'unverified'` (gris, «Sin verificar»), incluso si antes de la recarga estaba `'connected'`. La conexión solo cambiará a `'connected'` tras una nueva petición satisfactoria a Groq.

#### RF-02.5 — Continuar conversación restaurada

Una vez restaurados los mensajes, el usuario puede:
- Seguir enviando mensajes nuevos (se añaden al historial restaurado).
- El historial completo (mensajes previos + nuevos) se envía a Groq, preservando el contexto.
- Las métricas acumuladas se recalculan automáticamente desde `computeSessionStats(messages)`.

### RF-03 — Borrado completo de conversación

Adaptar `handleClear` existente para que, al confirmar el borrado:

1. Elimine los mensajes del estado de React (`setMessages([])`).
2. Elimine la clave `tokenflow_session` de `localStorage`.
3. Reinicie `status` a `'idle'`.
4. Reinicie `lastErrorCode` a `null`.
5. Restablezca la pantalla de bienvenida.

Reglas de seguridad:
- Si hay una petición en curso (`isFetching.current === true`), el botón debe estar deshabilitado (ya está implementado en `ClearChatDialog`).
- El borrado debe ser atómico: no debe ser posible que una respuesta pendiente de Groq se añada al historial después del borrado. Para ello, al borrar se debe descartar cualquier petición en curso. Estrategia recomendada: incrementar un contador de versión de sesión y compararlo en el callback de fetchReply.

### RF-04 — Documentación definitiva

Crear los siguientes documentos en la raíz del proyecto:

#### RF-04.1 — README.md (inglés)

Contenido mínimo:
- Descripción del proyecto.
- Funcionalidades principales.
- Stack tecnológico.
- Arquitectura y flujo de comunicación con Groq.
- Instrucciones de instalación y ejecución.
- Configuración de `GROQ_API_KEY` mediante `.env.local`.
- Modelo utilizado y justificación del cambio (`qwen/qwen3.8-27b` en lugar de `qwen/qwen3.6-27b`).
- Explicación de las métricas de consumo.
- Persistencia mediante localStorage.
- Capturas de pantalla de la aplicación.
- Metodología SDD.
- Instrucciones de validación.

#### RF-04.2 — README.es.md (español)

Mismo contenido que README.md pero en español.

---

## 4. Restricciones

- No modificar el diseño visual aprobado en la fase 001.
- No cambiar el modelo de IA (`qwen/qwen3.8-27b`) ni la arquitectura de comunicación (frontend → /api/chat → Groq).
- Reutilizar los componentes, tipos y funciones existentes (ChatMessage, TokenUsage, SessionStats, computeSessionStats, etc.).
- No añadir dependencias npm nuevas.
- No incorporar funcionalidades fuera del alcance (autenticación, BD, streaming, múltiples conversaciones, despliegue).
- No acceder al contenido de `.env.local` en ningún documento ni código.
- No modificar las referencias originales de v0 en `/references/v0/`.
- No marcar como completadas pruebas que no se hayan ejecutado realmente.

---

## 6. Decisiones aprobadas

Las siguientes decisiones fueron aprobadas por el usuario tras la revisión del SDD:

### D-01: Clave de localStorage

- **Clave:** `tokenflow_session`
- Se usará esta clave única para almacenar y recuperar la sesión.

### D-02: Validación en restauración

Al recuperar datos de `localStorage`, se debe validar:
- Cada mensaje debe tener `id`, `role` y `content` definidos.
- `role` debe ser un valor válido (`'user'` o `'assistant'`).
- Si existe `usage`, sus valores (`promptTokens`, `completionTokens`, `totalTokens`) deben ser números finitos no negativos.
- No se deben inventar métricas faltantes.

### D-03: Mecanismo de `sessionVersion`

- Usar `useRef<number>` inicializado en `0`.
- Incrementar al borrar la sesión.
- `fetchReply` captura `sessionVersion.current` al inicio y lo compara al completar.
- Si la versión cambió, se descarta la respuesta.
- Esto evita que respuestas obsoletas modifiquen estados de carga, conexión o error de la nueva sesión.

### D-04: Protección de localStorage

- Todas las operaciones de lectura/escritura deben envolverse en `try/catch`.
- Si `localStorage` no está disponible, la aplicación continúa sin persistencia.
- Si falla el guardado, se puede mostrar una advertencia discreta (no un modal ni bloqueo).

### D-05: Orden de README

- Los archivos `README.md` y `README.es.md` se generan al final, después de la validación final.
- La validación final (T-04) debe completarse antes de la documentación (T-05).

### D-06: Capturas de pantalla

- No se incluyen capturas de pantalla falsas ni imágenes del prototipo v0.
- Las capturas serán añadidas manualmente por el usuario después de la validación.

La fase 3 se considerará completa cuando:

1. Las métricas acumuladas coinciden con la suma de las respuestas individuales verificable mediante inspección del estado.
2. La conversación sobrevive a una recarga completa de la página.
3. Después de recargar, el indicador de conexión muestra «Sin verificar».
4. Al enviar un mensaje tras la restauración, el historial completo (incluidos los mensajes previos) se envía a Groq y el contexto se mantiene.
5. Al borrar la conversación y recargar, la aplicación vuelve a la pantalla de bienvenida.
6. Una petición en curso no puede restaurar accidentalmente una conversación eliminada.
7. JSON corrupto en localStorage no bloquea la aplicación.
8. `npm run lint` y `npm run build` son exitosos.
9. README.md y README.es.md están creados y contienen toda la información requerida.
10. La checklist de 4Geeks en `context.md` está completamente verificada.