import { ArrowDownToLine, ArrowUpFromLine, HardDrive } from 'lucide-react'
import type { SessionStats } from '@/lib/tokenflow/types'
import { LastInteractionCard } from './last-interaction-card'
import { MetricCard } from './metric-card'
import { ModelInfoCard } from './model-info-card'
import { TokenDistribution } from './token-distribution'
import { TotalTokensCard } from './total-tokens-card'

export function StatsPanel({ stats }: { stats: SessionStats }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold tracking-tight">Estadísticas de sesión</h2>
        <p className="text-xs text-muted-foreground">Monitorización del consumo de la API en tiempo real</p>
      </div>

      <div className="flex flex-col gap-3">
        <SectionLabel>Acumulado de la sesión</SectionLabel>
        <TotalTokensCard total={stats.totalTokens} requests={stats.completedRequests} />
        <div className="grid grid-cols-2 gap-3">
          <MetricCard
            label="Entrada (Prompt)"
            hint="Enviados al modelo"
            value={stats.promptTokens}
            icon={ArrowDownToLine}
            tone="prompt"
          />
          <MetricCard
            label="Salida (Completion)"
            hint="Generados por el modelo"
            value={stats.completionTokens}
            icon={ArrowUpFromLine}
            tone="completion"
          />
        </div>
        <TokenDistribution prompt={stats.promptTokens} completion={stats.completionTokens} />
      </div>

      <div className="flex flex-col gap-3">
        <SectionLabel>Última petición</SectionLabel>
        <LastInteractionCard usage={stats.lastUsage} />
        <ModelInfoCard stats={stats} />
      </div>

      <div className="flex items-center gap-2 rounded-lg border bg-surface px-3 py-2 text-xs text-muted-foreground">
        <HardDrive className="size-3.5 text-success" aria-hidden="true" />
        Sesión guardada localmente
        <span className="ml-auto size-1.5 rounded-full bg-success" aria-hidden="true" />
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
      {children}
      <span className="h-px flex-1 bg-border" aria-hidden="true" />
    </p>
  )
}
