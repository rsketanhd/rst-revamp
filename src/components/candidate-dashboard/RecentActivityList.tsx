import { type LucideIcon, CalendarDays, FileText } from 'lucide-react'
import type {
  CandidateActivityItem,
  CandidateActivityKind,
} from '../../data/candidateDashboard'
import { cn } from '../../lib/cn'

function activityIcon(kind: CandidateActivityKind): LucideIcon {
  switch (kind) {
    case 'interview':
      return CalendarDays
    case 'applied':
    case 'progressed':
    case 'rejected':
      return FileText
    default: {
      const _exhaustive: never = kind
      return _exhaustive
    }
  }
}

export type RecentActivityListProps = {
  items: CandidateActivityItem[]
}

/**
 * Recent pipeline activity on the candidate dashboard.
 */
export function RecentActivityList({ items }: RecentActivityListProps) {
  return (
    <section>
      <h2 className="mb-3 text-base font-bold text-[var(--sx-neutral-900)]">Recent Activity</h2>
      <div className="rounded-xl border border-[var(--sx-neutral-200)] bg-white px-4 py-2 sm:px-5">
        <ul>
          {items.map((item) => {
            const Icon = activityIcon(item.kind)
            return (
              <li
                key={item.id}
                className="flex items-start gap-3 border-b border-[var(--sx-neutral-100)] py-3 last:border-b-0"
              >
                <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--sx-neutral-50)] text-[var(--sx-neutral-900)]">
                  <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p
                    className={cn(
                      'text-sm font-semibold text-[var(--sx-neutral-900)]',
                      item.kind === 'rejected' && 'text-[var(--sx-neutral-600)]',
                    )}
                  >
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--sx-neutral-500)]">
                    {item.detail
                      ? `${item.timeLabel} • ${item.detail}`
                      : item.timeLabel}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
