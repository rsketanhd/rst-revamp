import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Info, Mail } from 'lucide-react'
import { PageContainer, PageHeader } from '../components/layout'
import {
  JobStatisticsAdditionalFiltersPanel,
  ReportChartPanel,
  ReportSegmentedTabs,
  ReportSimpleTable,
  ReportDateRangeField,
  ReportMetricGrid,
  countActiveAdditionalFilters,
  type JobStatisticsAdditionalFilters,
} from '../components/reports'
import {
  Button,
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  Select,
  Tooltip,
  toast,
} from '../components/ui'
import { OfferStatusBadge } from '../components/offers/OfferStatusBadge'
import { cn } from '../lib/cn'
import { FilterCtaButton } from '../components/ui/FilterCtaButton'
import {
  DEFAULT_OFFER_CREATED_RANGE,
  OFFER_FUNNEL_BASIS_OPTIONS,
  OFFER_SOURCE_DISPLAY_OPTIONS,
  OFFER_SOURCE_GROUPING_OPTIONS,
  OFFER_CREATED_RANGE_OPTIONS,
  OFFER_REPORT_DEPARTMENTS,
  OFFER_REPORT_RECRUITERS,
  UNOPENED_OFFER_DAYS,
  type OfferFunnelBasis,
  type OfferFunnelChip,
  type OfferFunnelStep,
  type OfferSourceGrouping,
  type OfferStopReason,
  getOfferFunnel,
  getOfferSources,
  getOfferStopReasons,
  getOfferManagementMetrics,
  getUnopenedSentOffers,
} from '../data/offerManagementReport'

const EMPTY_ADDITIONAL_FILTERS: JobStatisticsAdditionalFilters = {
  department: '',
  location: '',
  employmentType: '',
  source: '',
}

/** Each active additional filter narrows the counts a little. */
function additionalFactor(filters: JobStatisticsAdditionalFilters): number {
  return Math.pow(0.85, countActiveAdditionalFilters(filters))
}

/**
 * Offer Management report — offer volume, conversion and speed.
 */
