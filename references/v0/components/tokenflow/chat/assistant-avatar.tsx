import { Sparkles } from 'lucide-react'

export function AssistantAvatar() {
  return (
    <div
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-prompt to-completion text-primary-foreground"
    >
      <Sparkles className="size-4" />
    </div>
  )
}
