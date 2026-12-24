import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { Button, FilterCtaButton } from '../../ui'
import { ReportDateRangeField } from '../ReportDateRangeField'
import {
  DEFAULT_SCORE_FILTERS,
  PERIOD_LABELS,
  SOURCE_LABELS,
  SUCCESS_LABELS,
  countScoreFilters,
  getReportCategories,
  getReportJobs,
  hasWrongDates,
  plural,
  type ScoreAccuracyFilters,
  type ScorePeriod,
} from '../../../data/scoreAccuracy'
import { OUTLINE_BUTTON_CLASS } from './parts'

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }))

const SUCCESS_OPTIONS = toOptions(SUCCESS_LABELS)
const SOURCE_OPTIONS = toOptions(SOURCE_LABELS)
/** Periods most reports offer. The first one is the default. */
const DAY_PERIODS: ScorePeriod[] = ['any', '7', '30', '90', 'custom']

const isDate = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text)

/** Which filters a report shows: all five, or only category, job and dates. */
type FilterSet = 'all' | 'jobs-and-dates'

function readFilters(
  params: URLSearchParams,
  periods: ScorePeriod[],
  show: FilterSet,
): ScoreAccuracyFilters {
  const read = <T extends string>(key: keyof ScoreAccuracyFilters, allowed: T[], fallback: T): T =>
    allowed.find((value) => value === params.get(key)) ?? fallback
  const readDate = (key: 'from' | 'to') => {
    const value = params.get(key) ?? ''
    return isDate(value) ? value : ''
  }
  const category = read('category', getReportCategories(), '')
  const { success, source } = DEFAULT_SCORE_FILTERS
  return {
    success: show === 'all' ? read('success', ['1', '2', '3', '4'], success) : success,
    source: show === 'all' ? read('source', ['applicants', 'ai'], source) : source,
    category,
    job: read('job', getReportJobs(category).map((job) => job.code), ''),
    period: read('period', periods, periods[0]),
    from: readDate('from'),
    to: readDate('to'),
  }
}

/**
 * Filters live in the address, so Back returns to the same view.
 * Pass the defaults of any other value the page keeps there, such as its tab,
 * the periods it offers if they differ from the usual ones (default first),
 * and which filters it shows.
 */
export function useScoreReportFilters(
  otherDefaults: Record<string, string> = {},
  periods: ScorePeriod[] = DAY_PERIODS,
  show: FilterSet = 'all',
) {
  const [params, setParams] = useSearchParams()
  const query = params.toString()
  const filters = useMemo(
    () => readFilters(new URLSearchParams(query), periods, show),
    [query, periods, show],
  )
  const filterCount = countScoreFilters(filters, periods[0])

  /** Empty and default values are left out of the address. */
  function update(change: Record<string, string>) {
    const defaults: Record<string, string> = {
      ...DEFAULT_SCORE_FILTERS,
      period: periods[0],
      ...otherDefaults,
    }
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [key, value] of Object.entries(change)) {
          if (value && value !== defaults[key]) next.set(key, value)
          else next.delete(key)
        }
        return next
      },
      { replace: true },
    )
  }

  return {
    params,
    filters,
    filterCount,
    update,
    periods,
    show,
    clearFilters: () => update({ ...DEFAULT_SCORE_FILTERS, period: periods[0] }),
    clearLabel: `Clear ${plural(filterCount, 'filter')}`,
  }
}

export type ScoreReportFiltersProps = {
  idPrefix: string
  /** What the dates refer to, e.g. "Decided" or "Rated" */
  periodLabel: string
  controls: ReturnType<typeof useScoreReportFilters>
}

/** Filter bar shared by the score reports, Pipeline funnel and Source effectiveness. */
export function ScoreReportFilters({ idPrefix, periodLabel, controls }: ScoreReportFiltersProps) {
  const { filters, filterCount, periods, show, update, clearFilters, clearLabel } = controls
  const [open, setOpen] = useState(false)

  function changeCategory(category: string) {
    const jobStillFits = getReportJobs(category).some((job) => job.code === filters.job)
    update({ category, job: jobStillFits ? filters.job : '' })
  }

  return (
    <section
      aria-label="Filters"
      className="shrink-0 rounded-xl bg-[#F2F1F6] px-4 py-4 sm:px-5"
    >
      <FilterCtaButton
        label={open ? 'Hide filters' : 'Filters'}
        count={filterCount}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="w-full sm:hidden"
      />
      <div className={cn('sm:block', open ? 'mt-4 block' : 'hidden')}>
        <div
          className={cn(
            'grid gap-3',
            show === 'all' ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5' : 'sm:grid-cols-3',
          )}
        >
          {show === 'all' ? (
            <>
              <ReportDateRangeField
                id={`${idPrefix}-success`}
                label="Count as success"
                value={filters.success}
                options={SUCCESS_OPTIONS}
                onChange={(success) => update({ success })}
              />
              <ReportDateRangeField
                id={`${idPrefix}-source`}
                label="Candidates"
                value={filters.source}
                options={SOURCE_OPTIONS}
                onChange={(source) => update({ source })}
              />
            </>
          ) : null}
          <ReportDateRangeField
            id={`${idPrefix}-category`}
            label="Job category"
            value={filters.category}
            options={[
              { value: '', label: 'All categories' },
              ...getReportCategories().map((name) => ({ value: name, label: name })),
            ]}
            onChange={changeCategory}
          />
          <ReportDateRangeField
            id={`${idPrefix}-job`}
            label="Job"
            value={filters.job}
            options={[
              { value: '', label: 'All jobs' },
              ...getReportJobs(filters.category).map((job) => ({
                value: job.code,
                label: `${job.code} · ${job.title}`,
              })),
            ]}
            onChange={(job) => update({ job })}
          />
          <ReportDateRangeField
            id={`${idPrefix}-period`}
            label={periodLabel}
            value={filters.period}
            options={periods.map((value) => ({ value, label: PERIOD_LABELS[value] }))}
            onChange={(period) => update({ period })}
          />
        </div>
        {filters.period === 'custom' || filterCount > 0 ? (
          <div className="mt-3 flex flex-wrap items-end gap-3">
            {filters.period === 'custom' ? (
              <>
                <DateField
                  id={`${idPrefix}-from`}
                  label="From"
                  value={filters.from}
                  onChange={(from) => update({ from })}
                />
                <DateField
                  id={`${idPrefix}-to`}
                  label="To"
                  value={filters.to}
                  onChange={(to) => update({ to })}
                />
              </>
            ) : null}
            {filterCount > 0 ? (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className={OUTLINE_BUTTON_CLASS}
              >
                {clearLabel}
              </Button>
            ) : null}
            {hasWrongDates(filters) ? (
              <p
                role="alert"
                className="flex min-h-10 items-center gap-2 text-sm font-semibold text-[#A3261C]"
              >
                <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                “From” must be before “To”. Showing{' '}
                {periods[0] === 'any' ? 'any time' : `the ${PERIOD_LABELS[periods[0]].toLowerCase()}`}{' '}
                for now.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}

export function DateField({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="flex w-full flex-col gap-1.5 sm:w-44">
      <label htmlFor={id} className="text-xs font-medium text-[#5C5878]">
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-md border border-[#DDD9E8] bg-white px-3 text-sm text-[#2D2061] outline-none focus:border-[#2D2061] focus:ring-2 focus:ring-[#2D2061]/10"
      />
    </div>
  )
}
