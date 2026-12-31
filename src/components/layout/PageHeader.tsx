import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type PageHeaderProps = {
  /** Main page title (h1) — text, or text with an inline badge */
  title: ReactNode
  /** Supporting line under the title — required on every page (text or rich content) */
  subtitle: ReactNode
  /** Optional CTAs or trailing controls (right-aligned on larger screens) */
  actions?: ReactNode
  className?: string
  /** Extra classes on the title text */
  titleClassName?: string
  /** Extra classes on the subtitle text */
  subtitleClassName?: string
}

/**
 * Shared page title block — use on every authenticated list/settings screen.
 * Keeps title + subtitle typography identical across Jobs, Candidates, Settings, etc.
 */
export function PageHeader({
  title,
  subtitle,
  actions,
  className,
  titleClassName,
  subtitleClassName,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4',
        className,
      )}
    >
      <div className="min-w-0">
        <h1
          className={cn(
            'text-2xl font-bold leading-8 text-[var(--sx-neutral-900)] sm:text-[1.75rem] sm:leading-9',
            titleClassName,
          )}
        >
          {title}
        </h1>
        <div
          className={cn(
            'mt-1 text-sm font-normal leading-5 text-[var(--sx-text-secondary)]',
            subtitleClassName,
          )}
        >
          {subtitle}
        </div>
      </div>

      {actions ? (
        <div className="flex w-full shrink-0 flex-col gap-2 [&_button]:w-full sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:[&_button]:w-auto">
          {actions}
        </div>
      ) : null}
    </header>
  )
}
