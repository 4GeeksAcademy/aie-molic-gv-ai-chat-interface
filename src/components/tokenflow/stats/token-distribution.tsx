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
  const completionLength = (completionPct / 100) * CIRCUMFERENCE
  const completionOffset = -promptLength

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
                  strokeDasharray={`${completionLength} ${CIRCUMFERENCE - completionLength}`}
                  strokeDashoffset={0}
                  className="stroke-completion"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={RADIUS}
                  fill="none"
                  strokeWidth="10"
                  strokeDasharray={`${promptLength} ${CIRCUMFERENCE - promptLength}`}
                  strokeDashoffset={completionOffset}
                  className="stroke-prompt"
                />
              </>
            )}
          </svg>
          {!isEmpty && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-mono text-sm font-semibold tabular-nums">{formatNumber(total)}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-prompt" aria-hidden="true" />
            <span className="flex-1 text-xs text-muted-foreground">Entrada</span>
            <span className="font-mono text-xs tabular-nums text-foreground">{formatNumber(prompt)}</span>
            <span className="font-mono text-[11px] text-muted-foreground">({promptPct}%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-completion" aria-hidden="true" />
            <span className="flex-1 text-xs text-muted-foreground">Salida</span>
            <span className="font-mono text-xs tabular-nums text-foreground">{formatNumber(completion)}</span>
            <span className="font-mono text-[11px] text-muted-foreground">({completionPct}%)</span>
          </div>
        </div>
      </div>
    </section>
  )
}