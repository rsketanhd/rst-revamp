import { X } from 'lucide-react'

export type ActiveFilterChip = {
  id: string
  label: string
  onRemove: () => void
}

/** Names every active search/filter, each with its own remove button. */
export function ActiveFilterChips({
  chips,
  onClearAll,
}: {
  chips: ActiveFilterChip[]
  onClearAll: () => void
}) {
  if (chips.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      <ul aria-label="Active filters" className="contents">
        {chips.map((chip) => (
          <li
            key={chip.id}
            className="inline-flex max-w-full items-center gap-1 rounded-full bg-[var(--sx-neutral-100)] py-1 pl-3 pr-1.5 text-xs font-medium text-[var(--sx-neutral-900)]"
          >
            <span className="truncate">{chip.label}</span>
            <button
              type="button"
              onClick={chip.onRemove}
              aria-label={`Remove ${chip.label}`}
              className="inline-flex size-5 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--sx-neutral-300)]"
            >
              <X className="size-3" strokeWidth={2.25} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onClearAll}
        className="px-1 text-xs font-semibold text-[var(--sx-neutral-900)] underline-offset-2 hover:underline"
      >
        Clear all
      </button>
    </div>
  )
}
