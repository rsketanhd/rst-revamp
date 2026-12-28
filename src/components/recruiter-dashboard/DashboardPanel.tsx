import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type DashboardPanelProps = {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}

/**
 * White card shell used across recruiter dashboard sections.
 */
export function DashboardPanel({
  title,
  subtitle,
  action,
  children,
  className,
  bodyClassName,
}: DashboardPanelProps) {
  return (
    <section
      className={cn(
        'flex h-full min-h-0 min-w-0 flex-col rounded-xl border border-[var(--sx-neutral-200)] bg-white shadow-[0_1px_2px_rgba(22,22,22,0.04)]',
        className,
      )}
    >
      <header className="flex shrink-0 flex-wrap items-start justify-between gap-3 border-b border-[var(--sx-neutral-100)] px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[var(--sx-neutral-900)]">{title}</h2>
          {subtitle ? (
            <p className="mt-0.5 text-xs text-[var(--sx-neutral-500)]">{subtitle}</p>
          ) : null}
        </div>
        {action ? (
          <div className="max-w-full shrink-0">{action}</div>
        ) : null}
      </header>
      <div
        className={cn(
          'flex min-h-0 min-w-0 flex-1 flex-col p-4 sm:p-5',
          bodyClassName,
        )}
      >
        {children}
      </div>
    </section>
  )
}
