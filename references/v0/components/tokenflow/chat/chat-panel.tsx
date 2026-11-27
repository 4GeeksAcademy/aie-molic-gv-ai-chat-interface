'use client'

import { useEffect, useRef } from 'react'
import type { ChatMessage, ChatStatus } from '@/lib/tokenflow/types'
import { ChatError } from './chat-error'
import { ChatInput } from './chat-input'
import { ClearChatDialog } from './clear-chat-dialog'
import { DemoStateSwitcher, type DemoState } from './demo-state-switcher'
import { MessageBubble } from './message-bubble'
import { ThinkingIndicator } from './thinking-indicator'
import { WelcomeScreen } from './welcome-screen'

interface ChatPanelProps {
  messages: ChatMessage[]
  status: ChatStatus
  demoState: DemoState | null
  onDemoStateChange: (state: DemoState) => void
  onSend: (message: string) => void
  onRetry: () => void
  onClear: () => void
}

export function ChatPanel({
  messages,
  status,
  demoState,
  onDemoStateChange,
  onSend,
  onRetry,
  onClear,
}: ChatPanelProps) {
  const endRef = useRef<HTMLDivElement>(null)
  const isEmpty = messages.length === 0 && status === 'idle'

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, status])

  return (
    <section aria-label="Conversación" className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2.5 md:px-6">
        <DemoStateSwitcher value={demoState} onChange={onDemoStateChange} />
        <ClearChatDialog disabled={messages.length === 0 || status === 'loading'} onConfirm={onClear} />
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {isEmpty ? (
          <WelcomeScreen onSelect={onSend} />
        ) : (
          <div
            role="log"
            aria-live="polite"
            className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 md:px-6"
          >
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {status === 'loading' && <ThinkingIndicator />}
            {status === 'error' && <ChatError onRetry={onRetry} />}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <div className="shrink-0 border-t bg-background/80 px-4 py-3 backdrop-blur md:px-6">
        <div className="mx-auto w-full max-w-3xl">
          <ChatInput disabled={status === 'loading'} onSend={onSend} />
        </div>
      </div>
    </section>
  )
}
