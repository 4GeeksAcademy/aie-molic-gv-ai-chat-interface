# Contexto del proyecto — «Habla con la Máquina — AI Chat Interface»

> **Estado:** documento de referencia del proyecto. Distingue la configuración de seguridad ya realizada de las funcionalidades de chat e integración que siguen pendientes; no implica que estas últimas estén implementadas.

## 1. Propósito y contexto

Una consultora digital necesita un prototipo funcional de interfaz de chat conectado a un modelo de inteligencia artificial real mediante una API externa. El objetivo es permitir conversar y, además, hacer visible el consumo y otras métricas de la API.

La aplicación deberá permitir:

- Mantener conversaciones con un modelo de lenguaje y consultar el historial completo.
- Consultar el consumo de tokens y acumular estadísticas durante la sesión.
- Consultar métricas adicionales de la API.
- Conservar la conversación tras recargar la página.
- Reiniciar manualmente la conversación.

Es un prototipo, no un producto comercial. El diseño no es un criterio central de evaluación, pero la interfaz debe ser funcional, legible y permitir distinguir claramente la información.

## 2. Stack y restricciones técnicas

### Tecnologías solicitadas

| Tecnología | Uso previsto |
|---|---|
| Next.js y React | Aplicación web |
| Next.js App Router | Aplicación y ruta de servidor prevista para la API de chat |
| TypeScript | Propuesta de implementación |
| Fetch API nativa | Comunicación HTTP |
| React Hooks (`useState`, `useEffect`) | Estado y efectos de la interfaz |
| `localStorage` | Persistencia local de la conversación |
| Groq API | Inferencia de IA |
| v0.dev | Generación de la propuesta visual inicial |
| Git y GitHub | Control de versiones y entrega |

### Restricciones

- Todas las llamadas HTTP se realizarán con `fetch`; no usar SDK de Groq, Axios ni otras envolturas HTTP.
- Gestionar operaciones asíncronas mediante `async/await`.
- Enviar explícitamente cabeceras HTTP y autenticación Bearer desde el servidor hacia Groq.
- El frontend llamará mediante `fetch` a la ruta de servidor de Next.js; esa ruta llamará a Groq mediante `fetch` nativo y `async/await`.
- Mantener el historial en el estado de React y enviar el historial completo, no solo el último mensaje, en cada petición.
- Gestionar errores HTTP, de red y respuestas inesperadas.
- No exponer credenciales en el repositorio ni en código accesible al cliente.

## 3. Integración con Groq

### Datos de integración indicados

