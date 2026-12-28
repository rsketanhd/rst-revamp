import type { ReactNode } from 'react'
import { Tooltip } from '../ui'
import { cn } from '../../lib/cn'

export function OneWaySettingsShell({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="rounded-[8px] border border-[var(--sx-neutral-200)] bg-white p-5 sm:p-6">
      <header className="mb-5 border-b border-[var(--sx-neutral-100)] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sx-neutral-400)]">
          1 Way Interview
        </p>
        <h2 className="mt-1 text-lg font-bold text-[var(--sx-neutral-900)]">{title}</h2>
        <p className="mt-1 whitespace-nowrap text-sm text-[var(--sx-neutral-500)]">
          {description}
        </p>
      </header>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}

export function OneWayCard({
  title,
  description,
  trailing,
  children,
  className,
}: {
  title: ReactNode
  description?: string
  trailing?: ReactNode
  children?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('rounded-[8px] bg-white px-4 py-4 sm:px-5 border border-line', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">{title}</h3>
          {description ? (
            <p className="mt-0.5 max-w-3xl text-xs leading-relaxed text-[var(--sx-neutral-500)]">
              {description}
            </p>
          ) : null}
        </div>
        {trailing ? <div className="shrink-0">{trailing}</div> : null}
      </div>
      {children ? <div className="mt-3">{children}</div> : null}
    </div>
  )
}

export function InfoHint({ label }: { label: string }) {
  return (
    <Tooltip content={label} side="top" align="start" maxWidth={240}>
      <button
        type="button"
        aria-label={label}
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-[var(--sx-neutral-200)] text-[10px] font-bold leading-none text-[var(--sx-neutral-600)]"
      >
        i
      </button>
    </Tooltip>
  )
}

export function FieldLabel({
  label,
  hint,
}: {
  label: string
  hint: string
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--sx-neutral-900)]">
      {label}
      <InfoHint label={hint} />
    </span>
  )
}
