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
 * Pill segmented switcher used on Jobs (Active / Inactive) and similar lists.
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
        'inline-flex max-w-full overflow-x-auto overscroll-x-contain rounded-full border border-line bg-surface p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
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
              'min-w-0 shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:px-3.5',
              active
                ? 'bg-[var(--sx-neutral-900)] text-white'
                : 'text-[var(--sx-neutral-900)]/70 hover:text-[var(--sx-neutral-900)]',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
