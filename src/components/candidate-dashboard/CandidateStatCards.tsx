import { BadgeCheck, Briefcase, CalendarDays, Eye, type LucideIcon } from 'lucide-react'
import type {
  CandidateDashboardStat,
  CandidateDashboardStatId,
} from '../../data/candidateDashboard'

export type CandidateStatCardsProps = {
  stats: CandidateDashboardStat[]
}

/**
 * Four summary tiles across the top of the candidate dashboard.
 */
export function CandidateStatCards({ stats }: CandidateStatCardsProps) {
  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = statIcon(stat.id)
        return (
          <article
            key={stat.id}
            className="rounded-xl border border-[#E8E6F0] bg-white px-4 py-3.5"
          >
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#EEF0FB] text-[#2D2061]">
                <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <p className="min-w-0 text-xs font-medium leading-snug text-[#8B8B9E]">
                {stat.label}
              </p>
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums leading-none text-[#2D2061]">
              {stat.value}
            </p>
            <p className="mt-1.5 truncate text-xs text-[#8B8B9E]">{stat.hint}</p>
          </article>
        )
      })}
    </section>
  )
}

function statIcon(id: CandidateDashboardStatId): LucideIcon {
  switch (id) {
    case 'active-applications':
      return Briefcase
    case 'upcoming-interviews':
      return CalendarDays
    case 'profile-views':
      return Eye
    case 'offers-hired':
      return BadgeCheck
    default: {
      const _exhaustive: never = id
      return _exhaustive
    }
  }
}
