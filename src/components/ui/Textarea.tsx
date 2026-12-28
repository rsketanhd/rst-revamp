import {
  useId,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '../../lib/cn'

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string
  requiredMark?: boolean
  error?: string
  /** Optional action rendered opposite the label (e.g. AI generate link) */
  labelAction?: ReactNode
  helperText?: string
  ref?: Ref<HTMLTextAreaElement>
}

/**
 * Labeled multi-line text field.
 */
export function Textarea({
  id,
  label,
  requiredMark = false,
  error,
  labelAction,
  helperText,
  className,
  rows = 6,
  ...props
}: TextareaProps) {
  const fallbackId = useId()
  const fieldId = id ?? props.name ?? fallbackId

  return (
    <div className="flex flex-col gap-1.5">
      {label || labelAction ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {label ? (
            <label
              htmlFor={fieldId}
              className="text-xs font-medium text-[var(--sx-neutral-900)]"
            >
              {label}
              {requiredMark ? (
                <span className="ml-0.5 text-[var(--sx-danger-500)]" aria-hidden="true">
                  *
                </span>
              ) : null}
            </label>
          ) : (
            <span />
          )}
          {labelAction}
        </div>
      ) : null}

      <textarea
        id={fieldId}
        rows={rows}
        className={cn(
          'w-full resize-y rounded-md border border-[var(--sx-neutral-300)] bg-white px-3 py-2.5 text-sm text-[var(--sx-neutral-900)]',
          'placeholder:text-[var(--sx-neutral-600)]',
          'outline-none transition-colors focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10',
          error && '!border-[var(--sx-danger-500)] focus:ring-[var(--sx-danger-500)]/15',
          className,
        )}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          error
            ? `${fieldId}-error`
            : helperText
              ? `${fieldId}-help`
              : undefined
        }
        {...props}
      />

      {helperText && !error ? (
        <p id={`${fieldId}-help`} className="text-xs text-[var(--sx-neutral-600)]">
          {helperText}
        </p>
      ) : null}
      {error ? (
        <p id={`${fieldId}-error`} className="text-xs text-[var(--sx-danger-500)]">
          {error}
        </p>
      ) : null}
    </div>
  )
}
