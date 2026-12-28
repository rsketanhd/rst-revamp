import { Briefcase, MapPin } from 'lucide-react'
import type { RecommendedJob } from '../../data/myJobs'
import { cn } from '../../lib/cn'

export type RecommendedJobCardProps = {
  job: RecommendedJob
  onSelect?: (job: RecommendedJob) => void
  className?: string
}

/**
 * Compact recommended-job tile shown in the All Jobs banner.
 */
export function RecommendedJobCard({
  job,
  onSelect,
  className,
}: RecommendedJobCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(job)}
      className={cn(
        'flex w-[13.75rem] shrink-0 flex-col rounded-xl border border-[var(--sx-neutral-200)] bg-white px-3.5 py-3.5 text-left',
        'transition-colors hover:border-[var(--sx-neutral-900)]/30',
        className,
      )}
    >
      <h3 className="text-sm font-bold leading-snug text-[var(--sx-neutral-900)]">{job.title}</h3>
      <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[var(--sx-neutral-500)]">
        <Briefcase className="size-3.5 shrink-0" strokeWidth={1.75} />
        {job.experience}
      </p>
      <p className="mt-1 inline-flex min-w-0 items-center gap-1.5 text-xs text-[var(--sx-neutral-500)]">
        <MapPin className="size-3.5 shrink-0" strokeWidth={1.75} />
        <span className="truncate">{job.location}</span>
      </p>
      <p className="mt-3 rounded-md bg-[var(--sx-danger-50)] px-2 py-1.5 text-[11px] leading-snug text-[var(--sx-neutral-900)]">
        {job.matchSummary}
      </p>
    </button>
  )
}
