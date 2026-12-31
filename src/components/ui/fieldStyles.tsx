import type { ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { cn } from '../../lib/cn'

/**
 * SparXs style guide form field look, shared by every field component.
 * 44 high, label above (14 SemiBold), help or error below (14 Regular),
 * control border #8E857C, orange focus border with a 4 px ring, red error.
 */
export const fieldLabelClass =
  'text-sm font-semibold leading-5 text-[var(--sx-neutral-900)]'

export const fieldControlBase = cn(
  'w-full rounded-lg border border-[var(--sx-border-control)] bg-white text-base leading-6 text-[var(--sx-neutral-900)]',
  'placeholder:text-[var(--sx-text-placeholder)] outline-none',
  'transition-[border-color,box-shadow] duration-[var(--sx-time-fast)]',
  'hover:border-[var(--sx-neutral-900)]',
  'focus:border-[var(--sx-border-focus)] focus:shadow-[var(--sx-focus-ring)] focus:hover:border-[var(--sx-border-focus)]',
  'disabled:cursor-not-allowed disabled:border-[var(--sx-neutral-200)] disabled:bg-[var(--sx-bg-menu)] disabled:text-[var(--sx-text-disabled)]',
)

/** Read-only text fields: light cream, no border. Only for input/textarea (a select always matches :read-only). */
export const fieldReadOnly =
  'read-only:border-transparent read-only:bg-[var(--sx-bg-menu)] read-only:hover:border-transparent read-only:focus:shadow-none'

/** Same look for wrappers that hold an input (chips, search) */
export const fieldWrapperBase = cn(
  'w-full rounded-lg border border-[var(--sx-border-control)] bg-white text-base text-[var(--sx-neutral-900)]',
  'transition-[border-color,box-shadow] duration-[var(--sx-time-fast)]',
  'hover:border-[var(--sx-neutral-900)]',
  'focus-within:border-[var(--sx-border-focus)] focus-within:shadow-[var(--sx-focus-ring)] focus-within:hover:border-[var(--sx-border-focus)]',
)

export const fieldErrorControl =
  '!border-[var(--sx-danger-600)] focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--sx-danger-600)_20%,transparent)] focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--sx-danger-600)_20%,transparent)]'

export function RequiredMark() {
  return (
    <span className="ml-0.5 text-[var(--sx-danger-600)]" aria-hidden="true">
      *
    </span>
  )
}

/** Error text: red, with an icon, linked to its field by id */
export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1.5 text-sm leading-5 text-[var(--sx-danger-600)]"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

export function FieldHelp({ id, children, className }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <p id={id} className={cn('text-sm leading-5 text-[var(--sx-text-secondary)]', className)}>
      {children}
    </p>
  )
}
