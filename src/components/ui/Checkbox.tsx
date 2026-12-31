import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cn } from '../../lib/cn'
import { FieldError } from './fieldStyles'

export type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type'
> & {
  label: ReactNode
  error?: string
}

/** SparXs checkbox: 18 px, 6 px corners, orange when on. The label is part of the click area. */
export function Checkbox({
  id,
  label,
  error,
  className,
  ...props
}: CheckboxProps) {
  const fallbackId = useId()
  const inputId = id ?? props.name ?? fallbackId

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={inputId}
        className={cn(
          'group inline-flex cursor-pointer items-start gap-2.5',
          props.disabled && 'cursor-not-allowed',
        )}
      >
        <span className="relative mt-px inline-flex size-[18px] shrink-0">
          <input
            id={inputId}
            type="checkbox"
            className={cn(
              'peer size-[18px] cursor-[inherit] appearance-none rounded-md border border-[var(--sx-border-control)] bg-white',
              'transition-[background-color,border-color,box-shadow] duration-[var(--sx-time-fast)]',
              'group-hover:not-checked:border-[var(--sx-action)] group-hover:not-checked:bg-[var(--sx-bg-selected)]',
              'checked:border-[var(--sx-action)] checked:bg-[var(--sx-action)] group-hover:checked:border-[var(--sx-action-hover)] group-hover:checked:bg-[var(--sx-action-hover)]',
              'focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]',
              'disabled:!border-[var(--sx-neutral-200)] disabled:!bg-[var(--sx-bg-menu)] disabled:checked:!bg-[var(--sx-neutral-200)]',
              error && '!border-[var(--sx-danger-600)] checked:!bg-[var(--sx-danger-600)]',
            )}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-error` : undefined}
            {...props}
          />
          <Check
            className="pointer-events-none absolute inset-0 m-auto size-3 text-white opacity-0 peer-checked:opacity-100 peer-disabled:text-[var(--sx-neutral-500)]"
            strokeWidth={3.5}
            aria-hidden="true"
          />
        </span>
        <span
          className={cn(
            'text-sm leading-5 text-[var(--sx-neutral-900)]',
            props.disabled && 'text-[var(--sx-text-disabled)]',
          )}
        >
          {label}
        </span>
      </label>
      {error ? (
        <div className="pl-7">
          <FieldError id={`${inputId}-error`}>{error}</FieldError>
        </div>
      ) : null}
    </div>
  )
}
