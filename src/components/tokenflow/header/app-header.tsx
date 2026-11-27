import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { MODEL_INFO, type ConnectionStatus } from '@/lib/tokenflow/types'
import { Logo } from './logo'
import { ThemeToggle } from './theme-toggle'

interface AppHeaderProps {
  connection: ConnectionStatus
  actions?: ReactNode
}

const CONNECTION_CONFIG: Record<ConnectionStatus, { label: string; srLabel: string; dot: string; pulse: boolean; border: string; bg: string; text: string }> = {
  unverified: {
    label: 'Sin verificar',
    srLabel: 'Estado de conexión sin verificar',
    dot: 'bg-muted-foreground/50',
    pulse: false,
    border: 'border-border',
    bg: 'bg-surface',
    text: 'text-muted-foreground',
  },
  connecting: {
    label: 'Conectando...',
    srLabel: 'Conectando con Groq',
    dot: 'bg-warning',
    pulse: true,
    border: 'border-warning/30',
    bg: 'bg-warning/10',
    text: 'text-warning',
  },
  connected: {
    label: 'Groq conectado',
    srLabel: 'Groq conectado correctamente',
    dot: 'bg-success',
    pulse: true,
    border: 'border-success/30',
    bg: 'bg-success/10',
    text: 'text-success',
  },
  error: {
    label: 'Error de conexión',
    srLabel: 'Error de conexión con Groq',
    dot: 'bg-destructive',
    pulse: false,
    border: 'border-destructive/30',
    bg: 'bg-destructive/10',
    text: 'text-destructive',
  },
}

export function AppHeader({ connection, actions }: AppHeaderProps) {
  const cfg = CONNECTION_CONFIG[connection]

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Logo />
        <div className="flex min-w-0 flex-col">
          <h1 className="truncate text-sm font-semibold tracking-tight md:text-base">TokenFlow AI</h1>
          <p className="hidden truncate text-xs text-muted-foreground sm:block">AI Chat &amp; Usage Analytics</p>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div className="hidden items-center gap-2 rounded-lg border bg-surface px-3 py-1.5 lg:flex">
          <span className="font-mono text-xs text-muted-foreground">{MODEL_INFO.model}</span>
        </div>

        <div
          role="status"
          className={cn('flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium', cfg.border, cfg.bg, cfg.text)}
        >
          <span className="relative flex size-2" aria-hidden="true">
            {cfg.pulse && (
              <span className={cn('absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:hidden', cfg.dot)} />
            )}
            <span className={cn('relative inline-flex size-2 rounded-full', cfg.dot)} />
          </span>
          <span className="hidden sm:inline">{cfg.label}</span>
          <span className="sr-only sm:hidden">{cfg.srLabel}</span>
        </div>

        {actions}
        <ThemeToggle />
      </div>
    </header>
  )
}