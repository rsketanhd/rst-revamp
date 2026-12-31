import { cn } from '../../lib/cn'
import { fieldLabelClass } from './fieldStyles'

export type RadioOption = {
  value: string
  label: string
}

export type RadioGroupProps = {
  label?: string
  name: string
  value: string
  onChange: (value: string) => void
  options: Array<RadioOption | string>
  className?: string
}

export function RadioGroup({
  label,
  name,
  value,
  onChange,
  options,
  className,
}: RadioGroupProps) {
  return (
    <fieldset className={cn('flex min-w-0 flex-col gap-2', className)}>
      {label ? (
        <legend className={cn(fieldLabelClass, 'mb-1')}>{label}</legend>
      ) : null}
      <div className="flex flex-wrap items-center gap-6">
        {options.map((option) => {
          const item =
            typeof option === 'string' ? { value: option, label: option } : option
          const checked = value === item.value

          return (
            <label
              key={item.value}
              className="group inline-flex cursor-pointer items-center gap-2.5"
            >
              <input
                type="radio"
                name={name}
                value={item.value}
                checked={checked}
                onChange={() => onChange(item.value)}
                className={cn(
                  'size-[18px] shrink-0 cursor-pointer appearance-none rounded-full border border-[var(--sx-border-control)] bg-white',
                  'transition-[border-color,border-width,box-shadow] duration-[var(--sx-time-fast)]',
                  'group-hover:not-checked:border-[var(--sx-action)] group-hover:not-checked:bg-[var(--sx-bg-selected)]',
                  'checked:border-[5px] checked:border-[var(--sx-action)] checked:!bg-white',
                  'focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]',
                )}
              />
              <span className="text-sm leading-5 text-[var(--sx-neutral-900)]">{item.label}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
