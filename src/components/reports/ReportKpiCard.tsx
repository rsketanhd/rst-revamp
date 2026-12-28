import { MetricCard } from '../ui'

export type ReportKpiCardProps = {
  label: string
  value: string
  className?: string
}

/**
 * Compact KPI tile used on report detail screens.
 */
export function ReportKpiCard({ label, value, className }: ReportKpiCardProps) {
  return <MetricCard label={label} value={value} className={className} />
}