export function OfferManagementReportPage() {
  const [range, setRange] = useState(DEFAULT_OFFER_CREATED_RANGE)
  const [department, setDepartment] = useState('all')
  const [recruiter, setRecruiter] = useState('all')
  const [additionalFilters, setAdditionalFilters] =
    useState<JobStatisticsAdditionalFilters>(EMPTY_ADDITIONAL_FILTERS)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const additionalFilterCount = countActiveAdditionalFilters(additionalFilters)

  const navigate = useNavigate()
  const reportFilters = useMemo(
    () => ({
      range,
      department,
      recruiter,
      extraFactor: additionalFactor(additionalFilters),
    }),
    [range, department, recruiter, additionalFilters],
  )
  const metrics = useMemo(
    () => getOfferManagementMetrics(reportFilters),
    [reportFilters],
  )
  const unopened = getUnopenedSentOffers(reportFilters)
  const funnel = useMemo(() => getOfferFunnel(reportFilters), [reportFilters])
  const [funnelBasis, setFunnelBasis] = useState<OfferFunnelBasis>('created')
  const stopReasons = useMemo(
    () => getOfferStopReasons(reportFilters),
    [reportFilters],
  )
  const [sourceGrouping, setSourceGrouping] =
    useState<OfferSourceGrouping>('recruiter')
  const [sourceDisplay, setSourceDisplay] = useState('diagram')
  const sourceRows = useMemo(
    () => getOfferSources(reportFilters, sourceGrouping),
    [reportFilters, sourceGrouping],
  )
  const sourceTotal = funnel[0]?.count ?? 0
  const sourceColumnHeader =
    OFFER_SOURCE_GROUPING_OPTIONS.find((o) => o.value === sourceGrouping)
      ?.label.replace('By ', '')
      .replace(/^./, (c) => c.toUpperCase()) ?? ''

  return (
    <PageContainer contentClassName="gap-5">
      <div>
        <Link
          to="/reports#module-reports"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--sx-neutral-900)] transition-colors hover:text-[var(--sx-neutral-800)]"
        >
          <ArrowLeft className="size-4" strokeWidth={2} aria-hidden="true" />
          Go Back to Reports
        </Link>
      </div>

      <PageHeader
        title="Offer Management"
        subtitle="Track offer volume, acceptance and how quickly offers move."
        actions={
          <Button
            type="button"
            onClick={() =>
              toast.success('Preparing export for Offer Management.', {
                title: 'Export All',
              })
            }
            className="!h-10 !rounded-md !bg-[var(--sx-action)] px-5 text-sm font-semibold text-white hover:!bg-[var(--sx-action-hover)]"
          >
            Export All
          </Button>
        }
      />

      {/* Filters — same strip styling as the other reports */}
      <div className="rounded-xl bg-white px-4 py-4 sm:px-5 border border-line">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-5">
          <div className="min-w-0 flex-1">
            <ReportDateRangeField
              id="offer-report-created"
              label="Offer created"
              value={range}
              options={OFFER_CREATED_RANGE_OPTIONS}
              onChange={setRange}
            />
          </div>
          <div className="min-w-0 flex-1">
            <ReportDateRangeField
              id="offer-report-department"
              label="Department"
              value={department}
              options={OFFER_REPORT_DEPARTMENTS}
              onChange={setDepartment}
            />
          </div>
          <div className="min-w-0 flex-1">
            <ReportDateRangeField
              id="offer-report-recruiter"
              label="Recruiter"
              value={recruiter}
              options={OFFER_REPORT_RECRUITERS}
              onChange={setRecruiter}
            />
          </div>
          <FilterCtaButton
            label="Additional filters"
            count={additionalFilterCount}
            onClick={() => setFiltersOpen(true)}
            className="!h-11 !rounded-md !border-[var(--sx-neutral-900)] !font-semibold"
          />
        </div>
      </div>

      <ReportMetricGrid
        items={metrics}
        className="sm:grid-cols-4 xl:grid-cols-7"
      />

      {unopened > 0 ? (
        <UnopenedOffersAlert
          count={unopened}
          onView={() =>
            navigate('/offer-management', { state: { statuses: ['sent'] } })
          }
        />
      ) : null}

      <ReportChartPanel
        title="Where offers ended up"
        toolbar={
          <>
            <p className="text-[13px] text-[var(--sx-neutral-600)]">
              Each step shows how many offers got this far, and what happened
              to the ones that stopped.
            </p>
            <ReportSegmentedTabs
              aria-label="Percentage basis"
              value={funnelBasis}
              options={OFFER_FUNNEL_BASIS_OPTIONS}
              onChange={setFunnelBasis}
              className="shrink-0"
            />
          </>
        }
      >
        <ol className="grid gap-4 md:grid-cols-3">
          {funnel.map((step, index) => {
            const base =
              index === 0
                ? step.count
                : funnelBasis === 'created'
                  ? funnel[0].count
                  : funnel[index - 1].count
            return (
              <OfferFunnelCard
                key={step.id}
                step={step}
                position={index + 1}
                percent={base > 0 ? Math.round((step.count / base) * 100) : 0}
                percentLabel={
                  index === 0
                    ? ''
                    : funnelBasis === 'created'
                      ? 'of created'
                      : 'of previous'
                }
              />
            )
          })}
        </ol>
      </ReportChartPanel>

      <ReportChartPanel
        title="Why offers didn't go through"
        toolbar={
          <p className="text-[13px] text-[var(--sx-neutral-600)]">
            Every offer that stopped, with the reason recorded and when it
            happened.
          </p>
        }
      >
        <DataTable minWidthClassName="min-w-[36rem]">
          <DataTableHead>
            <DataTableTh>Reason</DataTableTh>
            <DataTableTh>What happened</DataTableTh>
            <DataTableTh className="text-right">Offers</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {stopReasons.length === 0 ? (
              <DataTableEmpty colSpan={3}>
                No offers stopped for the selected filters.
              </DataTableEmpty>
            ) : (
              stopReasons.map((row) => (
                <DataTableRow key={row.id}>
                  <DataTableTd
                    className={cn(
                      'whitespace-normal',
                      row.systemRecorded && '!text-[var(--sx-neutral-500)]',
                    )}
                    strong={!row.systemRecorded}
                  >
                    {row.reason}
                  </DataTableTd>
                  <DataTableTd>
                    <StopOutcomeTag row={row} />
                  </DataTableTd>
                  <DataTableTd strong className="text-right tabular-nums">
                    {row.offers}
                  </DataTableTd>
                </DataTableRow>
              ))
            )}
          </DataTableBody>
        </DataTable>
      </ReportChartPanel>

      <ReportChartPanel
        title="Who and where offers come from"
        toolbar={
          <div className="flex w-full flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
            <div className="flex flex-col gap-2">
              <ReportSegmentedTabs
                aria-label="Offer source grouping"
                value={sourceGrouping}
                options={OFFER_SOURCE_GROUPING_OPTIONS}
                onChange={setSourceGrouping}
              />
              <p className="text-[13px] text-[var(--sx-neutral-600)]">
                Bars show each row&apos;s share of all {sourceTotal}{' '}
                {sourceTotal === 1 ? 'offer' : 'offers'}.
              </p>
            </div>
            <div className="w-full sm:w-40">
              <Select
                id="offer-source-display-by"
                label="Display by"
                options={OFFER_SOURCE_DISPLAY_OPTIONS}
                value={sourceDisplay}
                placeholder="Select"
                onChange={(e) => setSourceDisplay(e.target.value)}
                className="!h-10 bg-white"
              />
            </div>
          </div>
        }
      >
        {sourceRows.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--sx-neutral-200)] px-4 py-8 text-center text-sm text-[var(--sx-neutral-500)]">
            No offers match the current filters.
          </p>
        ) : sourceDisplay === 'table' ? (
          <ReportSimpleTable
            columns={[
              { key: 'rank', header: '#' },
              { key: 'name', header: sourceColumnHeader },
              { key: 'offers', header: 'Offers', align: 'right' },
              { key: 'share', header: 'Share', align: 'right' },
            ]}
            rows={sourceRows.map((row, index) => ({
              rank: index + 1,
              name: row.label,
              offers: row.offers,
              share: `${row.share}%`,
            }))}
          />
        ) : (
          <ol className="divide-y divide-[var(--sx-neutral-100)]">
            {sourceRows.map((row, index) => (
              <li
                key={row.id}
                className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 py-2.5 sm:grid-cols-[1.5rem_minmax(0,14rem)_minmax(0,1fr)_2.5rem_3.5rem] sm:gap-x-4"
              >
                <span className="text-[12px] tabular-nums text-[var(--sx-neutral-500)]">
                  {index + 1}
                </span>
                <span className="truncate text-sm font-medium text-[var(--sx-neutral-900)]" title={row.label}>
                  {row.label}
                </span>
                <div
                  className="col-span-3 col-start-1 h-2 overflow-hidden rounded-full bg-[var(--sx-neutral-100)] sm:col-span-1 sm:col-start-auto"
                  role="img"
                  aria-label={`${row.label}: ${row.share}% of offers`}
                >
                  <div
                    className="h-full rounded-full bg-[var(--sx-primary-600)] transition-[width] duration-300"
                    style={{ width: `${row.share}%` }}
                  />
                </div>
                <span className="row-start-1 col-start-3 text-right text-sm font-bold tabular-nums text-[var(--sx-neutral-900)] sm:row-start-auto sm:col-start-auto">
                  {row.offers}
                  <span className="ml-2 text-[12px] font-normal text-[var(--sx-neutral-500)] sm:hidden">
                    {row.share}%
                  </span>
                </span>
                <span className="hidden text-right text-[12px] tabular-nums text-[var(--sx-neutral-500)] sm:block">
                  {row.share}%
                </span>
              </li>
            ))}
          </ol>
        )}
      </ReportChartPanel>

      <JobStatisticsAdditionalFiltersPanel
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        value={additionalFilters}
        onApply={setAdditionalFilters}
      />
    </PageContainer>
  )
}

