import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { MODEL_INFO } from '@/lib/tokenflow/types'
import { Logo } from './logo'
import { ThemeToggle } from './theme-toggle'

interface AppHeaderProps {
  connection: 'connected' | 'error'
  actions?: ReactNode
}

export function AppHeader({ connection, actions }: AppHeaderProps) {
  const connected = connection === 'connected'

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
          className={cn(
            'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium',
            connected ? 'border-success/30 bg-success/10 text-success' : 'border-destructive/30 bg-destructive/10 text-destructive',
          )}
        >
          <span className="relative flex size-2" aria-hidden="true">
            {connected && (
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" />
            )}
            <span className={cn('relative inline-flex size-2 rounded-full', connected ? 'bg-success' : 'bg-destructive')} />
          </span>
          <span className="hidden sm:inline">{connected ? 'Groq conectado' : 'Sin conexión'}</span>
          <span className="sr-only sm:hidden">{connected ? 'Groq conectado' : 'Sin conexión con Groq'}</span>
        </div>

        {actions}
        <ThemeToggle />
      </div>
    </header>
  )
}
