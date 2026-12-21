import { useId, type SelectHTMLAttributes } from 'react'
import { ChevronDown, Info } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Tooltip } from './Tooltip'

export type SelectOption = {
  value: string
  label: string
}

export type SelectProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'children'
> & {
  label?: string
  requiredMark?: boolean
  /** Shows an info icon after the label with this tooltip text. */
  labelTooltip?: string
  error?: string
  helperText?: string
  options: Array<SelectOption | string>
  /** First, empty choice. Pass null when a value is always set. */
  placeholder?: string | null
}

function normalizeOptions(
  options: Array<SelectOption | string>,
): SelectOption[] {
  return options.map((option) =>
    typeof option === 'string'
      ? { value: option, label: option }
      : option,
  )
}

/**
 * Labeled native select used across create flows and filters.
 */
export function Select({
  id,
  label,
  requiredMark = false,
  labelTooltip,
  error,
  helperText,
  options,
  placeholder = 'Select',
  className,
  ...props
}: SelectProps) {
  const fallbackId = useId()
  const selectId = id ?? props.name ?? fallbackId
  const items = normalizeOptions(options)

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {label ? (
        <div className="flex items-center gap-1.5">
          <label
            htmlFor={selectId}
            className="text-xs font-medium text-[#2D2061]"
          >
            {label}
            {requiredMark ? (
              <span className="ml-0.5 text-[#E53935]" aria-hidden="true">
                *
              </span>
            ) : null}
          </label>
          {labelTooltip ? (
            <Tooltip content={labelTooltip} side="top" align="start" maxWidth={288}>
              <button
                type="button"
                aria-label={`About ${label}`}
                className="inline-flex text-[#6B6B80] outline-none transition-colors hover:text-[#2D2061] focus-visible:text-[#2D2061]"
              >
                <Info className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </Tooltip>
          ) : null}
        </div>
      ) : null}

      <div className="relative">
        <select
          id={selectId}
          className={cn(
            'h-11 w-full appearance-none rounded-md border border-[#ddd9e8] bg-white px-3 pr-9 text-sm text-[#2D2061]',
            'outline-none transition-colors focus:border-[#2D2061] focus:ring-2 focus:ring-[#2D2061]/10',
            !props.value && 'text-[#6B6B80]',
            error && '!border-[#E53935] focus:ring-[#E53935]/15',
            className,
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error
              ? `${selectId}-error`
              : helperText
                ? `${selectId}-help`
                : undefined
          }
          {...props}
        >
          {placeholder === null ? null : <option value="">{placeholder}</option>}
          {items.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#6B6B80]"
          aria-hidden="true"
        />
      </div>

      {error ? (
        <p id={`${selectId}-error`} className="text-xs text-[#E53935]">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${selectId}-help`} className="text-xs italic text-[#6B6B80]">{helperText}</p>
      ) : null}
    </div>
  )
}
