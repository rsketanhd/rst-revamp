import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type SettingsPanelProps = {
  /** Small uppercase parent label above the title (e.g. "Talent CRM"). */
  eyebrow?: string
  title: string
  /** Optional chip/badge rendered beside the title (e.g. hosted status). */
  titleAside?: ReactNode
  description?: ReactNode
  /** Optional header trailing actions (e.g. Import / Invite buttons). */
  actions?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * White bordered content panel used on Settings pages.
 */
export function SettingsPanel({
  eyebrow,
  title,
  titleAside,
  description,
  actions,
  children,
  className,
}: SettingsPanelProps) {
  return (
    <section
      className={cn(
        'rounded-[8px] border border-[var(--sx-neutral-200)] bg-white p-5 sm:p-6',
        className,
      )}
    >
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--sx-neutral-100)] pb-4">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sx-neutral-400)]">
              {eyebrow}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-bold text-[var(--sx-neutral-900)]">{title}</h2>
            {titleAside}
          </div>
          {description ? (
            <p className="mt-1 text-sm leading-relaxed text-[var(--sx-neutral-500)]">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2.5">
            {actions}
          </div>
        ) : null}
      </header>
      <div className="flex flex-col gap-4 sm:gap-5">{children}</div>
    </section>
  )
}

export type SettingsBlockProps = {
  title: string
  description?: ReactNode
  trailing?: ReactNode
  children: ReactNode
  footer?: ReactNode
  className?: string
}

/**
 * Sub-section inside a settings panel.
 * Soft gray card surface (`#fbf8f2`) matching Recruiter Credentials design.
 */
export function SettingsBlock({
  title,
  description,
  trailing,
  children,
  footer,
  className,
}: SettingsBlockProps) {
  return (
    <div
      className={cn(
        'rounded-[8px] bg-white p-5 sm:p-6 border border-line',
        className,
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">{title}</h3>
          {description ? (
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--sx-neutral-500)]">
              {description}
            </p>
          ) : null}
        </div>
        {trailing ? <div className="shrink-0">{trailing}</div> : null}
      </div>
      {children}
      {footer ? (
        <div className="mt-5 flex w-full flex-wrap items-center justify-end gap-3">
          {footer}
        </div>
      ) : null}
    </div>
  )
}
