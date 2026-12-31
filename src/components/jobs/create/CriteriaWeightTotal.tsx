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
        'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium',
        total === 100
          ? 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]'
          : 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-700)]',
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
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
      className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[var(--sx-warning-600)] bg-[var(--sx-warning-50)] px-4 py-3"
    >
      <p className="flex min-w-0 flex-1 items-start gap-3 text-sm leading-5 text-[var(--sx-neutral-900)]">
        <AlertTriangle
          className="mt-0.5 size-5 shrink-0 text-[var(--sx-warning-600)]"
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
          size="sm"
          onClick={() => onBalance(balanceCriteriaWeights(criteria))}
        >
          Balance to 100%
        </Button>
      ) : null}
    </div>
  )
}
