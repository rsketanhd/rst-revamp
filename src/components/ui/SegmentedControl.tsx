import { cn } from '../../lib/cn'

export type SegmentedControlOption<T extends string> = {
  value: T
  label: string
}

export type SegmentedControlProps<T extends string> = {
  value: T
  options: Array<SegmentedControlOption<T>>
  onChange: (value: T) => void
  className?: string
  /** Accessible name for the control group */
  'aria-label'?: string
}

/**
 * View switch (SparXs guide): white pill with a thin line, 36px high
 * (44px on phones). The chosen view is black with white text. Scrolls
 * sideways when the options do not fit. Use 2-5 one-word options.
 */
export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  className,
  'aria-label': ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex h-11 max-w-full shrink-0 items-stretch overflow-x-auto overscroll-x-contain rounded-full border border-[var(--sx-border)] bg-white p-[3px] [scrollbar-width:none] sm:h-9 [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex min-w-0 shrink-0 grow items-center justify-center whitespace-nowrap rounded-full px-4 text-sm transition-colors duration-[var(--sx-time-fast)] focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)] sm:px-3.5',
              active
                ? 'bg-[var(--sx-neutral-900)] font-semibold text-white'
                : 'font-medium text-[var(--sx-text-secondary)] hover:text-[var(--sx-neutral-900)]',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
