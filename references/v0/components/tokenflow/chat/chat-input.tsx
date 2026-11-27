'use client'

import { ArrowUp, Zap } from 'lucide-react'
import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface ChatInputProps {
  disabled?: boolean
  onSend: (message: string) => void
}

export function ChatInput({ disabled, onSend }: ChatInputProps) {
  const [value, setValue] = useState('')
  const canSend = !disabled && value.trim().length > 0

  function submit() {
    if (!canSend) return
    onSend(value.trim())
    setValue('')
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    submit()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex items-end gap-2 rounded-2xl border bg-card p-2 transition-colors focus-within:border-primary/60 has-disabled:opacity-70">
        <label htmlFor="chat-message" className="sr-only">
          Mensaje
        </label>
        <Textarea
          id="chat-message"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escribe tu mensaje..."
          disabled={disabled}
          rows={1}
          className="max-h-40 min-h-10 flex-1 resize-none border-0 bg-transparent px-2 py-2 shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!canSend}
          aria-label="Enviar mensaje"
          className="size-10 shrink-0 rounded-xl"
        >
          <ArrowUp className="size-4" aria-hidden="true" />
        </Button>
      </div>
      <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-muted-foreground">
        <span className="hidden sm:inline">
          <kbd className="font-mono">Enter</kbd> para enviar · <kbd className="font-mono">Shift + Enter</kbd> nueva línea
        </span>
        <span className="flex items-center gap-1">
          <Zap className="size-3 text-primary" aria-hidden="true" />
          Impulsado por Groq
        </span>
      </div>
    </form>
  )
}
