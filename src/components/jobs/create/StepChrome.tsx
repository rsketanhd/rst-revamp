import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../../lib/cn'

export function StepHeader({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-bold text-[var(--sx-neutral-900)]">{title}</h2>
      <p className="mt-0.5 text-sm text-[var(--sx-neutral-600)]">{description}</p>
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
  cols?: 1 | 2 | 3
  className?: string
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4',
        cols === 2 && 'md:grid-cols-2',
        cols === 3 && 'md:grid-cols-2 xl:grid-cols-3',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Lightweight labeled text input matching jobs form styling */
export function FieldInput({
  id,
  label,
  requiredMark,
  helperText,
  error,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  requiredMark?: boolean
  helperText?: string
  error?: string
}) {
  const fallbackId = useId()
  const inputId = id ?? props.name ?? fallbackId

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="text-xs font-medium text-[var(--sx-neutral-900)]"
        >
          {label}
          {requiredMark ? (
            <span className="ml-0.5 text-[var(--sx-danger-500)]" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          error
            ? `${inputId}-error`
            : helperText
              ? `${inputId}-help`
              : undefined
        }
        className={cn(
          'h-11 w-full rounded-md border border-[var(--sx-neutral-300)] bg-white px-3 text-sm text-[var(--sx-neutral-900)]',
          'placeholder:text-[var(--sx-neutral-600)] outline-none transition-colors',
          'focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10',
          error && '!border-[var(--sx-danger-500)] focus:ring-[var(--sx-danger-500)]/15',
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={`${inputId}-error`} className="text-xs text-[var(--sx-danger-500)]">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${inputId}-help`} className="text-xs text-[var(--sx-neutral-600)]">
          {helperText}
        </p>
      ) : null}
    </div>
  )
}

export function ReviewField({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-[var(--sx-neutral-600)]">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-[var(--sx-neutral-900)]">{value || '—'}</p>
    </div>
  )
}
