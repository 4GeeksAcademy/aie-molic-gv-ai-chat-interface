# 001 — Foundation UI: Tareas

> **Fase:** 1 de 3
> **Formato:** Tareas ordenadas, identificadas y verificables mediante checklists.

---

## T-01: Instalar dependencias

**Descripción:** Añadir los paquetes necesarios para la UI que no están presentes en el proyecto actual.

**Comando:**
```bash
npm install @base-ui/react class-variance-authority clsx lucide-react next-themes tailwind-merge tw-animate-css
```

**Checklist:**
- [ ] `@base-ui/react` instalado en `package.json`
- [ ] `class-variance-authority` instalado
- [ ] `clsx` instalado
- [ ] `lucide-react` instalado
- [ ] `next-themes` instalado
- [ ] `tailwind-merge` instalado
- [ ] `tw-animate-css` instalado
- [ ] `postcss` presente en devDependencies (añadir si falta: `npm install -D postcss`)

---

## T-02: Configurar exclusiones de comprobación

**Descripción:** Excluir el directorio `references/` de TypeScript y ESLint para evitar falsos positivos.

### T-02.1: Excluir references/ de TypeScript

**Archivo:** `tsconfig.json`

**Cambio:** Añadir `"references"` al array `exclude`.

```json
"exclude": ["node_modules", "references"]
```

**Checklist:**
- [ ] `tsconfig.json` modificado correctamente
- [ ] `npm run build` no procesa archivos en `references/`

### T-02.2: Excluir references/ de ESLint

**Archivo:** `eslint.config.mjs`

**Cambio:** Añadir `"references/**"` a `globalIgnores`.

```js
globalIgnores([
  ".next/**",
  "out/**",
  "build/**",
  "next-env.d.ts",
  "references/**",
]),
```

**Checklist:**
- [ ] `eslint.config.mjs` modificado correctamente
- [ ] `npm run lint` no analiza archivos en `references/`

---

## T-03: Reemplazar estilos globales (globals.css)

**Descripción:** Sustituir el CSS actual por el sistema completo de variables, temas y animaciones de v0.

**Archivo:** `src/app/globals.css`

**Origen:** `references/v0/app/globals.css`

**Cambios respecto al original:**
- Copiar el contenido completo de v0
- Asegurar que `@import 'tailwindcss'` está presente (Tailwind v4)

**Checklist:**
- [ ] Variables CSS `:root` (tema claro) definidas
- [ ] Variables CSS `.dark` (tema oscuro) definidas
- [ ] `@theme inline` completo con colores, radios y fuentes
- [ ] `@custom-variant dark` presente
- [ ] `@import 'tw-animate-css'` presente
- [ ] `@import 'shadcn/tailwind.css'` presente (o equivalente embebido)
- [ ] `@layer base` con estilos base (`border-border`, `bg-background`, etc.)
- [ ] Animación `thinking-dot` definida
- [ ] `prefers-reduced-motion` respetado
- [ ] Tema oscuro se renderiza por defecto al cargar la página

---

## T-04: Adaptar layout raíz (layout.tsx)

**Descripción:** Modificar el layout para incluir ThemeProvider, metadata actualizada y viewport.

**Archivo:** `src/app/layout.tsx`

**Origen:** `references/v0/app/layout.tsx`

**Cambios respecto al original de v0:**
- No incluir `@vercel/analytics` (fase 3)
- No incluir `generator: 'v0.app'` en metadata
- Eliminar referencias a favicons que no tengamos en `public/`

**Checklist:**
- [ ] Fuentes Geist y Geist_Mono configuradas como variables CSS
- [ ] `suppressHydrationWarning` en `<html>`
- [ ] `<ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>` envolviendo children
- [ ] `metadata.title` actualizado a "TokenFlow AI · AI Chat & Usage Analytics"
- [ ] `metadata.description` actualizado
- [ ] `viewport` exportado con `colorScheme` y `themeColor`
- [ ] Body sin clases que interfieran con `h-dvh` del componente raíz (usar el de v0)
- [ ] `lang="es"` en el HTML

---

## T-05: Reemplazar página principal (page.tsx)

**Descripción:** Sustituir el contenido de la página principal por el componente TokenFlowApp.

**Archivo:** `src/app/page.tsx`

**Origen:** `references/v0/app/page.tsx`

