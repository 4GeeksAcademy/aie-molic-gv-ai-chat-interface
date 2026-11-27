'use client'

import { BarChart3, PanelRightClose, PanelRightOpen } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { ChatError, sendChatMessage } from '@/lib/tokenflow/api'
import { computeSessionStats } from '@/lib/tokenflow/stats'
import type { ChatMessage, ChatStatus, ConnectionStatus } from '@/lib/tokenflow/types'
import { ChatPanel } from './chat/chat-panel'
import { AppHeader } from './header/app-header'
import { StatsPanel } from './stats/stats-panel'

function hasRealMessages(messages: ChatMessage[]): boolean {
  return messages.some((m) => m.role === 'assistant' && m.usage !== undefined)
}

export function TokenFlowApp() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [status, setStatus] = useState<ChatStatus>('idle')
  const [lastErrorCode, setLastErrorCode] = useState<string | null>(null)
  const [panelOpen, setPanelOpen] = useState(true)
  const isFetching = useRef(false)

  const stats = useMemo(() => computeSessionStats(messages), [messages])
  const connection: ConnectionStatus =
    status === 'loading'
      ? 'connecting'
      : status === 'error' && lastErrorCode === 'NETWORK_ERROR'
        ? 'error'
        : hasRealMessages(messages)
          ? 'connected'
          : 'unverified'

  async function fetchReply(history: ChatMessage[]) {
    if (isFetching.current) return
    isFetching.current = true
    setStatus('loading')

    const startTime = performance.now()

    try {
      const result = await sendChatMessage(
        history.map(({ role, content }) => ({ role, content })),
      )
      const responseTimeMs = Math.round(performance.now() - startTime)

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: result.content,
        createdAt: new Date().toISOString(),
        usage: result.usage,
        responseTimeMs,
        model: result.model,
      }

      setMessages((prev) => [...prev, assistantMessage])
      setStatus('idle')
      setLastErrorCode(null)
    } catch (err) {
      const code = err instanceof ChatError ? err.code : 'NETWORK_ERROR'
      setLastErrorCode(code)
      setStatus('error')
    } finally {
      isFetching.current = false
    }
  }

  function handleSend(content: string) {
    if (isFetching.current) return

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    }
    const history = [...messages, userMessage]
    setMessages(history)
    fetchReply(history)
  }

  function handleRetry() {
    if (isFetching.current || messages.length === 0) return
    setStatus('loading')
    fetchReply(messages)
  }

  function handleClear() {
    setMessages([])
    setStatus('idle')
    setLastErrorCode(null)
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <AppHeader
        connection={connection}
        actions={
          <>
            <Sheet>
              <SheetTrigger
                render={
                  <Button variant="outline" size="sm" className="md:hidden" />
                }
              >
                <BarChart3 aria-hidden="true" />
                <span className="sr-only">Ver estadísticas</span>
              </SheetTrigger>
              <SheetContent side="right" className="w-full overflow-y-auto p-0 sm:max-w-sm">
                <SheetHeader className="sr-only">
                  <SheetTitle>Estadísticas de sesión</SheetTitle>
                  <SheetDescription>
                    Monitorización del consumo de la API en tiempo real
                  </SheetDescription>
                </SheetHeader>
                <div className="p-5 pt-12">
                  <StatsPanel stats={stats} />
                </div>
              </SheetContent>
            </Sheet>
            <Button
              variant="outline"
              size="icon"
              className="hidden md:inline-flex"
              aria-label={
                panelOpen
                  ? 'Plegar panel de estadísticas'
                  : 'Mostrar panel de estadísticas'
              }
              aria-expanded={panelOpen}
              aria-controls="stats-panel"
              onClick={() => setPanelOpen((open) => !open)}
            >
              {panelOpen ? (
                <PanelRightClose aria-hidden="true" />
              ) : (
                <PanelRightOpen aria-hidden="true" />
              )}
            </Button>
          </>
        }
      />

      <main className="flex min-h-0 flex-1">
        <ChatPanel
          messages={messages}
          status={status}
          onSend={handleSend}
          onRetry={handleRetry}
          onClear={handleClear}
        />

        <aside
          id="stats-panel"
          aria-label="Estadísticas de sesión"
          className={cn(
            'hidden min-h-0 shrink-0 overflow-y-auto border-l bg-sidebar',
            panelOpen && 'md:block md:w-80 lg:w-[30%] lg:max-w-md',
          )}
        >
          <div className="p-5">
            <StatsPanel stats={stats} />
          </div>
        </aside>
      </main>
    </div>
  )
}