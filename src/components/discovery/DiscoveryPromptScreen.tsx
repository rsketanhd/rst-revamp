import { Check, ChevronDown, ArrowRight } from 'lucide-react'
import { cn } from '../../lib/cn'
import {
  describePromptCriteria,
  DISCOVERY_SOURCE_OPTIONS,
  PROMPT_FILTERS,
  type DiscoverySource,
  type PromptFilterId,
  type SavedSearch,
  type AiSuggestion,
} from '../../data/discovery'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const SAVED_SEARCHES_PREVIEW = 3

export type DiscoveryPromptScreenProps = {
  prompt: string
  onPromptChange: (value: string) => void
  /** Green chips — typically derived from detectPromptCriteria(prompt) */
  promptFilters: Record<PromptFilterId, boolean>
  onToggleFilter: (id: PromptFilterId) => void
  sourcing: DiscoverySource
  onSourcingChange: (value: DiscoverySource) => void
  onSearch: () => void
  onUsePrompt: (prompt: string) => void
  savedSearches: SavedSearch[]
  suggestions: AiSuggestion[]
}

/**
 * Initial Candidate Discovery prompt screen (search box, chips, saved + AI cards).
 */
export function DiscoveryPromptScreen({
  prompt,
  onPromptChange,
  promptFilters,
  onToggleFilter,
  sourcing,
  onSourcingChange,
  onSearch,
  onUsePrompt,
  savedSearches,
  suggestions,
}: DiscoveryPromptScreenProps) {
  const [showAllSaved, setShowAllSaved] = useState(false)
  const visibleSaved = showAllSaved
    ? savedSearches
    : savedSearches.slice(0, SAVED_SEARCHES_PREVIEW)
  const hasMoreSaved = savedSearches.length > SAVED_SEARCHES_PREVIEW

  return (
    <div className="flex w-full max-w-none flex-col gap-10 px-2 pb-8 pt-4 sm:px-3 sm:pt-8">
      <header className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--sx-neutral-900)] sm:text-3xl">
          Who do you want to hire?
        </h1>
        <p className="mt-2 text-sm text-[var(--sx-neutral-600)] sm:text-base">
          Describe a role to find matching people. To look up someone already
          in your database, use{' '}
          <Link
            to="/candidates"
            className="font-medium text-[var(--sx-neutral-900)] underline underline-offset-2"
          >
            Candidates
          </Link>
          .
        </p>
      </header>

      <DiscoveryPromptBox
        prompt={prompt}
        onPromptChange={onPromptChange}
        promptFilters={promptFilters}
        onToggleFilter={onToggleFilter}
        sourcing={sourcing}
        onSourcingChange={onSourcingChange}
        onSearch={onSearch}
      />

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[var(--sx-neutral-900)]">Saved Searches</h2>
          {hasMoreSaved ? (
            <button
              type="button"
              onClick={() => setShowAllSaved((open) => !open)}
              className="text-sm font-semibold text-[var(--sx-danger-500)] transition-colors hover:text-[var(--sx-danger-500)]"
            >
              {showAllSaved ? 'Show Less' : 'Show All'}
            </button>
          ) : null}
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visibleSaved.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onUsePrompt(item.prompt)}
              className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 text-left shadow-[0_1px_2px_rgba(22,22,22,0.03)] transition-colors hover:border-[var(--sx-neutral-300)] hover:bg-[var(--sx-neutral-50)]"
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-[var(--sx-neutral-900)]">{item.title}</p>
                <span className="shrink-0 text-xs text-[var(--sx-neutral-600)]">{item.date}</span>
              </div>
              <p className="line-clamp-3 text-xs leading-relaxed text-[var(--sx-neutral-600)]">
                {item.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-base font-bold text-[var(--sx-neutral-900)]">AI Suggestions</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {suggestions.slice(0, 3).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onUsePrompt(item.prompt)}
              className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 text-left transition-colors hover:border-[var(--sx-neutral-300)] hover:bg-[var(--sx-primary-50)]"
            >
              <p className="mb-2 text-sm font-bold text-[var(--sx-neutral-900)]">{item.title}</p>
              <p className="line-clamp-3 text-xs leading-relaxed text-[var(--sx-neutral-600)]">
                {item.description}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

function DiscoveryPromptBox({
  prompt,
  onPromptChange,
  promptFilters,
  onToggleFilter,
  sourcing,
  onSourcingChange,
  onSearch,
}: {
  prompt: string
  onPromptChange: (value: string) => void
  promptFilters: Record<PromptFilterId, boolean>
  onToggleFilter: (id: PromptFilterId) => void
  sourcing: DiscoverySource
  onSourcingChange: (value: DiscoverySource) => void
  onSearch: () => void
}) {
  const [sourceOpen, setSourceOpen] = useState(false)
  const recognised = describePromptCriteria(prompt)
  const sourceRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onDocClick(event: MouseEvent) {
      if (!sourceRef.current?.contains(event.target as Node)) {
        setSourceOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--sx-neutral-200)] bg-white shadow-[0_4px_24px_rgba(22,22,22,0.06)]">
      <textarea
        value={prompt}
        onChange={(e) => onPromptChange(e.target.value)}
        rows={5}
        placeholder="Describe the candidates you want to find…"
        className="w-full resize-none border-0 bg-transparent px-5 pt-5 text-sm leading-relaxed text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-600)]"
      />

      <div className="flex flex-col gap-3 border-t border-[var(--sx-neutral-100)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {PROMPT_FILTERS.map((filter) => {
            const active = promptFilters[filter.id]
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => onToggleFilter(filter.id)}
                className={cn(
                  'inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors',
                  active
                    ? 'border-[var(--sx-success-200)] bg-[var(--sx-success-50)] text-[var(--sx-success-600)]'
                    : 'border-[var(--sx-neutral-200)] bg-white text-[var(--sx-neutral-600)] hover:bg-[var(--sx-neutral-50)]',
                )}
              >
                {active ? (
                  <Check className="size-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                ) : (
                  <span
                    className="size-3.5 rounded-full border border-[var(--sx-neutral-300)]"
                    aria-hidden="true"
                  />
                )}
                <span className="min-w-0 truncate">
                  {filter.label}
                  {active && recognised[filter.id]
                    ? `: ${recognised[filter.id]}`
                    : null}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <div ref={sourceRef} className="relative">
            <button
              type="button"
              onClick={() => setSourceOpen((open) => !open)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--sx-neutral-200)] bg-white px-3 text-xs font-medium text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-neutral-50)]"
              aria-expanded={sourceOpen}
            >
              <span className="text-[var(--sx-neutral-600)]">Sourcing :</span>
              <span className="max-w-[9rem] truncate font-semibold">{sourcing}</span>
              <ChevronDown className="size-3.5 text-[var(--sx-neutral-600)]" aria-hidden="true" />
            </button>
            {sourceOpen ? (
              <ul
                className="absolute bottom-full right-0 z-20 mb-1 min-w-[12rem] overflow-hidden rounded-lg border border-[var(--sx-neutral-200)] bg-white py-1 shadow-lg"
                role="listbox"
              >
                {DISCOVERY_SOURCE_OPTIONS.map((option) => (
                  <li key={option}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={option === sourcing}
                      onClick={() => {
                        onSourcingChange(option)
                        setSourceOpen(false)
                      }}
                      className={cn(
                        'flex w-full px-3 py-2 text-left text-sm transition-colors',
                        option === sourcing
                          ? 'bg-[var(--sx-neutral-50)] font-semibold text-[var(--sx-neutral-900)]'
                          : 'text-[var(--sx-neutral-700)] hover:bg-[var(--sx-neutral-50)]',
                      )}
                    >
                      {option}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onSearch}
            disabled={!prompt.trim()}
            aria-label="Search candidates"
            className="inline-flex size-10 items-center justify-center rounded-lg bg-[var(--sx-action)] text-white transition-colors hover:bg-[var(--sx-action-hover)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowRight className="size-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
      {sourcing === 'RS Plus' ? (
        <p
          role="status"
          className="border-t border-[var(--sx-warning-200)] bg-[var(--sx-warning-50)] px-5 py-2.5 text-xs font-medium text-[var(--sx-warning-700)] sm:text-right"
        >
          RS Plus is a paid source: each profile returned uses 1 sourcing credit.
        </p>
      ) : null}
    </div>
  )
}
