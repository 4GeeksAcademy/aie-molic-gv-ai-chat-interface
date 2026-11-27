# 001 — Foundation UI: Especificaciones

> **Fase:** 1 de 3 — Integración y adaptación de la interfaz visual generada por v0.
> **Fecha:** 2026-11-27
> **Estado:** Propuesta — pendiente de aprobación.

---

## 1. Propósito

Integrar y adaptar el diseño visual generado por v0.dev en el proyecto Next.js existente, estableciendo la base de componentes, estilos, temas y maquetación responsive para TokenFlow AI. Esta fase sienta las bases visuales sobre las que se construirán la integración con Groq (fase 2) y la persistencia con métricas reales (fase 3).

---

## 2. Especificaciones funcionales

### EF-01 — Interfaz de chat con diseño completo

La aplicación debe mostrar una interfaz de chat funcional con:

- **Encabezado:** logotipo, nombre de la aplicación, indicador de conexión, selector de tema claro/oscuro, botón para abrir/cerrar el panel de estadísticas (escritorio) y acceso al panel en móvil mediante Sheet.
- **Área de conversación:** historial de mensajes diferenciados por rol (usuario vs. asistente), con avatares, marcas de tiempo, indicador visual de tokens consumidos por mensaje y soporte de formato Markdown básico en las respuestas.
- **Campo de entrada:** textarea multilínea con envío por Enter y nueva línea con Shift+Enter, botón de envío, indicación de teclas de acceso rápido y atribución a Groq.
- **Panel de estadísticas:** accesible como panel lateral en escritorio (≥768px) y como Sheet deslizable en móvil (<768px), con métricas de sesión simuladas.

### EF-02 — Estados visuales simulados

La interfaz debe permitir visualizar los siguientes estados mediante un control de desarrollo:

- **Conversación vacía:** pantalla de bienvenida con sugerencias de preguntas.
- **Conversación activa:** historial con mensajes de demostración predefinidos.
- **Estado de carga:** indicador «Pensando...» con animación de puntos.
- **Estado de error:** mensaje de error con botón de reintento.

### EF-03 — Temas claro y oscuro

- Soporte completo de temas claro (`light`) y oscuro (`dark`).
- Tema por defecto: oscuro.
- Alternancia mediante botón en el encabezado.
- Persistencia de la preferencia mediante `next-themes`.
- Transiciones suaves entre temas.

### EF-04 — Diseño responsive

- **Escritorio (≥1024px):** conversación + panel de estadísticas visibles simultáneamente.
- **Tablet (768px–1023px):** panel plegable, visible por defecto.
- **Móvil (<768px):** panel en Sheet deslizable desde la derecha.
- Adaptación del área de mensajes, tipografía y espaciado en todos los tamaños.

### EF-05 — Gestión de conversación

- Botón **«Borrar conversación»** con confirmación mediante diálogo modal.
- Al confirmar, se limpia el historial de mensajes y se muestra la pantalla de bienvenida.
- Las estadísticas simuladas se reinician al borrar la conversación.

---

## 3. Especificaciones visuales

### 3.1 Paleta de colores (sistema CSS personalizado)

El diseño emplea un sistema de variables CSS en formato OKLCH con las siguientes categorías:

| Variable | Propósito |
|---|---|
| `--background` / `--foreground` | Fondo y texto principal |
| `--surface` | Superficie secundaria (tarjetas, fondos alternos) |
| `--card` / `--card-foreground` | Tarjetas y contenedores |
| `--primary` / `--primary-foreground` | Acciones principales, botón de envío |
| `--secondary` / `--secondary-foreground` | Elementos secundarios |
| `--muted` / `--muted-foreground` | Texto y fondos atenuados |
| `--accent` / `--accent-foreground` | Acentos interactivos |
| `--destructive` | Acciones destructivas (borrar, errores) |
| `--border` / `--input` | Bordes y campos de formulario |
| `--ring` | Anillos de foco |
| `--sidebar` / `--sidebar-*` | Panel lateral de estadísticas |
| `--prompt` | Color distintivo para tokens de entrada |
| `--completion` | Color distintivo para tokens de salida |
| `--success` | Indicador de conexión exitosa |
| `--chart-1` a `--chart-5` | Gráficos y acentos adicionales |
| `--radius` | Radio base de bordes redondeados |

Se definen dos conjuntos completos de variables: `:root` para tema claro y `.dark` para tema oscuro.

### 3.2 Tipografía

