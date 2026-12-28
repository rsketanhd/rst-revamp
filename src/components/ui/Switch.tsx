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
 * Navy enable/disable switch (`#161616` when on). Shared across all settings pages.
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
              className="text-sm font-semibold text-[var(--sx-neutral-900)]"
            >
              {label}
            </label>
          ) : null}
          {description ? (
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--sx-neutral-600)]">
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
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sx-neutral-900)]/30 focus-visible:ring-offset-2',
          checked ? '!bg-[var(--sx-action)]' : '!bg-[var(--sx-neutral-400)]',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <span
          className={cn(
            'inline-block size-5 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-[1.35rem]' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  )
}
