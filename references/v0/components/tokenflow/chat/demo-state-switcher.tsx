import { FlaskConical } from 'lucide-react'
import { cn } from '@/lib/utils'

export type DemoState = 'empty' | 'active' | 'loading' | 'error'

const OPTIONS: { value: DemoState; label: string }[] = [
  { value: 'empty', label: 'Vacía' },
  { value: 'active', label: 'Activa' },
  { value: 'loading', label: 'Generando' },
  { value: 'error', label: 'Error' },
]

interface DemoStateSwitcherProps {
  value: DemoState | null
  onChange: (state: DemoState) => void
}

export function DemoStateSwitcher({ value, onChange }: DemoStateSwitcherProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto">
      <span className="flex shrink-0 items-center gap-1.5 rounded-md border border-chart-5/40 bg-chart-5/10 px-2 py-1 text-[11px] font-medium text-chart-5">
        <FlaskConical className="size-3" aria-hidden="true" />
        Datos de demostración
      </span>
      <div role="group" aria-label="Estado de demostración" className="flex shrink-0 rounded-md border bg-surface p-0.5">
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              'rounded px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground',
              value === option.value && 'bg-card text-foreground shadow-sm',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
