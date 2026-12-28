import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'
import { FILTER_CTA_COUNT_BADGE } from '../ui/FilterCtaButton'

export type MyJobsFiltersBarProps = {
  jobType: string
  companySize: string
  salaryRange: string
  jobTypeOptions: string[]
  companySizeOptions: string[]
  salaryRangeOptions: string[]
  onJobTypeChange: (value: string) => void
  onCompanySizeChange: (value: string) => void
  onSalaryRangeChange: (value: string) => void
  onAllFiltersClick: () => void
  onClearAll: () => void
  activeFilterCount?: number
  className?: string
}

/**
 * My Jobs — inline gray filter dropdown row.
 */
export function MyJobsFiltersBar({
  jobType,
  companySize,
  salaryRange,
  jobTypeOptions,
  companySizeOptions,
  salaryRangeOptions,
  onJobTypeChange,
  onCompanySizeChange,
  onSalaryRangeChange,
  onAllFiltersClick,
  onClearAll,
  activeFilterCount = 0,
  className,
}: MyJobsFiltersBarProps) {
  const hasActiveFilters = activeFilterCount > 0

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2',
        className,
      )}
    >
      <FilterDropdown
        label="Job Type"
        value={jobType}
        options={jobTypeOptions}
        onChange={onJobTypeChange}
      />
      <FilterDropdown
        label="Company Size"
        value={companySize}
        options={companySizeOptions}
        onChange={onCompanySizeChange}
      />
      <FilterDropdown
        label="Salary Range"
        value={salaryRange}
        options={salaryRangeOptions}
        onChange={onSalaryRangeChange}
      />

      <button
        type="button"
        onClick={onAllFiltersClick}
        className={cn(
          'relative inline-flex h-9 items-center gap-1 rounded-md border border-[var(--sx-neutral-200)] bg-white px-3 text-sm font-medium text-[var(--sx-neutral-900)]',
          'transition-colors hover:bg-[var(--sx-neutral-50)]',
        )}
      >
        All Filters
        <ChevronDown className="size-3.5 text-[var(--sx-neutral-600)]" strokeWidth={2} />
        {activeFilterCount > 0 ? (
          <span className={cn(FILTER_CTA_COUNT_BADGE, 'ml-0.5')}>
            {activeFilterCount}
          </span>
        ) : null}
      </button>

      <button
        type="button"
        disabled={!hasActiveFilters}
        onClick={onClearAll}
        className="px-1 text-sm font-medium text-[var(--sx-neutral-900)] transition-colors hover:text-[var(--sx-neutral-800)] disabled:cursor-default disabled:text-[var(--sx-neutral-400)]"
      >
        Clear All
      </button>
    </div>
  )
}

type FilterDropdownProps = {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}

function FilterDropdown({
  label,
  value,
  options,
  onChange,
}: FilterDropdownProps) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className={cn(
          'h-9 appearance-none rounded-md border border-[var(--sx-neutral-200)] bg-white pl-3 pr-8 text-sm font-medium text-[var(--sx-neutral-900)]',
          'transition-colors hover:bg-[var(--sx-neutral-50)] focus:border-[var(--sx-neutral-900)] focus:outline-none focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10',
          value && 'border-[var(--sx-neutral-900)]/25 bg-white',
        )}
      >
        <option value="">{label}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[var(--sx-neutral-600)]"
        strokeWidth={2}
        aria-hidden="true"
      />
    </div>
  )
}
