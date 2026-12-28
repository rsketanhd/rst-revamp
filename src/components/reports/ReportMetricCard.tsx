import { HelpCircle } from 'lucide-react'
import { MetricCard, Tooltip } from '../ui'

export type ReportMetricCardProps = {
  label: string
  value: string
  description?: string
  /** Optional "?" tooltip explaining how the metric is calculated */
  help?: string
  className?: string
}

/**
 * Report KPI card with optional supporting description under the value.
 */
export function ReportMetricCard({
  label,
  value,
  description,
  help,
  className,
}: ReportMetricCardProps) {
  return (
    <MetricCard
      label={label}
      value={value}
      hint={description}
      className={className}
      action={
        help ? (
          <Tooltip content={help} side="bottom" align="end" maxWidth={240}>
            <button
              type="button"
              aria-label={`How ${label.toLowerCase()} is calculated`}
              className="-mr-1 -mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[var(--sx-neutral-500)] transition-colors hover:text-[var(--sx-neutral-900)]"
            >
              <HelpCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </Tooltip>
        ) : null
      }
    />
  )
}
