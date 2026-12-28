import type { CandidateDashboardStat } from '../../data/candidateDashboard'
import { MetricCard } from '../ui'

export type CandidateStatCardsProps = {
  stats: CandidateDashboardStat[]
}

/**
 * Four summary tiles across the top of the candidate dashboard.
 */
export function CandidateStatCards({ stats }: CandidateStatCardsProps) {
  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <MetricCard key={stat.id} label={stat.label} value={stat.value} hint={stat.hint} />
      ))}
    </section>
  )
}
