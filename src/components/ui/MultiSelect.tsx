import { useId, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { SearchSelect, type SearchSelectOption } from './SearchSelect'
import { RequiredMark, fieldLabelClass } from './fieldStyles'

export type MultiSelectProps = {
  label?: string
  requiredMark?: boolean
  value: string[]
  onChange: (value: string[]) => void
  options: Array<SearchSelectOption | string>
  placeholder?: string
  helperText?: ReactNode
  maxSelections?: number
  disabled?: boolean
  className?: string
}

/**
 * Labeled multi-select dropdown/search chips field (uses SearchSelect).
 */
export function MultiSelect({
  label,
  requiredMark = false,
  value,
  onChange,
  options,
  placeholder = 'Search and select',
  helperText,
  maxSelections,
  disabled = false,
  className,
}: MultiSelectProps) {
  const labelId = useId()

  function handleChange(next: string[]) {
    if (maxSelections !== undefined && next.length > maxSelections) {
      onChange(next.slice(0, maxSelections))
      return
    }
    onChange(next)
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      {label ? (
        <span id={labelId} className={fieldLabelClass}>
          {label}
          {requiredMark ? <RequiredMark /> : null}
        </span>
      ) : null}
      <SearchSelect
        aria-labelledby={label ? labelId : undefined}
        value={value}
        onChange={handleChange}
        options={options}
        placeholder={placeholder}
        disabled={disabled}
      />
      {helperText ? (
        <div className="text-sm leading-5 text-[var(--sx-text-secondary)]">{helperText}</div>
      ) : null}
    </div>
  )
}
