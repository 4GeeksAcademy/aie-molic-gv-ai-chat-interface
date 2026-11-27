# 001 — Foundation UI: Plan de integración

> **Fase:** 1 de 3
> **Propósito:** Estrategia detallada para integrar el código de v0 en el proyecto existente.

---

## 1. Resumen de la estrategia

La integración se realiza copiando y adaptando el código generado por v0.dev desde `references/v0/` hacia `src/`, manteniendo la estructura del proyecto existente y usando npm como gestor de paquetes. No se usa pnpm.

**Principios:**
- Reutilizar al máximo el código de v0, modificando solo imports, rutas y alias.
- No sobrescribir configuración existente sin necesidad justificada.
- Adaptar las dependencias de v0 a nuestro `package.json`.
- Mantener los datos simulados durante esta fase.

---

## 2. Dependencias a instalar

### Desde `package.json` de v0

| Paquete | Versión | Justificación |
|---|---|---|
| `@base-ui/react` | `^1.5.0` | Primitivas de UI usadas por Button, AlertDialog, Sheet |
| `class-variance-authority` | `^0.7.1` | Variantes de componentes (Button) |
| `clsx` | `^2.1.1` | Utilidad de clases condicionales |
| `lucide-react` | `^1.16.0` | Iconos (BarChart3, ArrowUp, Trash2, etc.) |
| `next-themes` | `^0.4.6` | Tema claro/oscuro con persistencia |
| `tailwind-merge` | `^3.3.1` | Fusión inteligente de clases Tailwind |
| `tw-animate-css` | `^1.4.0` | Utilidades de animación para Tailwind |

### No se instalan

| Paquete | Motivo |
|---|---|
| `next`, `react`, `react-dom` | Ya existen en versiones compatibles |
| `tailwindcss`, `@tailwindcss/postcss` | Ya existen |
| TypeScript y tipos | Ya existen |
| `@vercel/analytics` | No necesario; fuera del alcance del proyecto |
| `shadcn` | CLI de shadcn, no es dependencia de ejecución; innecesario sin components.json |
| `badge.tsx`, `tooltip.tsx` | Componentes ui no utilizados; se excluyen por decisión |
| `@base-ui/react/tooltip`, `@base-ui/react/merge-props`, `@base-ui/react/use-render` | Solo necesarios para badge/tooltip, no para la UI actual |
| `postcss` | Ya gestionado por Next.js con Turbopack |

### Instalación

```bash
npm install @base-ui/react class-variance-authority clsx lucide-react next-themes tailwind-merge tw-animate-css
```

---

## 3. Adaptaciones necesarias del código de v0

### 3.1 Alias de imports

El proyecto v0 usa `@/*` apuntando a la raíz (`"./*"`). Nuestro proyecto usa `@/*` apuntando a `"./src/*"`. Por tanto:

- Los componentes se copian a `src/components/` y los imports `@/components/...` funcionan sin cambios.
- Los módulos de librería se copian a `src/lib/` y los imports `@/lib/...` funcionan sin cambios.

**No requiere cambios en los imports del código fuente.**

### 3.2 Componentes base (shadcn/ui con @base-ui/react)

Los componentes de `references/v0/components/ui/` están implementados con `@base-ui/react`. Se copian tal cual a `src/components/ui/`. No obstante:

- **`alert-dialog.tsx`:** incompleto en v0 (se corta). Se completa manualmente según el patrón de `@base-ui/react`.
- **`button.tsx`:** usa `@base-ui/react/button` y `cva`. Se copia tal cual.
- **`textarea.tsx`:** componente nativo de React envuelto con `cn()`. Se copia tal cual.
- **`sheet.tsx`:** usa `@base-ui/react/dialog`. Se copia tal cual.
- **`badge.tsx`:** no se usa directamente en la UI de TokenFlow, pero es parte del ecosistema shadcn. Se copia por completitud y posibles necesidades futuras.
- **`tooltip.tsx`:** no se usa actualmente en la UI, pero es estándar del ecosistema. Se copia por completitud.

### 3.3 Adaptación de imports en `tokenflow-app.tsx`

El componente `TokenFlowApp` referencia `@/components/ui/sheet` y `@/lib/utils` — ambos imports funcionan sin cambios en nuestra estructura `src/`.

### 3.4 Componentes de chat, header y stats

Se copian directamente desde `references/v0/components/tokenflow/` a `src/components/tokenflow/`. Sin cambios de código.

### 3.5 Módulos de librería

Se copian directamente desde `references/v0/lib/tokenflow/` a `src/lib/tokenflow/`. Sin cambios de código.

