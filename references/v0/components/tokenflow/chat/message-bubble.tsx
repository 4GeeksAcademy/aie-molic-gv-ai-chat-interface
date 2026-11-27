import { User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatNumber, formatTime } from '@/lib/tokenflow/stats'
import type { ChatMessage } from '@/lib/tokenflow/types'
import { AssistantAvatar } from './assistant-avatar'
import { MessageContent } from './message-content'

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'

  return (
    <article
      aria-label={isUser ? 'Mensaje del usuario' : 'Respuesta del asistente'}
      className={cn('flex w-full gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      {isUser ? (
        <div
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full border bg-secondary text-secondary-foreground"
        >
          <User className="size-4" />
        </div>
      ) : (
        <AssistantAvatar />
      )}

      <div className={cn('flex min-w-0 max-w-[85%] flex-col gap-1.5 md:max-w-[75%]', isUser && 'items-end')}>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{isUser ? 'Tú' : 'TokenFlow AI'}</span>
          <time dateTime={message.createdAt} suppressHydrationWarning>
            {formatTime(message.createdAt)}
          </time>
        </div>

        <div
          className={cn(
            'min-w-0 rounded-2xl px-4 py-3',
            isUser
              ? 'rounded-tr-sm bg-primary text-primary-foreground'
              : 'rounded-tl-sm border bg-card text-card-foreground',
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap text-pretty text-sm leading-relaxed">{message.content}</p>
          ) : (
            <MessageContent content={message.content} />
          )}
        </div>

        {message.usage && (
          <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
            <span>
              <span className="text-prompt">↑</span> {formatNumber(message.usage.promptTokens)}
            </span>
            <span>
              <span className="text-completion">↓</span> {formatNumber(message.usage.completionTokens)}
            </span>
            <span>{formatNumber(message.usage.totalTokens)} tokens</span>
          </div>
        )}
      </div>
    </article>
  )
}