/** Warning banner for sent offers that have not been opened for a while. */
function UnopenedOffersAlert({
  count,
  onView,
}: {
  count: number
  onView: () => void
}) {
  const offerWord = count === 1 ? 'offer' : 'offers'
  return (
    <section
      role="status"
      className="flex flex-col gap-3 rounded-xl border border-[var(--sx-warning-200)] bg-[var(--sx-warning-50)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-[var(--sx-warning-600)]">
          <Mail className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-bold text-[var(--sx-neutral-900)]">
              {count} sent {offerWord} not opened
            </h2>
            <Tooltip
              content={`Counts offers in Sent status that the candidate has not opened within ${UNOPENED_OFFER_DAYS} days of sending. Following up early helps avoid offers expiring unseen.`}
              side="bottom"
              maxWidth={260}
            >
              <button
                type="button"
                aria-label="About unopened offers"
                className="grid size-5 place-items-center rounded-full text-[var(--sx-neutral-500)] transition-colors hover:text-[var(--sx-neutral-900)]"
              >
                <Info className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </Tooltip>
          </div>
          <p className="mt-0.5 text-[13px] text-[var(--sx-neutral-600)]">
            {count} {offerWord} {count === 1 ? 'has' : 'have'} sat in Sent for
            more than {UNOPENED_OFFER_DAYS} days without being opened.
          </p>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={onView}
        className="!h-10 shrink-0 !rounded-md !border-[var(--sx-neutral-300)] bg-white px-4 text-sm font-semibold text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]"
      >
        View sent offers
        <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
      </Button>
    </section>
  )
}

