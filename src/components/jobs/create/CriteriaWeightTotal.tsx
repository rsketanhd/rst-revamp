import { AlertTriangle } from 'lucide-react'
import { Button } from '../../ui'
import { cn } from '../../../lib/cn'
import {
  balanceCriteriaWeights,
  totalCriteriaWeight,
  type AnalyzerCriteria,
} from './types'

export function CriteriaWeightPill({
  criteria,
}: {
  criteria: AnalyzerCriteria[]
}) {
  const total = totalCriteriaWeight(criteria)
  return (
    <span
      className={cn(
        'rounded-full px-2.5 py-1 text-[11px] font-semibold',
        total === 100
          ? 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]'
          : 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-700)]',
      )}
    >
      Total weight: {total}%
    </span>
  )
}

/** Warns when scoring weights do not total 100%, with a one-click fix. */
export function CriteriaWeightWarning({
  criteria,
  onBalance,
}: {
  criteria: AnalyzerCriteria[]
  /** Omit in read-only views to hide the button */
  onBalance?: (criteria: AnalyzerCriteria[]) => void
}) {
  const total = totalCriteriaWeight(criteria)
  if (criteria.length === 0 || total === 100) return null

  return (
    <div
      role="status"
      className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--sx-warning-200)] bg-[var(--sx-warning-50)] px-4 py-3"
    >
      <p className="flex min-w-0 flex-1 items-start gap-2 text-sm text-[var(--sx-warning-700)]">
        <AlertTriangle
          className="mt-0.5 size-4 shrink-0"
          strokeWidth={2}
          aria-hidden="true"
        />
        The scoring weights total {total}%, not 100%. Use 100% so each weight
        reads as its share of the score.
      </p>
      {onBalance ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => onBalance(balanceCriteriaWeights(criteria))}
          className="!h-9 !rounded-md !border-[var(--sx-neutral-900)]/40 !px-3 !text-[var(--sx-neutral-900)]"
        >
          Balance to 100%
        </Button>
      ) : null}
    </div>
  )
}
