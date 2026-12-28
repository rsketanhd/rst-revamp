import { useEffect, useRef, useState } from 'react'
import {
  Filter,
  Mic,
  MoreVertical,
  SendHorizontal,
} from 'lucide-react'
import { cn } from '../../lib/cn'
import type { ChatMessage } from '../../data/discovery'
import { FilterCtaButton } from '../ui/FilterCtaButton'

export type DiscoveryChatPanelProps = {
  title: string
  messages: ChatMessage[]
  onSend: (text: string) => void
  onOpenFilters: () => void
  /** Applied list-filter count shown on the Filters CTA. */
  filterCount?: number
}

const MAX_CHARS = 200

/**
 * Left chat / refinement panel for Candidate Discovery results.
 */
export function DiscoveryChatPanel({
  title,
  messages,
  onSend,
  onOpenFilters,
  filterCount = 0,
}: DiscoveryChatPanelProps) {
  const [draft, setDraft] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = listRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [messages])

  function handleSend() {
    const text = draft.trim()
    if (!text) return
    onSend(text)
    setDraft('')
  }

  return (
    <aside className="flex h-full min-h-0 w-full flex-col border-r border-[var(--sx-neutral-100)] bg-white lg:max-w-[22rem] lg:shrink-0 xl:max-w-[24rem]">
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--sx-neutral-100)] px-4 py-3">
        <p className="min-w-0 truncate text-sm font-semibold text-[var(--sx-neutral-900)]">
          {title}
        </p>
        <button
          type="button"
          aria-label="Chat options"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-[var(--sx-neutral-600)] hover:bg-[var(--sx-neutral-50)]"
        >
          <MoreVertical className="size-4" strokeWidth={2} />
        </button>
      </header>

      <div
        ref={listRef}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              'rounded-xl px-3.5 py-2.5 text-sm leading-relaxed',
              message.role === 'user'
                ? 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-900)]'
                : 'border border-[var(--sx-neutral-100)] bg-white text-[var(--sx-neutral-700)]',
            )}
          >
            {message.content}
          </div>
        ))}
      </div>

      <div className="shrink-0 border-t border-[var(--sx-neutral-100)] p-3">
        <div className="rounded-xl border border-[var(--sx-neutral-200)] bg-white">
          <textarea
            value={draft}
            maxLength={MAX_CHARS}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            rows={3}
            placeholder="Type or speak"
            className="w-full resize-none border-0 bg-transparent px-3 pt-3 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-600)]"
          />
          <div className="flex items-center justify-between px-2.5 pb-2.5">
            <div className="flex items-center gap-2 text-[var(--sx-neutral-600)]">
              <button
                type="button"
                aria-label="Voice input"
                className="inline-flex size-8 items-center justify-center rounded-md hover:bg-[var(--sx-neutral-50)] hover:text-[var(--sx-neutral-900)]"
              >
                <Mic className="size-4" strokeWidth={1.75} />
              </button>
              <span className="text-[11px] tabular-nums">
                {draft.length}/{MAX_CHARS}
              </span>
            </div>
            <button
              type="button"
              onClick={handleSend}
              disabled={!draft.trim()}
              aria-label="Send message"
              className="inline-flex size-8 items-center justify-center rounded-md text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-neutral-50)] disabled:opacity-40"
            >
              <SendHorizontal className="size-4" strokeWidth={2} />
            </button>
          </div>
        </div>

        <FilterCtaButton
          label="Filters"
          count={filterCount}
          onClick={onOpenFilters}
          icon={<Filter className="size-4" strokeWidth={2} aria-hidden="true" />}
          className={cn(
            'mt-3 !h-10 !border-transparent !bg-[var(--sx-action)] !font-semibold !text-white !shadow-none hover:!bg-[var(--sx-action-hover)]',
            filterCount > 0 &&
              '[&>span:last-child]:!bg-white [&>span:last-child]:!text-[var(--sx-neutral-900)]',
          )}
        />
      </div>
    </aside>
  )
}