/** One funnel step: count, progress bar, and where the others stopped. */
function OfferFunnelCard({
  step,
  position,
  percent,
  percentLabel,
}: {
  step: OfferFunnelStep
  position: number
  percent: number
  percentLabel: string
}) {
  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--sx-neutral-200)] bg-white">
      <div className="flex-1 px-4 pb-4 pt-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-[var(--sx-neutral-900)]">
            {position}. {step.title}
          </h3>
          <span className="shrink-0 text-[12px] font-semibold tabular-nums text-[var(--sx-neutral-600)]">
            {percent}%{percentLabel ? ` ${percentLabel}` : ''}
          </span>
        </div>
        <p className="mt-1 text-3xl font-bold tabular-nums text-[var(--sx-neutral-900)]">
          {step.count}
        </p>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--sx-neutral-100)]"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${step.title} ${percent}%`}
        >
          <div
            className="h-full rounded-full bg-[var(--sx-primary-600)] transition-[width] duration-300"
            style={{ width: `${Math.min(100, percent)}%` }}
          />
        </div>
      </div>
      <div className="border-t border-[var(--sx-neutral-100)] bg-white px-4 py-3">
        <p className="text-[12px] font-semibold text-[var(--sx-neutral-600)]">
          {step.outcomeTitle}
        </p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {step.outcomes.map((chip) => (
            <OutcomeChip key={chip.id} chip={chip} />
          ))}
        </ul>
      </div>
    </li>
  )
}

function OutcomeChip({ chip }: { chip: OfferFunnelChip }) {
  const muted = chip.count === 0
  return (
    <li
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px]',
        muted
          ? 'bg-white text-[var(--sx-neutral-500)] ring-1 ring-inset ring-[var(--sx-neutral-200)]'
          : chip.tone === 'warning'
            ? 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-600)]'
            : 'bg-[var(--sx-primary-50)] text-[var(--sx-neutral-900)]',
      )}
    >
      <span className="font-bold tabular-nums">{chip.count}</span>
      {chip.label}
    </li>
  )
}

/** Offer status badge (same as the Offers list), plus when it happened. */
function StopOutcomeTag({ row }: { row: OfferStopReason }) {
  return (
    <span className="inline-flex items-center gap-2">
      {row.outcome === 'rescinded' ? (
        // Not an Offers list status, so styled to match its badges
        <span className="inline-flex items-center rounded-full bg-[var(--sx-warning-50)] px-2.5 py-1 text-[11px] font-semibold leading-none tracking-[0.04em] text-[var(--sx-warning-600)]">
          RESCINDED
        </span>
      ) : (
        <OfferStatusBadge status={row.outcome} />
      )}
      {row.timing ? (
        <span className="text-[12px] text-[var(--sx-neutral-600)]">{row.timing}</span>
      ) : null}
    </span>
  )
}
