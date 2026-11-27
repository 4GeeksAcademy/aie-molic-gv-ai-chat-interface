import { PieChart } from 'lucide-react'
import { formatNumber } from '@/lib/tokenflow/stats'

const RADIUS = 40
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function TokenDistribution({ prompt, completion }: { prompt: number; completion: number }) {
  const total = prompt + completion
  const isEmpty = total === 0
  const promptPct = isEmpty ? 0 : Math.round((prompt / total) * 100)
  const completionPct = isEmpty ? 0 : 100 - promptPct
  const promptLength = (promptPct / 100) * CIRCUMFERENCE

  return (
    <section aria-labelledby="distribution-title" className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between">
        <h3 id="distribution-title" className="text-sm font-medium">
          Distribución de tokens
        </h3>
        <PieChart className="size-4 text-muted-foreground" aria-hidden="true" />
      </div>

      <div className="flex items-center gap-5">
        <div className="relative size-28 shrink-0">
          <svg
            viewBox="0 0 100 100"
            className="size-full -rotate-90"
            role="img"
            aria-label={
              isEmpty
                ? 'Sin consumo de tokens todavía'
                : `Entrada ${promptPct} por ciento, salida ${completionPct} por ciento`
            }
          >
            <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="10" className="stroke-muted" />
            {!isEmpty && (
              <>
                <circle
                  cx="50"
                  cy="50"
                  r={RADIUS}
                  fill="none"
                  strokeWidth="10"
                  className="stroke-completion"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={RADIUS}
                  fill="none"
                  strokeWidth="10"
                  strokeDasharray={`${promptLength} ${CIRCUMFERENCE}`}
                  className="stroke-prompt transition-[stroke-dasharray] duration-500"
                />
              </>
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {isEmpty ? (
              <span className="font-mono text-sm text-muted-foreground">0</span>
            ) : (
              <>
                <span className="font-mono text-lg font-semibold tabular-nums">{promptPct}%</span>
                <span className="text-[10px] text-muted-foreground">entrada</span>
              </>
            )}
          </div>
        </div>

        {isEmpty ? (
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium">Sin consumo todavía</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Envía un mensaje para ver la proporción entre tokens de entrada y de salida.
            </p>
          </div>
        ) : (
          <ul className="flex flex-1 flex-col gap-3">
            <LegendItem label="Entrada" value={prompt} pct={promptPct} className="bg-prompt" />
            <LegendItem label="Salida" value={completion} pct={completionPct} className="bg-completion" />
          </ul>
        )}
      </div>

      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div className="h-full bg-prompt transition-[width] duration-500" style={{ width: `${promptPct}%` }} />
        <div className="h-full bg-completion transition-[width] duration-500" style={{ width: `${completionPct}%` }} />
      </div>
    </section>
  )
}

function LegendItem({ label, value, pct, className }: { label: string; value: number; pct: number; className: string }) {
  return (
    <li className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className={`size-2 rounded-full ${className}`} aria-hidden="true" />
        {label}
      </span>
      <span className="flex items-baseline gap-1.5">
        <span className="font-mono text-sm font-medium tabular-nums">{pct}%</span>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{formatNumber(value)}</span>
      </span>
    </li>
  )
}
