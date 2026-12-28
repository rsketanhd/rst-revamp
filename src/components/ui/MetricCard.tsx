import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type MetricCardProps = {
  label: ReactNode
  value: ReactNode
  /** Small text on the same line as the value, e.g. "of 500 cap" */
  suffix?: ReactNode
  /** Supporting line(s) under the value */
  hint?: ReactNode
  /** Small control in the top-right corner, e.g. a help icon */
  action?: ReactNode
  /** Makes the whole card a button */
  onClick?: () => void
  className?: string
}

const CARD =
  'flex h-full min-h-0 min-w-0 flex-col rounded-xl border border-[var(--sx-neutral-200)] bg-white px-3.5 py-3.5 text-left shadow-[0_1px_2px_rgba(22,22,22,0.04)]'

/**
 * The one metric card used across the product: small uppercase label with a
 * large number below it, as on the Dashboard.
 */
export function MetricCard({
  label,
  value,
  suffix,
  hint,
  action,
  onClick,
  className,
}: MetricCardProps) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--sx-neutral-500)]">
          {label}
        </p>
        {action}
      </div>
      <p className="mt-1.5 text-2xl font-bold tabular-nums text-[var(--sx-neutral-900)]">
        {value}
        {suffix ? (
          <span className="ml-1.5 text-sm font-normal text-[var(--sx-neutral-600)]">{suffix}</span>
        ) : null}
      </p>
      {hint ? (
        <div className="mt-1 text-[11px] leading-snug text-[var(--sx-neutral-500)]">{hint}</div>
      ) : null}
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          CARD,
          'transition-colors hover:border-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]',
          className,
        )}
      >
        {body}
      </button>
    )
  }
  return <div className={cn(CARD, className)}>{body}</div>
}
