import { Server } from 'lucide-react'
import { formatDuration, formatNumber } from '@/lib/tokenflow/stats'
import { MODEL_INFO, type SessionStats } from '@/lib/tokenflow/types'

export function ModelInfoCard({ stats }: { stats: SessionStats }) {
  const rows = [
    { label: 'Proveedor', value: MODEL_INFO.provider },
    { label: 'Modelo', value: MODEL_INFO.model, mono: true },
    { label: 'Última respuesta', value: formatDuration(stats.lastResponseTimeMs), mono: true },
    {
      label: 'Velocidad',
      value: stats.lastTokensPerSecond === null ? '—' : `${formatNumber(stats.lastTokensPerSecond)} tok/s`,
      mono: true,
    },
    { label: 'Peticiones completadas', value: formatNumber(stats.completedRequests), mono: true },
  ]

  return (
    <section aria-labelledby="model-info-title" className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between">
        <h3 id="model-info-title" className="text-sm font-medium">
          Información del modelo
        </h3>
        <Server className="size-4 text-muted-foreground" aria-hidden="true" />
      </div>
      <dl className="flex flex-col divide-y">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
            <dt className="text-xs text-muted-foreground">{row.label}</dt>
            <dd className={row.mono ? 'truncate font-mono text-xs tabular-nums' : 'text-xs font-medium'}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