### 3.6 `lib/utils.ts`

Se copia desde `references/v0/lib/utils.ts` a `src/lib/utils.ts`. Reemplaza el archivo existente si hubiera uno.

---

## 4. Configuraciones a modificar

### 4.1 `src/app/globals.css`

**Reemplazar** el contenido actual con el CSS de `references/v0/app/globals.css`, que incluye:

- `@import 'tailwindcss'`
- `@import 'tw-animate-css'`
- `@import 'shadcn/tailwind.css'`
- `@custom-variant dark`
- `@theme inline` con todas las variables de color, tipografía y radios
- Variables CSS `:root` (tema claro) y `.dark` (tema oscuro) con valores OKLCH
- Capa `@layer base` con estilos base
- Animación `thinking-dot`
- `prefers-reduced-motion`

**Añadir** `@import 'shadcn/tailwind.css'` — requiere el paquete `shadcn` como dependencia de ejecución o verificar si se necesita. En la práctica, este CSS se puede embeber directamente en el archivo si causa problemas.

### 4.2 `src/app/layout.tsx`

**Modificar** para:

- Añadir `viewport` export con `colorScheme` y `themeColor`.
- Envolver `children` con `<ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>`.
- Añadir `suppressHydrationWarning` al `<html>`.
- Actualizar `metadata` (title, description, etc.).

### 4.3 `src/app/page.tsx`

**Reemplazar** el contenido actual con:

```tsx
import { TokenFlowApp } from '@/components/tokenflow/tokenflow-app'

export default function Page() {
  return <TokenFlowApp />
}
```

### 4.4 `package.json`

- **Añadir** `"postcss": "^8.5"` en devDependencies (si no existe).
- **Añadir** un script `"lint": "eslint"` si no existe.
- **No eliminar** scripts existentes.
- **Conservar** el `packageManager: "pnpm"` que no aplica a nuestro proyecto (se omite).

### 4.5 `tsconfig.json`

**Añadir** en `exclude`:
```json
"references"
```

### 4.6 `eslint.config.mjs`

**Añadir** en `globalIgnores`:
```js
"references/**",
```

### 4.7 No se modifica

- `next.config.ts` — la configuración actual es compatible.
- `.env.local` — no se modifica ni se lee.

---

## 5. Archivos a crear (desde v0)

### Componentes UI (`src/components/ui/`)

1. `button.tsx` — desde `references/v0/components/ui/button.tsx`
2. `textarea.tsx` — desde `references/v0/components/ui/textarea.tsx`
3. `alert-dialog.tsx` — desde `references/v0/components/ui/alert-dialog.tsx` (completar implementación)
4. `sheet.tsx` — desde `references/v0/components/ui/sheet.tsx`

> **Nota:** `badge.tsx` y `tooltip.tsx` no se crean porque no son utilizados por ningún componente de TokenFlow App. Esto evita dependencias adicionales de `@base-ui/react` (`merge-props`, `use-render`, `tooltip`).

### Librería (`src/lib/`)

1. `utils.ts` — desde `references/v0/lib/utils.ts`
2. `tokenflow/types.ts` — desde `references/v0/lib/tokenflow/types.ts`
3. `tokenflow/demo-data.ts` — desde `references/v0/lib/tokenflow/demo-data.ts`
4. `tokenflow/stats.ts` — desde `references/v0/lib/tokenflow/stats.ts`

### Componentes de la aplicación (`src/components/tokenflow/`)

**Chat:**
1. `chat/assistant-avatar.tsx`
2. `chat/chat-error.tsx`
3. `chat/chat-input.tsx`
4. `chat/chat-panel.tsx`
5. `chat/clear-chat-dialog.tsx`
6. `chat/demo-state-switcher.tsx`
7. `chat/message-bubble.tsx`
8. `chat/message-content.tsx`
9. `chat/thinking-indicator.tsx`
10. `chat/welcome-screen.tsx`

**Header:**
1. `header/app-header.tsx`
2. `header/logo.tsx`
3. `header/theme-toggle.tsx`

**Stats:**
1. `stats/stats-panel.tsx`
2. `stats/metric-card.tsx`
3. `stats/total-tokens-card.tsx`
4. `stats/token-distribution.tsx`
5. `stats/last-interaction-card.tsx`
6. `stats/model-info-card.tsx`

**Raíz:**
1. `tokenflow-app.tsx` — desde `references/v0/components/tokenflow/tokenflow-app.tsx`

---

## 6. Archivos existentes a modificar

