import { cn } from '../../lib/cn'

export type SegmentedToggleOption<T extends string> = {
  value: T
  label: string
}

export type SegmentedToggleProps<T extends string> = {
  value: T
  options: Array<SegmentedToggleOption<T>>
  onChange: (value: T) => void
  disabled?: boolean
  className?: string
  /** Accessible name for the control group */
  'aria-label'?: string
}

/**
 * Compact view switch (e.g. Keep existing / Accept new), same look as
 * SegmentedControl: white pill, thin line, chosen option black.
 */
export function SegmentedToggle<T extends string>({
  value,
  options,
  onChange,
  disabled = false,
  className,
  'aria-label': ariaLabel,
}: SegmentedToggleProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex h-9 shrink-0 items-stretch rounded-full border border-[var(--sx-border)] bg-white p-[3px]',
        disabled && 'opacity-50',
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex items-center justify-center rounded-full px-3 text-sm whitespace-nowrap transition-colors duration-[var(--sx-time-fast)] focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)] disabled:cursor-not-allowed',
              active
                ? 'bg-[var(--sx-neutral-900)] font-semibold text-white'
                : 'bg-transparent font-medium text-[var(--sx-text-secondary)] enabled:hover:text-[var(--sx-neutral-900)]',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
