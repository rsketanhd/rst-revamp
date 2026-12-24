import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type ReportChartPanelProps = {
  title: string
  /** Supporting line under the title */
  description?: ReactNode
  /** Controls on the right of the header strip (e.g. a chart / table switch) */
  headerActions?: ReactNode
  toolbar?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * Bordered chart card with header strip — reusable across report screens.
 */
export function ReportChartPanel({
  title,
  description,
  headerActions,
  toolbar,
  children,
  className,
}: ReportChartPanelProps) {
  return (
    <section
      className={cn(
        // shrink-0: inside the page's scrolling flex column, overflow-hidden
        // would otherwise let the panel be squashed instead of scrolling
        'shrink-0 overflow-hidden rounded-xl border border-[#E4E1EE] bg-white',
        className,
      )}
    >
      <header
        className={cn(
          'border-b border-[#ECEAF3] bg-[#F7F6FA] px-4 py-3.5 sm:px-5',
          Boolean(headerActions) && 'flex items-start justify-between gap-3',
        )}
      >
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#2D2061]">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-[13px] leading-snug text-[#5C5878]">{description}</p>
          ) : null}
        </div>
        {headerActions ? <div className="flex shrink-0 items-center gap-2">{headerActions}</div> : null}
      </header>
      <div className="flex flex-col gap-4 p-4 sm:gap-5 sm:p-5">
        {toolbar ? (
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {toolbar}
          </div>
        ) : null}
        {children}
      </div>
    </section>
  )
}
