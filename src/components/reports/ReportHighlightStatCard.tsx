import { cn } from '../../lib/cn'
import { MetricCard } from '../ui'
import type { ReportHighlightStat as HighlightStat } from '../../data/jobStatisticsOverview'

export type ReportHighlightStatCardProps = {
  stat: HighlightStat
  className?: string
}

/**
 * Highlight stat tile for report chart summaries.
 */
export function ReportHighlightStatCard({
  stat,
  className,
}: ReportHighlightStatCardProps) {
  return <MetricCard label={stat.label} value={stat.value} className={className} />
}

export type ReportHighlightStatRowProps = {
  items: HighlightStat[]
  className?: string
}

export function ReportHighlightStatRow({
  items,
  className,
}: ReportHighlightStatRowProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-3 sm:grid-cols-2',
        items.length <= 4
          ? 'xl:grid-cols-4'
          : items.length <= 5
            ? 'xl:grid-cols-5'
            : items.length <= 6
              ? 'xl:grid-cols-6'
              : 'xl:grid-cols-7',
        className,
      )}
    >
      {items.map((stat) => (
        <ReportHighlightStatCard key={stat.id} stat={stat} />
      ))}
    </div>
  )
}
