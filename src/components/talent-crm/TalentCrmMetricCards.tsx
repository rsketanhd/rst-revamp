import { cn } from '../../lib/cn'
import {
  formatTalentMetric,
  type TalentCrmMetric,
} from '../../data/talentCrm'
import { MetricCard } from '../ui'

export type TalentCrmMetricCardsProps = {
  metrics: TalentCrmMetric[]
  className?: string
}

/**
 * Top KPI strip for Talent CRM — label, value, and month-over-month trend.
 */
export function TalentCrmMetricCards({
  metrics,
  className,
}: TalentCrmMetricCardsProps) {
  return (
    <section
      className={cn(
        'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5',
        className,
      )}
    >
      {metrics.map((metric) => (
        <TrendMetricCard key={metric.id} metric={metric} />
      ))}
    </section>
  )
}

function TrendMetricCard({ metric }: { metric: TalentCrmMetric }) {
  const isUp = metric.change >= 0
  return (
    <MetricCard
      label={metric.label}
      value={`${formatTalentMetric(metric.value)}${metric.valueSuffix ?? ''}`}
      hint={
        <span
          className={cn(
            'font-medium tabular-nums',
            isUp ? 'text-[var(--sx-success-500)]' : 'text-[var(--sx-danger-500)]',
          )}
        >
          {`${isUp ? '+' : '−'}${Math.abs(metric.change)}${metric.changeSuffix ?? ''} ${metric.changeLabel}`}
        </span>
      }
    />
  )
}
