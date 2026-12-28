import { useState, type ReactNode } from 'react'
import { ChevronDown, Pencil, Plus } from 'lucide-react'
import { cn } from '../../lib/cn'

export type ProfileSectionProps = {
  title: string
  children: ReactNode
  defaultOpen?: boolean
  onAdd?: () => void
  addLabel?: string
  /** Shown only while the section is expanded. */
  onEdit?: () => void
  editLabel?: string
}

export function ProfileSection({
  title,
  children,
  defaultOpen = false,
  onAdd,
  addLabel = 'Add',
  onEdit,
  editLabel = `Edit ${title}`,
}: ProfileSectionProps) {
  const [open, setOpen] = useState(defaultOpen)

  function toggle() {
    setOpen((current) => !current)
  }

  return (
    <section className="overflow-hidden rounded-lg border border-[var(--sx-neutral-200)] bg-white">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <h3 className="min-w-0 flex-1">
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            className="w-full text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sx-neutral-500)] transition-colors hover:text-[var(--sx-neutral-900)]"
          >
            {title}
          </button>
        </h3>
        <div className="flex items-center gap-0.5">
          {onAdd ? (
            <button
              type="button"
              onClick={onAdd}
              aria-label={addLabel}
              className="inline-flex size-7 items-center justify-center rounded-md text-[var(--sx-neutral-600)] transition-colors hover:bg-[var(--sx-neutral-100)] hover:text-[var(--sx-neutral-900)]"
            >
              <Plus className="size-4" strokeWidth={2} aria-hidden="true" />
            </button>
          ) : null}
          {open && onEdit ? (
            <button
              type="button"
              onClick={onEdit}
              aria-label={editLabel}
              className="inline-flex size-7 items-center justify-center rounded-md text-[var(--sx-neutral-600)] transition-colors hover:bg-[var(--sx-neutral-100)] hover:text-[var(--sx-neutral-900)]"
            >
              <Pencil className="size-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-label={open ? `Collapse ${title}` : `Expand ${title}`}
            className="inline-flex size-7 items-center justify-center rounded-md text-[var(--sx-neutral-600)] transition-colors hover:bg-[var(--sx-neutral-100)] hover:text-[var(--sx-neutral-900)]"
          >
            <ChevronDown
              className={cn(
                'size-4 transition-transform',
                open ? 'rotate-0' : '-rotate-90',
              )}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
      {open ? (
        <div className="border-t border-[var(--sx-neutral-100)] px-4 py-4">{children}</div>
      ) : null}
    </section>
  )
}
