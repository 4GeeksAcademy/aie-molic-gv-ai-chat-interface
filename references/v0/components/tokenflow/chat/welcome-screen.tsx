import { BarChart3, Code2, GraduationCap, Lightbulb, Sparkles, type LucideIcon } from 'lucide-react'

export interface Suggestion {
  title: string
  description: string
  prompt: string
  icon: LucideIcon
}

export const SUGGESTIONS: Suggestion[] = [
  {
    title: 'Aprender un concepto',
    description: 'Explícame qué es la ventana de contexto',
    prompt: 'Explícame qué es la ventana de contexto de un modelo de lenguaje.',
    icon: GraduationCap,
  },
  {
    title: 'Resolver un problema de programación',
    description: 'Depura una función en TypeScript',
    prompt: 'Ayúdame a depurar una función en TypeScript que devuelve undefined.',
    icon: Code2,
  },
  {
    title: 'Generar nuevas ideas',
    description: 'Propón funcionalidades para una app',
    prompt: 'Propón cinco ideas de funcionalidades para una app de productividad.',
    icon: Lightbulb,
  },
  {
    title: 'Analizar información',
    description: 'Resume y extrae conclusiones de datos',
    prompt: 'Analiza estos datos de ventas y extrae las tres conclusiones principales.',
    icon: BarChart3,
  },
]

export function WelcomeScreen({ onSelect }: { onSelect: (prompt: string) => void }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-8 px-2 py-10 text-center">
      <div className="flex flex-col items-center gap-4">
        <div className="flex size-14 items-center justify-center rounded-2xl border bg-card">
          <div className="flex size-10 items-center justify-center rounded-xl bg-linear-to-br from-prompt to-completion text-primary-foreground">
            <Sparkles className="size-5" aria-hidden="true" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">
            ¿En qué puedo ayudarte hoy?
          </h2>
          <p className="mx-auto max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
            Conversa con un modelo de IA real y descubre cómo se utilizan los tokens en cada interacción.
          </p>
        </div>
      </div>

      <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {SUGGESTIONS.map(({ title, description, prompt, icon: Icon }) => (
          <li key={title}>
            <button
              type="button"
              onClick={() => onSelect(prompt)}
              className="group flex h-full w-full items-start gap-3 rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/50 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-surface text-primary">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-foreground">{title}</span>
                <span className="text-xs text-muted-foreground">{description}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