**Checklist:**
- [ ] Importa `TokenFlowApp` desde `@/components/tokenflow/tokenflow-app`
- [ ] Renderiza `<TokenFlowApp />` como componente raíz
- [ ] No hay contenido residual del template anterior

---

## T-06: Crear componentes UI (src/components/ui/)

**Descripción:** Copiar y adaptar los componentes base de shadcn/ui con @base-ui/react.

### T-06.1: button.tsx

**Origen:** `references/v0/components/ui/button.tsx`
**Destino:** `src/components/ui/button.tsx`

**Checklist:**
- [ ] Copiado sin cambios
- [ ] Exporta `Button` y `buttonVariants`
- [ ] Compatible con la prop `render` usada en SheetTrigger y AlertDialogTrigger

### T-06.2: textarea.tsx

**Origen:** `references/v0/components/ui/textarea.tsx`
**Destino:** `src/components/ui/textarea.tsx`

**Checklist:**
- [ ] Copiado sin cambios
- [ ] Exporta `Textarea`

### T-06.3: alert-dialog.tsx

**Origen:** `references/v0/components/ui/alert-dialog.tsx`
**Destino:** `src/components/ui/alert-dialog.tsx`

**Nota:** El archivo de referencia está incompleto. Completar con:
- `AlertDialogHeader`
- `AlertDialogTitle`
- `AlertDialogDescription`
- `AlertDialogFooter`
- `AlertDialogAction`
- `AlertDialogCancel`

**Checklist:**
- [ ] Componentes básicos copiados: AlertDialog, AlertDialogTrigger, AlertDialogPortal, AlertDialogOverlay, AlertDialogContent
- [ ] Componentes completados: AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel
- [ ] Diálogo se abre/cierra correctamente
- [ ] Botón de acción ejecuta `onConfirm`
- [ ] Botón de cancelar cierra el diálogo sin ejecutar

### T-06.4: sheet.tsx

**Origen:** `references/v0/components/ui/sheet.tsx`
**Destino:** `src/components/ui/sheet.tsx`

**Checklist:**
- [ ] Copiado sin cambios
- [ ] Exporta Sheet, SheetTrigger, SheetClose, SheetContent, etc.
- [ ] Animación de deslizamiento funciona correctamente

### T-06.5: *(No se implementa)*

`badge.tsx` y `tooltip.tsx` no se crean. No son utilizados por ningún componente de TokenFlow App y requerirían dependencias adicionales de `@base-ui/react`.

---

## T-07: Crear librería utilitaria (src/lib/)

### T-07.1: utils.ts

**Origen:** `references/v0/lib/utils.ts`
**Destino:** `src/lib/utils.ts`

**Checklist:**
- [ ] Función `cn()` implementada con clsx + tailwind-merge
- [ ] Reemplaza cualquier implementación anterior

### T-07.2: tokenflow/types.ts

**Origen:** `references/v0/lib/tokenflow/types.ts`
**Destino:** `src/lib/tokenflow/types.ts`

**Checklist:**
- [ ] Interfaces: ChatMessage, TokenUsage, SessionStats
- [ ] Tipos: ChatRole, ChatStatus
- [ ] Constante: MODEL_INFO

### T-07.3: tokenflow/demo-data.ts

**Origen:** `references/v0/lib/tokenflow/demo-data.ts`
**Destino:** `src/lib/tokenflow/demo-data.ts`

**Checklist:**
- [ ] DEMO_CONVERSATION con 4 mensajes (2 intercambios completos)
- [ ] Función `createDemoReply` con respuestas simuladas
- [ ] Datos simulados incluyen usage y responseTimeMs

### T-07.4: tokenflow/stats.ts

**Origen:** `references/v0/lib/tokenflow/stats.ts`
**Destino:** `src/lib/tokenflow/stats.ts`

**Checklist:**
- [ ] Función `computeSessionStats`
- [ ] Formateadores: `formatNumber`, `formatDuration`, `formatTime`

---

## T-08: Crear componentes de chat

**Descripción:** Copiar todos los componentes del chat desde v0 sin modificaciones.

**Origen:** `references/v0/components/tokenflow/chat/`
**Destino:** `src/components/tokenflow/chat/`

