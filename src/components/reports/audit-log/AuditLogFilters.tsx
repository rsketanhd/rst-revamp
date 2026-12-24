import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AlertTriangle, Search } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { Button, FilterCtaButton } from '../../ui'
import { ReportDateRangeField } from '../ReportDateRangeField'
import { DateField } from '../score-accuracy/ScoreReportFilters'
import { OUTLINE_BUTTON_CLASS } from '../score-accuracy/parts'
import {
  AREA_GROUPS,
  AUDIT_PERIOD_LABELS,
  AUDIT_TEAM_LABELS,
  DEFAULT_AUDIT_FILTERS,
  countAuditFilters,
  getAreasInGroup,
  getAuditPeople,
  hasWrongAuditDates,
  isInTeam,
  toGroupValue,
  type AuditFilters,
  type AuditPeriod,
  type AuditTeam,
} from '../../../data/auditLog'
import { plural } from '../../../data/scoreAccuracy'

export const PAGE_SIZES = [10, 25, 50]
const DEFAULT_PAGE_SIZE = 25

const AREA_OPTIONS = AREA_GROUPS.map(({ id, label }) => ({
  label,
  options: [
    { value: toGroupValue(id), label: `All ${label.toLowerCase()}` },
    ...getAreasInGroup(id).map((name) => ({ value: name, label: name })),
  ],
}))
const AREA_VALUES = AREA_OPTIONS.flatMap(({ options }) => options.map(({ value }) => value))
const PERIODS = Object.keys(AUDIT_PERIOD_LABELS) as AuditPeriod[]
const TEAMS = Object.keys(AUDIT_TEAM_LABELS) as AuditTeam[]

function readFilters(params: URLSearchParams): AuditFilters {
  const read = <T extends string>(key: keyof AuditFilters, allowed: T[], fallback: T): T =>
    allowed.find((value) => value === params.get(key)) ?? fallback
  const readDate = (key: 'from' | 'to') => {
    const value = params.get(key) ?? ''
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ''
  }
  return {
    search: params.get('search') ?? '',
    area: read('area', AREA_VALUES, ''),
    who: read('who', getAuditPeople(), ''),
    team: read('team', TEAMS, ''),
    period: read('period', PERIODS, 'any'),
    from: readDate('from'),
    to: readDate('to'),
  }
}

/** Filters, order and page live in the address, so Back returns to the same view. */
export function useAuditLogView() {
  const [params, setParams] = useSearchParams()
  const query = params.toString()
  const filters = useMemo(() => readFilters(new URLSearchParams(query)), [query])
  const filterCount = countAuditFilters(filters)
  const size = PAGE_SIZES.find((value) => String(value) === params.get('size'))

  function write(change: Record<string, string>) {
    const defaults: Record<string, string> = {
      ...DEFAULT_AUDIT_FILTERS,
      order: 'newest',
      size: String(DEFAULT_PAGE_SIZE),
      page: '1',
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
    filters,
    filterCount,
    oldestFirst: params.get('order') === 'oldest',
    pageSize: size ?? DEFAULT_PAGE_SIZE,
    page: Math.max(1, Math.floor(Number(params.get('page'))) || 1),
    /** A new filter always starts from the first page. */
    update: (change: Partial<AuditFilters>) => write({ ...change, page: '' }),
    setOldestFirst: (oldest: boolean) => write({ order: oldest ? 'oldest' : '', page: '' }),
    setPage: (page: number) => write({ page: String(page) }),
    /** Keeps the first change on screen in view. */
    setPageSize: (next: number, firstShown: number) =>
      write({ size: String(next), page: String(Math.floor(firstShown / next) + 1) }),
    clearFilters: () => write({ ...DEFAULT_AUDIT_FILTERS, page: '' }),
    clearLabel: `Clear ${plural(filterCount, 'filter')}`,
  }
}

export type AuditLogView = ReturnType<typeof useAuditLogView>

/** Same filter bar as the other reports, with a search and an area list. */
export function AuditLogFilters({ view }: { view: AuditLogView }) {
  const { filters, filterCount, update, clearFilters, clearLabel } = view
  const [open, setOpen] = useState(false)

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
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.7fr_repeat(4,minmax(0,1fr))]">
          <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2 xl:col-span-1">
            <label htmlFor="audit-search" className="text-xs font-medium text-[#5C5878]">
              Search
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#5C5878]"
                aria-hidden="true"
              />
              <input
                id="audit-search"
                type="search"
                value={filters.search}
                placeholder="Action, person, value or IP address"
                onChange={(event) => update({ search: event.target.value })}
                className="h-11 w-full rounded-md border border-[#ddd9e8] bg-white pl-10 pr-3 text-sm text-[#2D2061] outline-none transition-colors placeholder:text-[#5C5878] focus:border-[#2D2061] focus:ring-2 focus:ring-[#2D2061]/10"
              />
            </div>
          </div>
          <ReportDateRangeField
            id="audit-area"
            label="Area"
            value={filters.area}
            options={[{ value: '', label: 'All areas' }]}
            groups={AREA_OPTIONS}
            onChange={(area) => update({ area })}
          />
          <ReportDateRangeField
            id="audit-who"
            label="Changed by"
            value={filters.who}
            options={[
              { value: '', label: 'Everyone' },
              ...getAuditPeople().map((name) => ({ value: name, label: name })),
            ]}
            onChange={(who) =>
              update({ who, team: !who || isInTeam(who, filters.team) ? filters.team : '' })
            }
          />
          <ReportDateRangeField
            id="audit-team"
            label="Team"
            value={filters.team}
            options={TEAMS.map((value) => ({ value, label: AUDIT_TEAM_LABELS[value] }))}
            onChange={(value) => {
              const team = TEAMS.find((item) => item === value) ?? ''
              update({ team, who: isInTeam(filters.who, team) ? filters.who : '' })
            }}
          />
          <ReportDateRangeField
            id="audit-period"
            label="Date"
            value={filters.period}
            options={PERIODS.map((value) => ({ value, label: AUDIT_PERIOD_LABELS[value] }))}
            onChange={(value) => update({ period: PERIODS.find((item) => item === value) })}
          />
        </div>
        {filterCount > 0 ? (
          <div className="mt-3 flex flex-wrap items-end gap-3">
            {filters.period === 'custom' ? (
              <>
                <DateField
                  id="audit-from"
                  label="From"
                  value={filters.from}
                  onChange={(from) => update({ from })}
                />
                <DateField
                  id="audit-to"
                  label="To"
                  value={filters.to}
                  onChange={(to) => update({ to })}
                />
              </>
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className={OUTLINE_BUTTON_CLASS}
            >
              {clearLabel}
            </Button>
            {hasWrongAuditDates(filters) ? (
              <p
                role="alert"
                className="flex min-h-10 items-center gap-2 text-sm font-semibold text-[#A3261C]"
              >
                <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                “From” must be before “To”. Showing any time for now.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