- **Fuente principal:** Geist (variable `--font-geist-sans`)
- **Fuente monoespaciada:** Geist Mono (variable `--font-geist-mono`)
- Código en línea: `code` con fondo `--muted` y color `--primary`
- Bloques de código: preformateados con fondo semitransparente y etiqueta de lenguaje

### 3.3 Layout

```
┌──────────────────────────────────────────────────────┐
│ AppHeader (logo, título, indicador, acciones, theme) │
├───────────────────────────────────┬──────────────────┤
│                                   │                  │
│   ChatPanel                       │  StatsPanel      │
│   ┌─ Toolbar (demo/boton borrar)  │  (sidebar)       │
│   ├─ Messages (scroll)            │                  │
│   │  ┌ MessageBubble (user) ──┐   │  ┌ TotalTokens  │
│   │  └────────────────────────┘   │  ├ MetricCards   │
│   │  ┌ MessageBubble (assistant)  │  ├ Distribution  │
│   │  └────────────────────────┘   │  ├ LastInteraction │
│   │  ┌ ThinkingIndicator ──────┐  │  └ ModelInfo     │
│   │  └─────────────────────────┘  │                  │
│   ├─ ChatInput (fijo abajo)       │                  │
│   └───────────────────────────────┘                  │
└──────────────────────────────────────────────────────┘
```

En móvil el StatsPanel se muestra como Sheet superpuesto.

### 3.4 Animaciones

- **Indicador de pensamiento:** tres puntos con animación escalonada `thinking-dot` (1.2s, ease-in-out).
- **Transición de tema:** manejo nativo de `next-themes` sin parpadeos (`suppressHydrationWarning`).
- **Sheet:** animaciones de deslizamiento y opacidad gestionadas por `@base-ui/react`.
- **Modal de confirmación:** animaciones de entrada/salida por `@base-ui/react`.
- **Reducción de movimiento:** respetar `prefers-reduced-motion`.

---

## 4. Especificaciones técnicas

### 4.1 Stack de la fase

| Tecnología | Versión | Uso |
|---|---|---|
| Next.js | 16.4.6 (existente) | Framework y App Router |
| React | 19.3.0 (existente) | UI |
| TypeScript | ^5 (existente) | Tipado |
| Tailwind CSS | 4.3.3 (existente) | Estilos utilitarios |
| @base-ui/react | ^1.5.0 | Primitivas de UI (Button, Dialog, Sheet, Tooltip) |
| lucide-react | ^1.16.0 | Iconos |
| next-themes | ^0.4.6 | Temas claro/oscuro |
| class-variance-authority | ^0.7.1 | Variantes de componentes |
| clsx + tailwind-merge | ^2.1.1 / ^3.3.1 | Utilitario `cn()` |
| tw-animate-css | ^1.4.0 | Utilidades de animación Tailwind |

### 4.2 Estructura de directorios (src/)

```
src/
├── app/
│   ├── globals.css           ← Variables CSS, @import tailwind, animaciones
│   ├── layout.tsx            ← RootLayout con fuentes, ThemeProvider
│   └── page.tsx              ← TokenFlowApp como componente raíz
├── components/
│   ├── tokenflow/
│   │   ├── tokenflow-app.tsx  ← Orquestador principal (estado, lógica demo)
│   │   ├── chat/
│   │   │   ├── assistant-avatar.tsx
│   │   │   ├── chat-error.tsx
│   │   │   ├── chat-input.tsx
│   │   │   ├── chat-panel.tsx
│   │   │   ├── clear-chat-dialog.tsx
│   │   │   ├── demo-state-switcher.tsx
│   │   │   ├── message-bubble.tsx
│   │   │   ├── message-content.tsx
│   │   │   ├── thinking-indicator.tsx
│   │   │   └── welcome-screen.tsx
│   │   ├── header/
│   │   │   ├── app-header.tsx
│   │   │   ├── logo.tsx
│   │   │   └── theme-toggle.tsx
│   │   └── stats/
│   │       ├── stats-panel.tsx
│   │       ├── metric-card.tsx
│   │       ├── total-tokens-card.tsx
│   │       ├── token-distribution.tsx
│   │       ├── last-interaction-card.tsx
│   │       └── model-info-card.tsx
│   └── ui/
│       ├── button.tsx
│       ├── textarea.tsx
│       ├── alert-dialog.tsx
│       ├── sheet.tsx
│       ├── badge.tsx         ← Necesario por importaciones del ecosistema
│       └── tooltip.tsx       ← Necesario por importaciones del ecosistema
├── lib/
│   ├── utils.ts              ← Función cn()
│   └── tokenflow/
│       ├── types.ts           ← ChatMessage, ChatStatus, SessionStats, etc.
│       ├── demo-data.ts       ← DEMO_CONVERSATION y createDemoReply
│       └── stats.ts           ← computeSessionStats y formateadores
```

