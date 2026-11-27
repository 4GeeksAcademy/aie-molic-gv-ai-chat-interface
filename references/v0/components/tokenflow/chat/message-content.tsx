import { Fragment, type ReactNode } from 'react'

type Block =
  | { type: 'paragraph'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'code'; language: string; code: string }

function parseBlocks(source: string): Block[] {
  const blocks: Block[] = []
  const segments = source.split(/```/)

  segments.forEach((segment, index) => {
    if (index % 2 === 1) {
      const newline = segment.indexOf('\n')
      const language = newline === -1 ? '' : segment.slice(0, newline).trim()
      const code = (newline === -1 ? segment : segment.slice(newline + 1)).replace(/\n$/, '')
      blocks.push({ type: 'code', language, code })
      return
    }

    segment
      .split(/\n{2,}/)
      .map((chunk) => chunk.trim())
      .filter(Boolean)
      .forEach((chunk) => {
        const lines = chunk.split('\n')
        if (lines.every((l) => /^[-*]\s+/.test(l))) {
          blocks.push({ type: 'ul', items: lines.map((l) => l.replace(/^[-*]\s+/, '')) })
        } else if (lines.every((l) => /^\d+\.\s+/.test(l))) {
          blocks.push({ type: 'ol', items: lines.map((l) => l.replace(/^\d+\.\s+/, '')) })
        } else {
          blocks.push({ type: 'paragraph', text: chunk })
        }
      })
  })

  return blocks
}

function renderInline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-primary">
          {part.slice(1, -1)}
        </code>
      )
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return <Fragment key={i}>{part}</Fragment>
  })
}

export function MessageContent({ content }: { content: string }) {
  const blocks = parseBlocks(content)

  return (
    <div className="flex flex-col gap-3 text-sm leading-relaxed">
      {blocks.map((block, i) => {
        if (block.type === 'paragraph') {
          return <p key={i} className="text-pretty">{renderInline(block.text)}</p>
        }
        if (block.type === 'code') {
          return (
            <div key={i} className="overflow-hidden rounded-lg border bg-background/60">
              <div className="flex items-center justify-between border-b px-3 py-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {block.language || 'código'}
                </span>
              </div>
              <pre className="overflow-x-auto p-3 font-mono text-[13px] leading-relaxed">
                <code>{block.code}</code>
              </pre>
            </div>
          )
        }
        const ListTag = block.type === 'ul' ? 'ul' : 'ol'
        return (
          <ListTag
            key={i}
            className={
              block.type === 'ul'
                ? 'flex list-disc flex-col gap-1.5 pl-5 marker:text-primary'
                : 'flex list-decimal flex-col gap-1.5 pl-5 marker:font-mono marker:text-primary'
            }
          >
            {block.items.map((item, j) => (
              <li key={j}>{renderInline(item)}</li>
            ))}
          </ListTag>
        )
      })}
    </div>
  )
}
