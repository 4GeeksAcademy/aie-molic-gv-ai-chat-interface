import { AlertTriangle, RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ChatError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 sm:flex-row sm:items-center"
    >
      <div className="flex flex-1 items-start gap-3">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
        <div className="flex flex-col gap-0.5">
          <p className="text-sm font-medium text-foreground">No se pudo conectar con Groq</p>
          <p className="text-xs text-muted-foreground">
            La petición ha fallado. Comprueba tu conexión e inténtalo de nuevo.
          </p>
        </div>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry} className="self-start sm:self-auto">
        <RotateCw aria-hidden="true" />
        Reintentar
      </Button>
    </div>
  )
}
