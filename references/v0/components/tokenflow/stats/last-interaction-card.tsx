import { History } from 'lucide-react'
import { formatNumber } from '@/lib/tokenflow/stats'
import type { TokenUsage } from '@/lib/tokenflow/types'

export function LastInteractionCard({ usage }: { usage: TokenUsage | null }) {
  const items = [
    { label: 'Entrada', value: usage?.promptTokens, className: 'text-prompt' },
    { label: 'Salida', value: usage?.completionTokens, className: 'text-completion' },
    { label: 'Total', value: usage?.totalTokens, className: 'text-foreground' },
  ]

  return (
    <section
      aria-labelledby="last-interaction-title"
      className="flex flex-col gap-3 rounded-xl border border-dashed bg-surface p-4"
    >
      <div className="flex items-center justify-between">
        <h3 id="last-interaction-title" className="text-sm font-medium">
          Última interacción
        </h3>
        <History className="size-4 text-muted-foreground" aria-hidden="true" />
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col gap-1 rounded-lg border bg-card px-3 py-2">
            <dt className="text-[11px] text-muted-foreground">{item.label}</dt>
            <dd className={`font-mono text-sm font-semibold tabular-nums ${item.className}`}>
              {item.value === undefined ? '—' : formatNumber(item.value)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
