import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../../lib/cn'
import {
  FieldError,
  FieldHelp,
  RequiredMark,
  fieldControlBase,
  fieldErrorControl,
  fieldLabelClass,
  fieldReadOnly,
} from '../../ui/fieldStyles'

export function StepHeader({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-semibold leading-7 text-[var(--sx-neutral-900)]">{title}</h2>
      <p className="mt-1 text-sm leading-5 text-[var(--sx-text-secondary)]">{description}</p>
    </div>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div className="mb-5 border-b border-[var(--sx-border)] pb-2">
      <h3 className="text-base font-semibold leading-6 text-[var(--sx-neutral-900)]">{children}</h3>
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
        'grid grid-cols-1 gap-x-4 gap-y-5',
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
    <div className="flex min-w-0 flex-col gap-2">
      {label ? (
        <label
          htmlFor={inputId}
          className={fieldLabelClass}
        >
          {label}
          {requiredMark ? <RequiredMark /> : null}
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
          'h-11 px-3.5',
          fieldControlBase,
          fieldReadOnly,
          error && fieldErrorControl,
          className,
        )}
        {...props}
      />
      {error ? (
        <FieldError id={`${inputId}-error`}>{error}</FieldError>
      ) : helperText ? (
        <FieldHelp id={`${inputId}-help`}>{helperText}</FieldHelp>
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
      <p className="text-sm leading-5 text-[var(--sx-text-secondary)]">{label}</p>
      <p className="mt-0.5 text-sm font-semibold leading-5 text-[var(--sx-neutral-900)]">{value || '–'}</p>
    </div>
  )
}
