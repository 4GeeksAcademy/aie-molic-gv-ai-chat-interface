# 003 — Analytics & Persistence: Plan de integración

> **Fase:** 3 de 3
> **Propósito:** Estrategia detallada para implementar persistencia con localStorage, validar métricas y completar la documentación definitiva.

---

## 1. Resumen de la estrategia

La fase 3 se apoya en lo ya construido sin modificarlo. Las tres áreas de trabajo son:

1. **Persistencia**: añadir `useEffect` de guardado y recuperación en `tokenflow-app.tsx`.
2. **Borrado completo**: extender `handleClear` para que también limpie `localStorage` e incremente una marca de versión de sesión.
3. **Documentación**: crear README.md y README.es.md al final.

No se crean nuevos componentes visuales, no se modifican tipos existentes (excepto añadir lógica en el orquestador), no se añaden dependencias.

---

## 2. Dependencias

No se añaden nuevas dependencias npm. Todo el código usa:

- `localStorage` (API nativa del navegador).
- `useState`, `useEffect`, `useRef`, `useMemo` (ya existentes en React).
- `JSON.parse` / `JSON.stringify` (nativos).

---

## 3. Archivos a modificar

### 3.1 `src/components/tokenflow/tokenflow-app.tsx`

**Propósito:** Añadir persistencia con localStorage al orquestador principal.

#### Cambios necesarios:

1. **Constante de clave**: definir `STORAGE_KEY = 'tokenflow_session'`.

2. **Referencia `isRestored`**: añadir `const isRestored = useRef(false)` para evitar que el guardado sobrescriba antes de la recuperación.

3. **Referencia `sessionVersion`**: añadir `const sessionVersion = useRef(0)`. Cada vez que se borre la conversación, se incrementa. Al completar `fetchReply`, se compara la versión: si ha cambiado, se descarta la respuesta.

4. **useEffect de recuperación** (dependencia `[]`):
   - Leer `localStorage.getItem(STORAGE_KEY)`.
   - Si hay datos: intentar `JSON.parse`. Si es un array válido de `ChatMessage[]`, llamar a `setMessages(parsed)` mediante `startTransition`.
   - Si hay error de parseo: ignorar, mostrar pantalla de bienvenida.
   - Al terminar (éxito o error), marcar `isRestored.current = true`.
   - No restablecer el estado de conexión (queda como `'unverified'`).
   - El estado inicial de `messages` es `[]` para evitar errores de hidratación.

5. **useEffect de guardado** (dependencia `[messages]`):
   - Si `!isRestored.current`, salir (aún no se ha completado la recuperación).
   - Si `messages.length === 0`, eliminar la clave de `localStorage`.
   - En caso contrario, serializar `messages` a JSON y guardar con `localStorage.setItem(STORAGE_KEY, json)`.`

6. **Modificar `handleClear`**:
   - Incrementar `sessionVersion.current`.
   - Llamar `localStorage.removeItem(STORAGE_KEY)`.
   - `setMessages([])` y resetear estados.

7. **Modificar `fetchReply`**:
   - Al inicio, capturar la versión actual: `const versionAtStart = sessionVersion.current`.
   - Al completar, antes de añadir el mensaje, comprobar: `if (sessionVersion.current !== versionAtStart) return`. Esto descarta respuestas de peticiones lanzadas antes de un borrado.

8. **No guardar en `handleClear`**: el guardado `useEffect` se ejecutará automáticamente con `messages: []`, pero como hemos eliminado la clave, la próxima lectura devolverá `null`. Para evitar que el guardado inmediato tras borrar persista un array vacío (que sobrescribiría la ausencia de datos), es mejor llamar a `localStorage.removeItem` en lugar de confiar en el efecto.

### 3.2 `src/app/page.tsx` (sin cambios)

El punto de entrada no necesita modificaciones.

### 3.3 `src/components/tokenflow/chat/clear-chat-dialog.tsx` (sin cambios)

El diálogo ya funciona correctamente. Solo se modifica la función `onConfirm` que recibe desde `tokenflow-app.tsx`.

### 3.4 Archivos de documentación

#### 3.4.1 `README.md` (nuevo, raíz)

Documentación en inglés del proyecto completo.

#### 3.4.2 `README.es.md` (nuevo, raíz)

Documentación en español del proyecto completo.

---

## 4. Flujo de datos — persistencia

### Guardado

```
messages cambia (nuevo mensaje, borrado)
  → useEffect se dispara (si isRestored.current === true)
  → JSON.stringify(messages)
  → localStorage.setItem('tokenflow_session', json)
```

### Recuperación

```
Componente monta (messages: []) — servidor y cliente coinciden
  → Hidratación completa
  → useEffect [] se dispara
  → localStorage.getItem('tokenflow_session')
  → null? → no hacer nada (bienvenida), isRestored = true
  → json válido? → startTransition(() => setMessages(parsed)), isRestored = true
  → json inválido? → ignorar, mostrar bienvenida, isRestored = true
  → useEffect de guardado: comprueba isRestored antes de escribir
