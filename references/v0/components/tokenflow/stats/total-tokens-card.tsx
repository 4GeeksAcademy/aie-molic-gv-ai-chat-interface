import { Cpu } from 'lucide-react'
import { formatNumber } from '@/lib/tokenflow/stats'

export function TotalTokensCard({ total, requests }: { total: number; requests: number }) {
  return (
    <div className="relative overflow-hidden rounded-xl border bg-linear-to-br from-prompt/10 via-card to-completion/10 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Tokens totales</span>
          <span className="font-mono text-4xl font-semibold tabular-nums tracking-tight">{formatNumber(total)}</span>
        </div>
        <span className="flex size-10 items-center justify-center rounded-lg border bg-background/60 text-primary">
          <Cpu className="size-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Acumulado en {formatNumber(requests)} {requests === 1 ? 'petición' : 'peticiones'} de esta sesión
      </p>
    </div>
  )
}
