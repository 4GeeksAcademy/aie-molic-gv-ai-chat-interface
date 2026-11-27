'use client'

import { BarChart3, PanelRightClose, PanelRightOpen } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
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
import { createDemoReply, DEMO_CONVERSATION } from '@/lib/tokenflow/demo-data'
import { computeSessionStats } from '@/lib/tokenflow/stats'
import type { ChatMessage, ChatStatus } from '@/lib/tokenflow/types'
import { ChatPanel } from './chat/chat-panel'
import type { DemoState } from './chat/demo-state-switcher'
import { AppHeader } from './header/app-header'
import { StatsPanel } from './stats/stats-panel'

const SIMULATED_LATENCY_MS = 1400

export function TokenFlowApp() {
  const [messages, setMessages] = useState<ChatMessage[]>(DEMO_CONVERSATION)
  const [status, setStatus] = useState<ChatStatus>('idle')
  const [demoState, setDemoState] = useState<DemoState | null>('active')
  const [panelOpen, setPanelOpen] = useState(true)
  const replyCount = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const stats = useMemo(() => computeSessionStats(messages), [messages])

  useEffect(() => () => cancelPending(), [])

  function cancelPending() {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }

  function simulateReply(history: ChatMessage[]) {
    cancelPending()
    setStatus('loading')
    timer.current = setTimeout(() => {
      const reply = createDemoReply(history, replyCount.current++)
      setMessages((prev) => [...prev, reply])
      setStatus('idle')
    }, SIMULATED_LATENCY_MS)
  }

  function handleSend(content: string) {
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    }
    const history = [...messages, userMessage]
    setMessages(history)
    setDemoState(null)
    simulateReply(history)
  }

  function handleClear() {
    cancelPending()
    setMessages([])
    setStatus('idle')
    setDemoState('empty')
  }

  function handleDemoState(state: DemoState) {
    cancelPending()
    setDemoState(state)
    if (state === 'empty') {
      setMessages([])
      setStatus('idle')
      return
    }
    setMessages(DEMO_CONVERSATION)
    if (state === 'active') setStatus('idle')
    if (state === 'error') setStatus('error')
    if (state === 'loading') {
      setMessages([
        ...DEMO_CONVERSATION,
        {
          id: 'demo-pending',
          role: 'user',
          content: '¿Qué diferencia hay entre tokens de entrada y de salida?',
          createdAt: '2026-11-27T10:05:00.000Z',
        },
      ])
      setStatus('loading')
    }
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <AppHeader
        connection={status === 'error' ? 'error' : 'connected'}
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
          demoState={demoState}
          onDemoStateChange={handleDemoState}
          onSend={handleSend}
          onRetry={() => simulateReply(messages)}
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