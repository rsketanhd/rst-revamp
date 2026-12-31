import { useId } from 'react'
import { cn } from '../../lib/cn'

export type SwitchProps = {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
  className?: string
  id?: string
  'aria-label'?: string
}

/**
 * SparXs toggle: orange when on, gray when off. Works straight away, without a Save button.
 */
export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  className,
  id,
  'aria-label': ariaLabel,
}: SwitchProps) {
  const autoId = useId()
  const switchId = id ?? autoId

  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4',
        className,
      )}
    >
      {label || description ? (
        <div className="min-w-0 flex-1">
          {label ? (
            <label
              htmlFor={switchId}
              className="text-sm font-semibold leading-5 text-[var(--sx-neutral-900)]"
            >
              {label}
            </label>
          ) : null}
          {description ? (
            <p className="mt-0.5 text-sm leading-5 text-[var(--sx-text-secondary)]">
              {description}
            </p>
          ) : null}
        </div>
      ) : null}

      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
          'focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]',
          disabled
            ? 'cursor-not-allowed !bg-[var(--sx-neutral-200)]'
            : checked
              ? '!bg-[var(--sx-action)] hover:!bg-[var(--sx-action-hover)]'
              : '!bg-[var(--sx-neutral-500)] hover:!bg-[var(--sx-neutral-700)]',
        )}
      >
        <span
          className={cn(
            'inline-block size-5 rounded-full bg-white shadow-[0_1px_2px_rgba(22,22,22,0.2)] transition-transform duration-[var(--sx-time-fast)]',
            checked ? 'translate-x-[1.35rem]' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  )
}
