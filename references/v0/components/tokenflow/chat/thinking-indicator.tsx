import { AssistantAvatar } from './assistant-avatar'

export function ThinkingIndicator() {
  return (
    <div role="status" aria-live="polite" className="flex items-start gap-3">
      <AssistantAvatar />
      <div className="flex items-center gap-3 rounded-2xl rounded-tl-sm border bg-card px-4 py-3">
        <span className="flex items-center gap-1" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="thinking-dot size-1.5 rounded-full bg-primary"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </span>
        <span className="text-sm text-muted-foreground">Pensando...</span>
      </div>
    </div>
  )
}
