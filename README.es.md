# TokenFlow AI — Interfaz de Chat

> **Habla con la Máquina** — Un prototipo funcional de interfaz de chat con IA impulsado por [Groq](https://groq.com), construido con Next.js, React y TypeScript.

TokenFlow AI es una aplicación de chat de una sola página que se conecta a un modelo de lenguaje real a través de la API de Groq. Muestra el historial de la conversación, realiza un seguimiento del consumo de tokens en tiempo real y persiste la sesión localmente para que nunca pierdas el contexto — incluso después de recargar la página.

---

## Características

- 🤖 **Conversaciones reales con IA** conectadas a la API de inferencia de Groq (modelo: `qwen/qwen3.8-27b`)
- 📜 **Historial completo de conversación** — cada mensaje se envía para preservar el contexto
- 📊 **Métricas de tokens en vivo** — seguimiento de tokens de entrada, salida y totales por sesión
- 🍩 **Gráfico de distribución de tokens** — desglose visual de tokens de entrada vs. salida
- ⏱️ **Tiempo de respuesta y velocidad** — tiempo de respuesta (ms) y tokens por segundo
- 🔄 **Persistencia de sesión** — tu chat sobrevive a recargas de página mediante `localStorage`
- 🧹 **Borrar conversación** — reinicia todos los mensajes y estadísticas con un clic
- 🌙 **Tema oscuro / claro** — alterna entre temas
- 📱 **Diseño responsive** — funciona en escritorio y móvil
- 🔄 **Indicador de conexión de 4 estados** — muestra el estado de conexión de un vistazo
- 🛡️ **Seguro por diseño** — las claves de API nunca se exponen al navegador

---

## Stack Tecnológico

| Tecnología | Propósito |
|---|---|
| [Next.js](https://nextjs.org) 16.4.6 | Framework React con App Router |
| [React](https://react.dev) 19.3.0 | Librería de UI |
| [TypeScript](https://www.typescriptlang.org) 5.x | Tipado seguro |
| [Tailwind CSS](https://tailwindcss.com) 4.3.3 | Estilos |
| [Groq API](https://console.groq.com) | Inferencia de IA |
| [Lucide React](https://lucide.dev) | Iconos |
| [next-themes](https://github.com/pacocoursey/next-themes) | Cambio de tema |
| [class-variance-authority](https://cva.style) | Variantes de componentes |

---

## Arquitectura

```
┌──────────┐     fetch()     ┌──────────────────┐     fetch()     ┌──────────┐
│ Navegador│ ──────────────> │  /api/chat (Next) │ ──────────────> │  Groq    │
│  (React) │ <────────────── │  Route Handler   │ <────────────── │  API     │
└──────────┘     JSON        └──────────────────┘     JSON        └──────────┘
                                                           │
                                                    Authorization: Bearer
                                                          
    localStorage ◄── useEffect ──► React State (mensajes, estadísticas)
```

### Flujo de comunicación

1. El usuario escribe un mensaje → React lo añade al estado y envía el historial completo a `POST /api/chat`
2. El manejador de ruta del servidor lee `GROQ_API_KEY` de `process.env`, construye la cabecera `Authorization` y reenvía la conversación a Groq usando `fetch` nativo con `async/await`
3. Groq devuelve la respuesta del modelo incluyendo `usage` (conteo de tokens), el nombre del `model` y el contenido generado
4. El servidor retransmite la respuesta al frontend
5. React actualiza la lista de mensajes, recalcula las estadísticas mediante `computeSessionStats()` y persiste la conversación en `localStorage`

**La clave de API nunca sale del servidor.** La variable de entorno `GROQ_API_KEY` se define en `.env.local` (excluido de Git mediante `.gitignore`), y solo el manejador de ruta de Next.js la lee.

---

## Primeros Pasos

### Requisitos previos

- [Node.js](https://nodejs.org) 18+ (LTS recomendado)
- npm, yarn, pnpm o bun
- Una [clave de API de Groq](https://console.groq.com/keys)

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/aie-molic-gv-ai-chat-interface.git
cd aie-molic-gv-ai-chat-interface

# Instalar dependencias
npm install
```

### Configuración

1. Crea un archivo `.env.local` en la raíz del proyecto:

```bash
cp .env.example .env.local
```

2. Abre `.env.local` y añade tu clave de API de Groq:

```
GROQ_API_KEY=gsk_tu_clave_aqui
```

> **Nota de seguridad:** `.env.local` ya está listado en `.gitignore`. La clave solo se accede desde el servidor en `src/app/api/chat/route.ts` y nunca se expone al navegador.

### Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

---

## Modelo

La aplicación utiliza **`qwen/qwen3.8-27b`** de Groq.

> **¿Por qué este modelo?** La especificación inicial referenciaba `qwen/qwen3.6-27b`, pero una verificación de los modelos disponibles en Groq mediante `GET /v1/models` confirmó que el identificador correcto es `qwen/qwen3.8-27b`. Esto fue documentado y aplicado en la Fase 2 del proyecto.

---

## Métricas y Analítica

Todas las métricas se derivan exclusivamente del objeto `usage` devuelto por Groq en cada respuesta. No hay valores simulados ni estimados.

| Métrica | Cómo se calcula |
|---|---|
| **Tokens de entrada** | Suma de `usage.promptTokens` de todas las respuestas del asistente |
| **Tokens de salida** | Suma de `usage.completionTokens` de todas las respuestas del asistente |
| **Tokens totales** | `promptTokens + completionTokens` |
| **Peticiones completadas** | Conteo de mensajes del asistente con objeto `usage` |
| **Tiempo de respuesta** | Medido con `performance.now()` en el navegador, por petición |
| **Tokens por segundo** | `completionTokens / (responseTimeMs / 1000)`, redondeado a entero |
| **Distribución de tokens** | `(prompt / total) × 100%` vs. `(completion / total) × 100%` |
| **Nombre del modelo** | Devuelto por Groq en el campo `model` de cada respuesta |

El panel de estadísticas incluye:
- **TotalTokensCard** — tokens totales acumulados
- **MetricCard** — conteo de tokens de entrada y salida con barras de color
- **TokenDistribution** — gráfico de anillo mostrando la relación entrada vs. salida
- **LastInteractionCard** — desglose de uso de la respuesta más reciente
- **ModelInfoCard** — proveedor, nombre del modelo, último tiempo de respuesta, velocidad, conteo de peticiones

---

## Persistencia

Los datos de la sesión se almacenan en el **`localStorage`** del navegador bajo la clave `tokenflow_session`.

- **Al cargar:** `messages` comienza como un array vacío (`[]`), por lo que el HTML renderizado por el servidor coincide con el cliente. Después de la hidratación, un `useEffect` lee `localStorage` y valida la estructura de los datos mediante `isValidMessage`. Los mensajes deben tener `id`, `role` (`user` | `assistant`) y `content`. Si hay `usage`, los valores de tokens se verifican como números finitos no negativos. Los datos inválidos o corruptos se descartan silenciosamente. Las actualizaciones de estado usan `startTransition` para cumplir con las reglas de ESLint de React 19.
- **Al cambiar:** un hook `useEffect` (protegido por una bandera `isRestored`) guarda el array de mensajes cada vez que cambia, o elimina la clave si el array está vacío.
- **Al borrar:** se llama a `localStorage.removeItem()`, y un contador `sessionVersion` evita que respuestas obsoletas modifiquen el estado.

Después de una recarga de página, el indicador de conexión comienza como **"Sin verificar"** y solo cambia a **"Conectado"** tras una llamada exitosa a la API.

### Estados de conexión

| Estado | Color | Significado |
|---|---|---|
| `unverified` | Gris | Sin peticiones realizadas (incluye tras restauración) |
| `connecting` | Amarillo | Petición en curso |
| `connected` | Verde | Última petición exitosa |
| `error` | Rojo | Error de red o API no disponible |

---

## Capturas de pantalla

> Las capturas de pantalla serán añadidas por el usuario después de la validación.

---

## Metodología de desarrollo

Este proyecto sigue **Spec-Driven Development (SDD)**:

1. **Contexto** — `context.md` define el alcance, restricciones y requisitos del proyecto
2. **Especificación** — cada fase tiene un `spec.md` con especificaciones funcionales y técnicas
3. **Plan** — `plan.md` detalla la estrategia de implementación
4. **Tareas** — `task.md` divide el trabajo en listas de verificación pequeñas y verificables
5. **Implementación** — el código se escribe y valida contra las listas de verificación
6. **Validación** — lint, build, pruebas manuales y revisión de criterios de aceptación

Todos los documentos SDD están en [`specs/`](./specs/).

---

## Validación

Después de hacer cambios, ejecuta:

```bash
npm run lint     # Verificación de lint
npm run build    # Compilación de producción
```

Lista de verificación de validación manual (también en `context.md`):

1. Enviar un mensaje → Groq responde
2. Enviar varios mensajes → el contexto se preserva
3. Verificar métricas de tokens → los totales coinciden con la suma de respuestas individuales
4. Recargar la página → la conversación se restaura, el indicador muestra "Sin verificar"
5. Continuar la conversación restaurada → Groq recuerda el contexto
6. Borrar la conversación → los mensajes desaparecen, aparece la pantalla de bienvenida
7. Recargar después de borrar → sigue en la pantalla de bienvenida (estado vacío)
8. Desconectar la red → se muestra mensaje de error, el historial se conserva
9. Pulsar Reintentar → la petición se reenvía sin duplicar mensajes
10. Alternar tema → el tema claro/oscuro funciona correctamente
11. Redimensionar el navegador → el diseño se adapta responsive

---

## Estructura del proyecto

```
src/
├── app/
│   ├── api/chat/route.ts       # Manejador de ruta API (servidor)
│   ├── globals.css             # Estilos globales, colores OKLCH, temas
│   ├── layout.tsx              # Layout raíz con ThemeProvider
│   └── page.tsx                # Punto de entrada
├── components/
│   ├── tokenflow/
│   │   ├── tokenflow-app.tsx   # Orquestador principal
│   │   ├── chat/               # Componentes de UI de chat
│   │   ├── header/             # Cabecera con indicador de conexión
│   │   └── stats/              # Componentes del panel de estadísticas
│   └── ui/                     # Componentes base (botón, sheet, etc.)
└── lib/
    └── tokenflow/
        ├── api.ts              # sendChatMessage + ChatError
        ├── demo-data.ts        # Datos de demostración simulados (obsoleto)
        ├── stats.ts            # computeSessionStats + formateadores
        └── types.ts            # Tipos de TypeScript
```

---

## Licencia

Este proyecto es con fines educativos/demostrativos como parte de una tarea de 4Geeks Academy.

---

## 🇬🇧 English version

See [README.md](./README.md) for the English version of this document.