```

### Borrado

```
Usuario confirma borrado
  → sessionVersion.current++
  → localStorage.removeItem('tokenflow_session')
  → setMessages([])
  → setStatus('idle')
  → setLastErrorCode(null)
```

### Seguridad ante concurrencia

```
fetchReply lanzado → versionAtStart = sessionVersion.current
fetchReply completado → if (sessionVersion.current !== versionAtStart) return;
  → Si el usuario borró durante la petición, la respuesta se descarta
```

---

## 5. Validación de métricas

No se requieren cambios en `stats.ts`. Las métricas se derivan exclusivamente de:

```typescript
const stats = useMemo(() => computeSessionStats(messages), [messages])
```

El `useMemo` recalcula automáticamente al cambiar `messages`. La validación manual debe verificar:

- Abrir la aplicación, enviar varios mensajes.
- Anotar `usage` de cada respuesta (visible en cada burbuja).
- Comprobar que los totales en el panel de estadísticas coinciden con la suma manual.
- Comprobar que los porcentajes del gráfico son correctos.
- Recargar la página y verificar que los totales se recuperan.

---

## 6. Pruebas previstas

### 6.1 Pruebas automatizadas (si aplica)

- `npm run lint` — sin errores.
- `npm run build` — compilación exitosa.

### 6.2 Pruebas manuales

| # | Prueba | Procedimiento | Resultado esperado |
|---|---|---|---|
| 1 | Conversación básica | Enviar 3 mensajes consecutivos | Todas las respuestas se muestran, contexto preservado |
| 2 | Acumulación de tokens | Anotar usage individual y total acumulado | Total en panel = suma de usage individual |
| 3 | Porcentajes del gráfico | Verificar prompt% y completion% | Coinciden con (prompt/total)*100 y (completion/total)*100 |
| 4 | Recarga con datos | Escribir mensajes, recargar página | Conversación restaurada, indicador en «Sin verificar» |
| 5 | Continuar tras recarga | Enviar mensaje tras restaurar | Contexto previo preservado |
| 6 | Borrar y recargar | Borrar conversación, recargar | Pantalla de bienvenida, sin datos |
| 7 | Borrar durante petición | Enviar mensaje, borrar inmediatamente antes de recibir respuesta | Mensaje borrado, respuesta descartada |
| 8 | JSON corrupto | Guardar `{"invalido": true}` en localStorage, recargar | Pantalla de bienvenida, sin errores |
| 9 | Error de red | Desconectar internet, enviar mensaje | Mensaje de error, historial conservado |
| 10 | Reintento | Pulsar Reintentar tras error | Mismo historial reenviado, sin duplicados |
| 11 | Diseño responsive | Cambiar tamaño de ventana | Elementos se adaptan correctamente |
| 12 | Tema oscuro | Alternar tema | Colores correctos en ambos temas |
| 13 | Seguridad | Verificar que GROQ_API_KEY no aparece en frontend ni en repositorio | Solo en .env.local y route.ts (servidor) |

---

## 7. Cronograma estimado

| Tarea | Esfuerzo estimado |
|---|---|
| T-01: Validación de métricas | 0.5 hora (revisión, no código) |
| T-02: Persistencia con localStorage | 2 horas |
| T-03: Borrado completo de sesión | 1 hora |
| T-04: Validación y pruebas finales | 2 horas |
| T-05: README.md + README.es.md | 2 horas (último, tras validación) |
| **Total** | **~7.5 horas** |

---

---

## 8. Validación al restaurar — criterios

Al restaurar desde `localStorage`, se debe validar:

1. `parsed` debe ser un array.
2. Cada elemento debe ser un objeto con `id` (string), `role` (string, `'user'` | `'assistant'`), `content` (string).
3. Si un mensaje tiene `usage`, validar que `promptTokens`, `completionTokens` y `totalTokens` sean números finitos no negativos (`Number.isFinite`, `>= 0`).
4. Si algún mensaje no cumple la validación, descartar todo el lote y mostrar pantalla de bienvenida.
5. No inventar métricas faltantes: si `usage` no está definido, no se intenta inferir.

---

## 9. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| El guardado en localStorage sobrescribe antes de la recuperación | Usar bandera `isRestored` para inhibir el guardado hasta que la recuperación termine |
| Respuesta de Groq recibida después de borrar la conversación | Usar `sessionVersion` para descartar respuestas obsoletas |
| localStorage lleno o no disponible | Envolver acceso en try/catch, ignorar errores |
| Datos JSON corruptos por manipulación externa | Validar con try/catch en parse y verificar estructura mínima |

---

## 9. Resumen de cambios

| Categoría | Crear | Modificar | Total |
|---|---|---|---|
| Orquestador | 0 | 1 | 1 |
| Documentación | 2 | 0 | 2 |
| **Total** | **2** | **1** | **3** |

### Archivos a crear (2)
1. `README.md` — documentación en inglés
2. `README.es.md` — documentación en español

### Archivos a modificar (1)
1. `src/components/tokenflow/tokenflow-app.tsx` — persistencia, borrado completo, seguridad ante concurrencia