| Archivo | Acción |
|---|---|
| `src/app/globals.css` | Reemplazar contenido |
| `src/app/layout.tsx` | Modificar (ThemeProvider, metadata, viewport) |
| `src/app/page.tsx` | Reemplazar contenido |
| `package.json` | Añadir dependencias |
| `tsconfig.json` | Añadir `references` a exclude |
| `eslint.config.mjs` | Añadir `references/**` a globalIgnores |

---

## 7. Archivos existentes a conservar sin cambios

| Archivo | Motivo |
|---|---|
| `next.config.ts` | Configuración válida con Turbopack y Tailwind |
| `.env.local` | No se debe leer ni modificar |
| `context.md` | Documento de referencia del proyecto |
| `README.md` | Se actualizará en fases posteriores |
| `AGENTS.md` | Documento de referencia del proyecto |
| `public/` | Favicons y assets existentes |

---

## 8. Posibles conflictos y decisiones

### 8.1 Conflicto: `@import 'shadcn/tailwind.css'`

El CSS de v0 importa `shadcn/tailwind.css`. En el `package.json` de v0 figura `shadcn` como dependencia (versión `^4.11.0`).

**Decisión:** No incluir `shadcn` como dependencia (es CLI, no de ejecución). Se elimina el `@import` del CSS y se verifica que todas las variables CSS necesarias ya están definidas en `globals.css`. Si falta algún estilo base, se añade manualmente en `@layer base`.

### 8.2 Conflicto: `alert-dialog.tsx` incompleto en v0

El archivo de referencia se corta (falta el cierre de componentes). Habrá que completarlo manualmente siguiendo el patrón establecido por `@base-ui/react` y el resto del componente.

**Decisión:** Implementar manualmente las partes faltantes (`AlertDialogHeader`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogAction`, `AlertDialogCancel`).

### 8.3 Conflicto: Uso de `render` prop en Button

El componente `Button` de v0 usa la prop `render` de `@base-ui/react` en varios lugares (`<SheetTrigger render={<Button .../>}>`, `<AlertDialogTrigger render={<Button .../>}>`). Esta prop necesita `@base-ui/react` en la versión correcta.

**Decisión:** Asegurar la versión `^1.5.0` de `@base-ui/react`.

### 8.4 Conflicto: Layout base del proyecto

El `layout.tsx` actual renderiza `<body className="min-h-full flex flex-col">`. El layout de v0 no tiene estas clases. Se debe adaptar la combinación para que el layout funcione con `h-dvh` que usa `TokenFlowApp`.

**Decisión:** Usar el layout de v0 como base (sin `min-h-full flex flex-col` en body), ya que `h-dvh` en el componente raíz es autosuficiente.

### 8.5 Badge y Tooltip no se implementan

`badge.tsx` y `tooltip.tsx` no se crean porque no son utilizados por ningún componente de TokenFlow App. Esto evita añadir dependencias adicionales de `@base-ui/react` (`merge-props`, `use-render`, `tooltip`).

### 8.6 Tema por defecto

Se confirma tema oscuro como predeterminado, con selector de tema claro.

### 8.7 Modelo de referencia

Se mantiene `qwen/qwen3.6-27b` en `MODEL_INFO`. Su disponibilidad real se verificará en la fase 2.

### 8.5 Conflicto: Fuentes Geist

El proyecto ya tiene `Geist` y `Geist_Mono` configurados en `layout.tsx`. Coincide con v0. No hay conflicto.

### 8.6 Decisión pendiente: Tema por defecto

La referencia visual `desktop-dark.png` sugiere tema oscuro como predeterminado, que coincide con `defaultTheme="dark"` en v0. Se mantiene esta decisión.

### 8.7 Decisión pendiente: `components.json`

El archivo `components.json` de v0 es metadata para shadcn CLI. No es necesario para la ejecución, pero se puede conservar en la raíz si se desea usar shadcn en el futuro.

**Decisión:** No crear `components.json` en la raíz a menos que sea necesario.

---

## 9. Validación

Después de implementar, ejecutar:

```bash
npm run dev        # Sin errores de compilación
npm run lint       # Sin errores de linting
npm run build      # Build exitoso (opcional, verificar)
```

Y validar visualmente:

- Carga de la página en tema oscuro.
- Alternancia a tema claro.
- Responsive en Chrome DevTools (375px, 768px, 1024px, 1440px).
- Demo state switcher: vacío, activo, generando, error.
- Borrado de conversación con confirmación.
- Sheet de estadísticas en móvil.
- Panel lateral en escritorio.