### 4.3 Datos simulados (fase 1)

- `DEMO_CONVERSATION`: dos intercambios completos con metadatos simulados (`usage`, `responseTimeMs`).
- `createDemoReply`: genera respuestas simuladas con valores de tokens calculados proporcionalmente.
- `computeSessionStats`: cálculos acumulados a partir del historial.
- `MODEL_INFO`: datos estáticos del modelo (`qwen/qwen3.6-27b`).

### 4.4 Gestión de estados (simulada)

| Estado | Visualización | Control |
|---|---|---|
| `idle` | Mensajes o pantalla de bienvenida | Por defecto |
| `loading` | ThinkingIndicator + dots animados | Botón «Generando» en demo switcher |
| `error` | ChatError con mensaje y botón reintentar | Botón «Error» en demo switcher |

### 4.5 Exclusiones de comprobación

El directorio `references/v0/` debe excluirse de:

- **TypeScript:** añadir al `exclude` del `tsconfig.json`.
- **ESLint:** añadir `"references/**"` al array de `globalIgnores` en `eslint.config.mjs`.

---

## 5. Criterios de aceptación

### CA-01 — La aplicación se renderiza sin errores

- [ ] `npm run dev` inicia sin errores de compilación.
- [ ] La página principal carga mostrando el layout completo (header, chat, panel de estadísticas o equivalente móvil).
- [ ] No hay errores en la consola del navegador (excepto advertencias de hidratación controladas).

### CA-02 — Los temas claro y oscuro funcionan

- [ ] El botón de alternancia cambia entre `dark` y `light`.
- [ ] Los colores se aplican correctamente en todos los componentes.
- [ ] La preferencia persiste al recargar la página.

### CA-03 — El diseño responsive es correcto

- [ ] En viewport ≥1024px: panel lateral visible con estadísticas.
- [ ] En viewport ≥768px y <1024px: panel plegable, visible por defecto.
- [ ] En viewport <768px: panel accesible mediante Sheet.
- [ ] Los mensajes, input y layout se adaptan sin roturas.

### CA-04 — Los estados visuales se muestran correctamente

- [ ] Estado vacío: pantalla de bienvenida con sugerencias.
- [ ] Estado activo: historial con mensajes demo.
- [ ] Estado de carga: indicador «Pensando...» con animación.
- [ ] Estado de error: mensaje de error con botón reintentar.

### CA-05 — El borrado de conversación funciona

- [ ] El botón «Borrar conversación» abre un diálogo de confirmación.
- [ ] Al confirmar, se limpian los mensajes y se muestra la pantalla de bienvenida.
- [ ] Al cancelar, no se modifica el historial.

### CA-06 — Las exclusiones de comprobación son efectivas

- [ ] `references/` no produce errores de TypeScript.
- [ ] `references/` no produce errores de ESLint.
- [ ] El proyecto compila y lint correctamente.

---

## 6. Decisiones confirmadas

- **Tema por defecto:** oscuro (`defaultTheme: 'dark'`), con selector para alternar a claro.
- **No crear `components.json`:** no es necesario para el desarrollo.
- **No incluir `@vercel/analytics`:** fuera del alcance del proyecto.
- **Modelo de referencia:** `qwen/qwen3.6-27b` según README de 4Geeks. Su disponibilidad real se comprobará en la fase 2.
- **Dependencias mínimas:** solo las estrictamente necesarias para los componentes utilizados. Se excluyen `shadcn` (CLI), `badge.tsx` y `tooltip.tsx` (no usados).
- **`alert-dialog.tsx`:** se completa la implementación con `@base-ui/react`, incluyendo las partes faltantes.

## 7. Restricciones

- No implementar la ruta de servidor `src/app/api/chat/route.ts` (fase 2).
- No conectar con Groq real (fase 2).
- No implementar `localStorage` (fase 3).
- No usar SDK de Groq, Axios ni envolturas HTTP.
- No modificar `.env.local` ni leer su contenido.
- No añadir funcionalidades fuera del alcance especificado.
- No instalar dependencias no listadas en la sección 4.1.
- No modificar los archivos originales de `references/v0/`.