**Archivos:**
- [ ] `assistant-avatar.tsx`
- [ ] `chat-error.tsx`
- [ ] `chat-input.tsx`
- [ ] `chat-panel.tsx`
- [ ] `clear-chat-dialog.tsx`
- [ ] `demo-state-switcher.tsx`
- [ ] `message-bubble.tsx`
- [ ] `message-content.tsx`
- [ ] `thinking-indicator.tsx`
- [ ] `welcome-screen.tsx`

**Checklist general:**
- [ ] Todos los archivos copiados sin cambios
- [ ] Los imports `@/components/ui/...` y `@/lib/...` resuelven correctamente
- [ ] El indicador `thinking-dot` muestra la animación correctamente
- [ ] El contenido Markdown se renderiza (negrita, código, listas)
- [ ] Las sugerencias de la pantalla de bienvenida ejecutan `onSelect`

---

## T-09: Crear componentes de header

**Origen:** `references/v0/components/tokenflow/header/`
**Destino:** `src/components/tokenflow/header/`

- [ ] `app-header.tsx`
- [ ] `logo.tsx`
- [ ] `theme-toggle.tsx`

**Checklist:**
- [ ] Todos los archivos copiados sin cambios
- [ ] El botón de tema alterna correctamente
- [ ] El indicador de conexión muestra "Groq conectado"
- [ ] El logo SVG se renderiza correctamente

---

## T-10: Crear componentes de estadísticas

**Origen:** `references/v0/components/tokenflow/stats/`
**Destino:** `src/components/tokenflow/stats/`

- [ ] `stats-panel.tsx`
- [ ] `metric-card.tsx`
- [ ] `total-tokens-card.tsx`
- [ ] `token-distribution.tsx`
- [ ] `last-interaction-card.tsx`
- [ ] `model-info-card.tsx`

**Checklist:**
- [ ] Todos los archivos copiados sin cambios
- [ ] Las tarjetas muestran los valores simulados correctamente
- [ ] El gráfico de distribución de tokens se renderiza

---

## T-11: Crear orquestador principal (tokenflow-app.tsx)

**Origen:** `references/v0/components/tokenflow/tokenflow-app.tsx`
**Destino:** `src/components/tokenflow/tokenflow-app.tsx`

**Checklist:**
- [ ] Copiado sin cambios
- [ ] Estado `messages` inicializado con `DEMO_CONVERSATION`
- [ ] `status` se actualiza a `loading`, `idle`, `error` según interacción
- [ ] `demoState` controla los estados visuales
- [ ] `handleSend` añade mensaje del usuario y simula respuesta
- [ ] `handleClear` limpia mensajes y reinicia estado
- [ ] `handleDemoState` cambia entre estados predefinidos
- [ ] Panel de estadísticas se abre/cierra en escritorio
- [ ] Panel de estadísticas se muestra como Sheet en móvil

---

## T-12: Validación final

**Descripción:** Verificar que todo funciona correctamente.

**Checklist:**
- [ ] `npm run dev` inicia sin errores
- [ ] Página carga en http://localhost:3000
- [ ] Tema oscuro por defecto
- [ ] Alternancia a tema claro funciona
- [ ] Vista de escritorio (≥1024px): panel lateral visible
- [ ] Vista tablet (768-1023px): panel plegable
- [ ] Vista móvil (<768px): Sheet de estadísticas
- [ ] Demo state: vacío (pantalla de bienvenida)
- [ ] Demo state: activo (mensajes demo visibles)
- [ ] Demo state: generando (indicador Pensando...)
- [ ] Demo state: error (mensaje de error + reintentar)
- [ ] Borrar conversación: confirmación → limpieza
- [ ] Borrar conversación: cancelar → conserva historial
- [ ] `npm run lint` sin errores
- [ ] `npm run build` exitoso (opcional)

---

## Resumen de archivos

| Categoría | Crear | Modificar | Total |
|---|---|---|---|
| Configuración | 0 | 4 | 4 |
| Estilos (CSS) | 0 | 1 | 1 |
| Layout/Página | 0 | 2 | 2 |
| Componentes UI | 4 | 0 | 4 |
| Librería | 4 | 0 | 4 |
| Componentes chat | 10 | 0 | 10 |
| Componentes header | 3 | 0 | 3 |
| Componentes stats | 6 | 0 | 6 |
| Orquestador | 1 | 0 | 1 |
| **Total** | **30** | **7** | **37** |