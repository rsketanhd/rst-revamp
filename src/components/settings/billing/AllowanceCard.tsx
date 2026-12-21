import { cn } from '../../../lib/cn'
import { formatNumber, type Allowance } from '../../../data/billing'
import { ProgressTrack } from './shared'

/** One limited plan allowance; turns red once it is exceeded. */
export function AllowanceCard({ allowance }: { allowance: Allowance }) {
  const { label, used, limit, extra } = allowance
  if (limit == null) return null
  const over = used - limit
  return (
    <div className="rounded-lg border border-[#E4E1EE] bg-white p-3.5">
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="text-sm font-semibold text-[#1A1A2E]">{label}</h4>
        <span className="shrink-0 text-sm tabular-nums text-[#1A1A2E]">
          {formatNumber(used)} of {formatNumber(limit)}
        </span>
      </div>
      <ProgressTrack className="mt-2.5" label={label} value={used} total={limit} />
      <p className={cn('mt-2.5 text-xs', over > 0 ? 'text-[#A32A1E]' : 'text-[#6B6B80]')}>
        {over > 0
          ? `${formatNumber(over)} over.${extra ? ` Extra ${extra.unit} cost ${extra.credits} credits each.` : ''}`
          : `${formatNumber(-over)} left`}
      </p>
    </div>
  )
}
