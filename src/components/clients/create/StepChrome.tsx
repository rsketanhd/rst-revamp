import type { InputHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../../lib/cn'

export function StepHeader({ title }: { title: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-bold text-[var(--sx-neutral-900)]">{title}</h2>
    </div>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div className="mb-4 border-b border-[var(--sx-neutral-100)] pb-2">
      <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">{children}</h3>
    </div>
  )
}

export function FormGrid({
  children,
  cols = 3,
  className,
}: {
  children: ReactNode
  cols?: 1 | 2 | 3 | 4
  className?: string
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4',
        cols === 2 && 'md:grid-cols-2',
        cols === 3 && 'md:grid-cols-2 xl:grid-cols-3',
        cols === 4 && 'md:grid-cols-2 xl:grid-cols-4',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function FieldInput({
  label,
  requiredMark,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  requiredMark?: boolean
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {label ? (
        <label className="text-xs font-medium text-[var(--sx-neutral-900)]">
          {label}
          {requiredMark ? (
            <span className="ml-0.5 text-[var(--sx-danger-500)]" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}
      <input
        className={cn(
          'h-11 w-full rounded-md border border-[var(--sx-neutral-300)] bg-white px-3 text-sm text-[var(--sx-neutral-900)]',
          'placeholder:text-[var(--sx-neutral-400)] outline-none transition-colors',
          'focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10',
          className,
        )}
        {...props}
      />
    </div>
  )
}
