import { HelpCircle } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Tooltip } from '../ui'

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
    <div
      className={cn(
        'min-w-0 rounded-xl border border-[#E8E6F0] bg-white px-3.5 py-3.5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8B8B9E]">
          {label}
        </p>
        {help ? (
          <Tooltip content={help} side="bottom" align="end" maxWidth={240}>
            <button
              type="button"
              aria-label={`How ${label.toLowerCase()} is calculated`}
              className="-mr-1 -mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[#8B8B9E] transition-colors hover:text-[#2D2061]"
            >
              <HelpCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </Tooltip>
        ) : null}
      </div>
      <p className="mt-1.5 text-xl font-bold tabular-nums text-[#2D2061] sm:text-2xl">
        {value}
      </p>
      {description ? (
        <p className="mt-1 text-[11px] leading-snug text-[#8B8B9E]">
          {description}
        </p>
      ) : null}
    </div>
  )
}