- Plataforma: [Groq](https://console.groq.com/)
- Endpoint: `https://api.groq.com/openai/v1/chat/completions`
- Autenticación por petición: `Authorization: Bearer <API_KEY>`
- Tipo de contenido: `Content-Type: application/json`

### Seguridad y configuración de la API Key — decisión confirmada

El enunciado original de 4Geeks menciona `NEXT_PUBLIC_GROQ_API_KEY` como ejemplo. Sin embargo, en Next.js las variables con prefijo `NEXT_PUBLIC_` se exponen al navegador, lo que contradice el requisito de proteger la credencial. Por seguridad se ha elegido una alternativa que mantiene la clave en el servidor.

Decisiones confirmadas:

- La API Key se configura en `.env.local`, situado en la raíz del proyecto, bajo el nombre `GROQ_API_KEY`.
- No se utilizará `NEXT_PUBLIC_GROQ_API_KEY`.
- El frontend enviará las solicitudes a `src/app/api/chat/route.ts` mediante `fetch`.
- La ruta de servidor usará `process.env.GROQ_API_KEY` para construir `Authorization: Bearer ...` y llamará al endpoint de Groq con `fetch` nativo y `async/await`.
- La ruta intermediaria mantendrá la credencial fuera del código cliente. El requisito de enviar el historial completo y recuperar `usage` y métricas adicionales se conserva.
- `.gitignore` excluye los archivos de entorno con credenciales. Se comprobó con `git check-ignore .env.local` que `.env.local` está ignorado y con `git ls-files .env.local` que no está rastreado por Git.

**Configuración realizada:** la API Key está configurada en el entorno local y su archivo está protegido frente a commits normales de Git según las comprobaciones indicadas. El valor de la clave no forma parte de este documento.

**Pendiente de implementación:** crear la ruta de servidor y completar la comunicación frontend-servidor-Groq. La configuración de la credencial no significa que la integración funcional ya exista. La entrega deberá incluir un ejemplo de variables de entorno sin credenciales reales.

### Modelo — discrepancia resuelta

El README principal solicita `qwen/qwen3.6-27b`, pero tras verificar los modelos disponibles en Groq mediante `GET /v1/models`, el identificador correcto es `qwen/qwen3.8-27b`. Se actualizó `MODEL_INFO.model` en `types.ts` y se documentó la decisión en los SDD de la fase 002.

### Indicador de conexión — 4 estados

Tras validación visual, se amplió el indicador de conexión de 2 a 4 estados mediante el tipo `ConnectionStatus`:

| Estado | Color | Texto | Condición |
|---|---|---|---|
| `unverified` | Gris neutro | «Sin verificar» | Sin peticiones realizadas |
| `connecting` | Amarillo | «Conectando...» | Petición en curso |
| `connected` | Verde | «Groq conectado» | Última petición satisfactoria |
| `error` | Rojo | «Error de conexión» | Fallo de red (`NETWORK_ERROR`) |

Se añadió la variable CSS `--warning` para el color amarillo del estado `connecting`. El error de conexión solo se activa con `NETWORK_ERROR`; otros errores (rate limit, autenticación, servidor) no cambian este indicador.

### Gráfico de distribución de tokens — corrección

Se corrigió el orden de dibujo de los segmentos en el gráfico de anillo (`TokenDistribution`): ahora se dibuja primero el segmento cian de entrada (`stroke-prompt`) comenzando en offset 0, y después el segmento violeta de salida (`stroke-completion`) con offset `-promptLength`, asegurando que ambos segmentos sean contiguos y visibles.

## 4. Requisitos funcionales

### RF-01 — Interfaz de chat

- Mostrar mensajes en un área de conversación y ofrecer campo de texto y botón de envío.
- Diferenciar visualmente mensajes del usuario y respuestas de la IA.
- Mostrar el historial completo.
- Diseñar la propuesta visual inicial con v0.dev e integrarla posteriormente en Next.js.

### RF-02 — Gestión de mensajes y estado

Usar `useState` para gestionar, como mínimo:

- Lista de mensajes, cada uno con rol identificado como `user` o `assistant`.
- Contenido del campo de texto.
- Estado de carga.
- Estadísticas de tokens y métricas adicionales.

Al enviar un mensaje, el flujo previsto es: incorporarlo al historial, actualizar la interfaz, preparar y enviar el historial completo a Groq, esperar la respuesta, incorporar el mensaje del asistente y actualizar métricas. La petición debe conservar el contexto enviando todos los turnos previos.

La comunicación se realizará a través de la ruta de servidor `src/app/api/chat/route.ts`: el frontend no enviará la API Key a Groq ni la incluirá en la solicitud desde el navegador.

### RF-03 — Comunicación con la API

El frontend llamará a la ruta de servidor de Next.js mediante `fetch`. La ruta utilizará `fetch` nativo y `async/await` para llamar al endpoint de Groq, con solicitudes JSON y cabeceras explícitas, incluida la autenticación Bearer construida en servidor con `process.env.GROQ_API_KEY`. Interpretar la respuesta de Groq y extraer:

- Contenido generado por el modelo.
- Información del modelo utilizado.
- Objeto `usage`.
- Otras métricas disponibles.

### RF-04 — Estados asíncronos

Durante el procesamiento, mostrar un indicador de carga y un estado como **«Pensando...»**, manteniendo la interfaz coherente. Al recibir una respuesta válida, ocultar el indicador, mostrar el mensaje y actualizar las estadísticas.

### RF-05 — Errores

Gestionar errores de autenticación, respuestas HTTP no 2xx, fallos de red y respuestas incorrectas o inesperadas de la API. Mostrar mensajes comprensibles para el usuario. Un error no debe detener la aplicación ni eliminar el historial existente.

### RF-06 — Tokens y estadísticas

A partir de `usage` devuelto por Groq, mostrar:

1. Total acumulado de tokens de prompt durante la sesión.
2. Total acumulado de tokens de completado durante la sesión.
3. Total combinado acumulado durante la sesión.
4. Al menos una métrica adicional.

Métricas adicionales admitidas: nombre del modelo, tiempo de respuesta o tokens por segundo. Actualizar los contadores después de cada respuesta válida. Usar valores reales devueltos por Groq, no estimaciones. Mantener separados los valores de cada petición y los acumulados, evitando sumar dos veces el mismo consumo.

### RF-07 — Persistencia

- Usar `useEffect` para recuperar el historial de `localStorage` al montar el componente.
- Guardar el historial cuando cambie y restaurarlo tras recargar.
- Permitir continuar una conversación restaurada.
- Diseñar la inicialización para que el guardado no sobrescriba el historial previo antes de terminar su recuperación.

### RF-08 — Borrar conversación

Incluir un botón con el texto **«Borrar conversación»**. Debe borrar los mensajes del estado de React y el historial guardado en `localStorage`, dejando la interfaz preparada para una conversación nueva.

**Cuestión abierta:** la checklist exige reiniciar mensajes y limpiar `localStorage`, pero no determina si también se reinician las estadísticas acumuladas. Resolverlo antes de implementar el comportamiento; no asumir una respuesta en este documento.

## 5. Propuesta inicial de interfaz

La distribución propuesta contempla:

- **Área principal:** encabezado, historial, mensajes diferenciados por rol, indicador de procesamiento, campo de texto, botón de envío y botón para borrar la conversación.
- **Panel de estadísticas:** tokens de prompt, tokens de completado, tokens totales, nombre del modelo y posible tiempo de respuesta.

La interfaz deberá ser responsive y legible. Esta distribución es una propuesta inicial, no un requisito adicional de 4Geeks ni una especificación visual cerrada.

## 6. Flujo conceptual

1. El usuario abre la aplicación.
2. React recupera la conversación desde `localStorage`.
3. El usuario introduce un mensaje.
4. React actualiza el historial.
5. El frontend envía mediante `fetch` el historial completo a `src/app/api/chat/route.ts`.
6. La ruta de servidor utiliza `process.env.GROQ_API_KEY` y `fetch` nativo con `async/await` para llamar a Groq, sin exponer la clave al navegador.
7. Groq recibe el historial completo y genera una respuesta.
8. La ruta de servidor devuelve al frontend el contenido del mensaje y las métricas, incluido `usage`.
9. React actualiza la conversación.
10. React actualiza los contadores de tokens.
11. `localStorage` conserva el historial.
12. El usuario puede continuar la conversación o borrarla.

## 7. Requisitos no funcionales

- **Seguridad:** proteger credenciales; no incluir API Keys ni secretos en el repositorio ni exponerlos al cliente.
- **Configuración de seguridad realizada:** `.env.local` en la raíz define `GROQ_API_KEY`; el archivo está ignorado y no rastreado por Git según las comprobaciones documentadas. La ruta de servidor prevista es la frontera para el uso de la clave; su implementación está pendiente.
- **Mantenibilidad:** código claro, mantenible y con separación razonable de responsabilidades.
- **Errores:** gestión explícita de fallos de API y red.
- **Estado:** mantener consistencia entre los estados de React y la interfaz.
- **Métricas:** reflejar con precisión los valores reales de consumo.
- **Persistencia:** recuperar y guardar el historial de forma fiable.
- **Usabilidad:** interfaz responsive, legible y funcional.

## 8. Alcance y exclusiones

El proyecto no requiere:

- Autenticación de usuarios en la aplicación.
- Base de datos ni almacenamiento en la nube.
- Múltiples conversaciones ni sistema de cuentas.
- Streaming de respuestas.
- Subida de archivos.
- Herramientas de agentes.
- Despliegue en producción.

No incorporar estas funcionalidades sin una decisión posterior explícita.

## 9. Checklist de evaluación de 4Geeks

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

## 10. Pruebas y validación previstas

Durante el desarrollo deberá comprobarse:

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
- [ ] Simulación de un error HTTP.
- [ ] Simulación de un fallo de red.
- [ ] Los errores no destruyen el historial existente.

## 11. Entrega prevista

La entrega final consistirá en:

- Proyecto funcional en Next.js.
- Repositorio público de GitHub con código fuente.
- README con instrucciones de instalación y ejecución.
- Ejemplo de variables de entorno sin credenciales reales.
- Cumplimiento verificable de los criterios de evaluación.

El repositorio no debe contener API Keys ni secretos.

## 12. Metodología: Spec-Driven Development (SDD)

El trabajo posterior seguirá estas fases:

1. Definir el contexto (`context.md`).
2. Preparar especificaciones funcionales y técnicas.
3. Elaborar un plan de implementación.
4. Dividir el trabajo en tareas pequeñas y verificables.
5. Implementar progresivamente.
6. Validar cada funcionalidad.
7. Revisar los criterios de evaluación.
8. Preparar la entrega.

Este archivo es la referencia para las fases posteriores. En esta tarea solo se establece el contexto; no se generan especificaciones, planes, tareas ni implementación.

## 13. Estado y decisiones pendientes

### Estado actual del proyecto

- Proyecto Next.js inicializado con TypeScript, Tailwind CSS, ESLint, App Router y directorio `src`.
- API Key de Groq configurada localmente en `.env.local` como `GROQ_API_KEY`; no se reproduce su valor.
- `.env.local` está excluido por `.gitignore`; `git check-ignore .env.local` confirmó que se ignora y `git ls-files .env.local` confirmó que no está rastreado.
- La integración con Groq, incluida `src/app/api/chat/route.ts`, sigue pendiente de implementación.

La configuración local de la clave y la protección del archivo ya están realizadas; no deben confundirse con una funcionalidad de chat ya operativa.

| Tema | Información disponible | Pendiente |
|---|---|---|
| Modelo de IA | README: `qwen/qwen3.6-27b`; checklist: Llama 3 de Meta en Groq. | Resolver discrepancia e identificar modelo exacto sin sustituciones silenciosas. |
| Borrado de conversación | Se deben borrar mensajes y almacenamiento local. | Decidir si el borrado reinicia también las estadísticas acumuladas. |

La arquitectura de autenticación ya no es una decisión pendiente: se acordó `.env.local` con `GROQ_API_KEY` y una ruta de servidor de Next.js para proteger la clave. Su implementación sigue pendiente. Las demás cuestiones listadas permanecen abiertas y no se consideran decisiones tomadas ni funcionalidades implementadas.
