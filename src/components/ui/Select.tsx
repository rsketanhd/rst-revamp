import { useId, type SelectHTMLAttributes } from 'react'
import { ChevronDown, Info } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Tooltip } from './Tooltip'
import {
  FieldError,
  FieldHelp,
  RequiredMark,
  fieldControlBase,
  fieldErrorControl,
  fieldLabelClass,
} from './fieldStyles'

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
    <div className="flex min-w-0 flex-col gap-2">
      {label ? (
        <div className="flex items-center gap-1.5">
          <label
            htmlFor={selectId}
            className={fieldLabelClass}
          >
            {label}
            {requiredMark ? <RequiredMark /> : null}
          </label>
          {labelTooltip ? (
            <Tooltip content={labelTooltip} side="top" align="start" maxWidth={288}>
              <button
                type="button"
                aria-label={`About ${label}`}
                className="inline-flex text-[var(--sx-neutral-600)] outline-none transition-colors hover:text-[var(--sx-neutral-900)] focus-visible:text-[var(--sx-neutral-900)]"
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
            'h-11 cursor-pointer appearance-none px-3.5 pr-10',
            fieldControlBase,
            !props.value && '!text-[var(--sx-text-placeholder)]',
            error && fieldErrorControl,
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
          className="pointer-events-none absolute right-3.5 top-1/2 size-5 -translate-y-1/2 text-[var(--sx-neutral-900)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </div>

      {error ? (
        <FieldError id={`${selectId}-error`}>{error}</FieldError>
      ) : helperText ? (
        <FieldHelp id={`${selectId}-help`}>{helperText}</FieldHelp>
      ) : null}
    </div>
  )
}
