import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/lib/tokenflow/stats'

interface MetricCardProps {
  label: string
  hint: string
  value: number
  icon: LucideIcon
  tone: 'prompt' | 'completion'
}

const toneStyles = {
  prompt: { icon: 'bg-prompt/15 text-prompt', bar: 'bg-prompt' },
  completion: { icon: 'bg-completion/15 text-completion', bar: 'bg-completion' },
}

export function MetricCard({ label, hint, value, icon: Icon, tone }: MetricCardProps) {
  return (
    <div className="relative flex flex-col gap-3 overflow-hidden rounded-xl border bg-card p-4">
      <span aria-hidden="true" className={cn('absolute inset-y-0 left-0 w-0.5', toneStyles[tone].bar)} />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className={cn('flex size-7 items-center justify-center rounded-md', toneStyles[tone].icon)}>
          <Icon className="size-3.5" aria-hidden="true" />
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight">{formatNumber(value)}</span>
        <span className="text-[11px] text-muted-foreground">{hint}</span>
      </div>
    </div>
  )
}
