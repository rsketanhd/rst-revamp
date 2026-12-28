import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ChevronDown, Download } from 'lucide-react'
import { PageContainer, PageHeader } from '../components/layout'
import { ReportChartPanel, ReportDateRangeField } from '../components/reports'
import {
  Button,
  Collapse,
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTablePaginationBar,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  Pagination,
  toast,
} from '../components/ui'
import { getCandidates } from '../data/candidates'
import {
  USAGE_FEATURE_OPTIONS,
  USAGE_RANGE_OPTIONS,
  USAGE_USER_OPTIONS,
  filterUsageEvents,
  formatUsageTimestamp,
  getSensitiveAccessLog,
  inRange,
  type UsageEvent,
  type UsageFilters,
  type UsageRange,
  type UsageUser,
} from '../data/usageReport'
import { cn } from '../lib/cn'

const formatCount = (n: number) => n.toLocaleString('en-GB')

function downloadCsv(filename: string, header: string[], rows: Array<Array<string | number>>) {
  const escape = (cell: string | number) => `"${String(cell).replace(/"/g, '""')}"`
  const csv = [header, ...rows].map((row) => row.map(escape).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

/** Paging state for a list, reset to page 1 whenever the list changes. */
function usePaged<T>(items: T[], initialRows = 10) {
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(initialRows)
  const totalPages = Math.max(1, Math.ceil(items.length / rowsPerPage))
  const currentPage = Math.min(page, totalPages)
  return {
    pageItems: items.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage),
    footer:
      items.length > 0 ? (
        <DataTablePaginationBar
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(next) => {
            setRowsPerPage(next)
            setPage(1)
          }}
          pagination={
            <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
          }
        />
      ) : null,
    resetPage: () => setPage(1),
  }
}

/**
 * Usage Report — every feature consumption event against the plan limits,
 * plus who opened sensitive data. Read-only: limits are managed by
 * Recruitment Smart.
 */
export function UsageReportPage() {
  const [filters, setFilters] = useState<UsageFilters>({
    range: 'last-30',
    feature: '',
    user: '',
  })
  const [sensitiveOpen, setSensitiveOpen] = useState(false)

  const events = useMemo(() => filterUsageEvents(filters), [filters])
  const usage = usePaged(events)

  const sensitive = useMemo(() => {
    const names = getCandidates().map((c) => c.name)
    return getSensitiveAccessLog(names).filter(
      (e) => inRange(e.at, filters.range) && (!filters.user || e.user.id === filters.user),
    )
  }, [filters.range, filters.user])
  const sensitivePaged = usePaged(sensitive)

  function patchFilters(patch: Partial<UsageFilters>) {
    setFilters((current) => ({ ...current, ...patch }))
    usage.resetPage()
    sensitivePaged.resetPage()
  }

  function exportUsage() {
    downloadCsv(
      'usage-log.csv',
      ['Timestamp', 'User', 'Email', 'Feature', 'Action', 'Qty', 'Consumed after', 'Remaining', 'Breach'],
      events.map((e) => [
        formatUsageTimestamp(e.at),
        e.user.name,
        e.user.email ?? '',
        e.feature.label,
        e.feature.action,
        e.quantity,
        e.consumedAfter,
        e.remaining === null ? 'Unlimited' : e.remaining,
        e.breach ? 'Yes' : 'No',
      ]),
    )
    toast.success(`Downloaded ${formatCount(events.length)} usage events.`, {
      title: 'Download CSV',
    })
  }

  function exportSensitive() {
    downloadCsv(
      'sensitive-data-access-log.csv',
      ['Timestamp', 'User', 'Email', 'Item', 'Record'],
      sensitive.map((e) => [
        formatUsageTimestamp(e.at),
        e.user.name,
        e.user.email ?? '',
        e.itemType,
        e.record,
      ]),
    )
    toast.success(`Downloaded ${formatCount(sensitive.length)} access entries.`, {
      title: 'Download CSV',
    })
  }

  return (
    <PageContainer contentClassName="gap-5">
      <div>
        <Link
          to="/reports#leadership-reports"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--sx-neutral-900)] transition-colors hover:text-[var(--sx-neutral-800)]"
        >
          <ArrowLeft className="size-4" strokeWidth={2} aria-hidden="true" />
          Go Back to Reports
        </Link>
      </div>

      <PageHeader
        title="Usage Report"
        subtitle="Your workspace's feature consumption against its plan limits. Read-only — limits are managed by Recruitment Smart."
      />

      <div className="shrink-0 rounded-xl bg-white px-4 py-4 sm:px-5 border border-line">
        <div className="grid gap-4 sm:grid-cols-3">
          <ReportDateRangeField
            id="usage-range"
            label="Date range"
            value={filters.range}
            options={USAGE_RANGE_OPTIONS}
            onChange={(value) => patchFilters({ range: value as UsageRange })}
          />
          <ReportDateRangeField
            id="usage-feature"
            label="Feature"
            value={filters.feature}
            options={USAGE_FEATURE_OPTIONS}
            onChange={(feature) => patchFilters({ feature })}
          />
          <ReportDateRangeField
            id="usage-user"
            label="User"
            value={filters.user}
            options={USAGE_USER_OPTIONS}
            onChange={(user) => patchFilters({ user })}
          />
        </div>
      </div>

      <ReportChartPanel
        title="Usage Log"
        toolbar={
          <>
            <p className="text-[13px] text-[var(--sx-neutral-600)]">
              Every consumption event, newest first. Filter by date range and
              feature, and download the full record.
            </p>
            <Button
              type="button"
              onClick={exportUsage}
              disabled={events.length === 0}
              className="!h-10 shrink-0 !rounded-md !bg-[var(--sx-action)] px-4 text-sm font-semibold text-white hover:!bg-[var(--sx-action-hover)]"
            >
              <Download className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Download CSV
            </Button>
          </>
        }
      >
        <DataTable minWidthClassName="min-w-[64rem]" footer={usage.footer}>
          <DataTableHead>
            <DataTableTh>Timestamp</DataTableTh>
            <DataTableTh>User</DataTableTh>
            <DataTableTh>Feature</DataTableTh>
            <DataTableTh>Action</DataTableTh>
            <DataTableTh className="text-right">Qty</DataTableTh>
            <DataTableTh className="text-right">Consumed After</DataTableTh>
            <DataTableTh className="text-right">Remaining</DataTableTh>
            <DataTableTh>Breach</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {usage.pageItems.length === 0 ? (
              <DataTableEmpty colSpan={8}>No usage in this date range.</DataTableEmpty>
            ) : (
              usage.pageItems.map((event) => <UsageRow key={event.id} event={event} />)
            )}
          </DataTableBody>
        </DataTable>
      </ReportChartPanel>

      {/* Sensitive data access log */}
      <section className="shrink-0 overflow-hidden rounded-xl border border-[var(--sx-neutral-200)] bg-white">
        <button
          type="button"
          onClick={() => setSensitiveOpen((open) => !open)}
          aria-expanded={sensitiveOpen}
          className="flex w-full items-start justify-between gap-3 bg-white px-4 py-3.5 text-left sm:px-5"
        >
          <span>
            <span className="flex items-center gap-2 text-base font-bold text-[var(--sx-neutral-900)]">
              Sensitive data access log
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--sx-neutral-600)] ring-1 ring-inset ring-[var(--sx-neutral-200)]">
                {formatCount(sensitive.length)}
              </span>
            </span>
            <span className="mt-0.5 block text-[13px] text-[var(--sx-neutral-600)]">
              Who opened offer compensation, candidate PII, internal notes,
              rejection reasons or interview assessments — one entry per person,
              item and 10 minutes.
            </span>
          </span>
          <ChevronDown
            className={cn(
              'mt-1 size-4 shrink-0 text-[var(--sx-neutral-600)] transition-transform duration-200',
              sensitiveOpen && 'rotate-180',
            )}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
        <Collapse open={sensitiveOpen}>
          <div className="flex flex-col gap-4 border-t border-[var(--sx-neutral-100)] p-4 sm:p-5">
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={exportSensitive}
                disabled={sensitive.length === 0}
                className="!h-10 !rounded-md !border-[var(--sx-neutral-300)] bg-white px-4 text-sm font-semibold text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]"
              >
                <Download className="size-4" strokeWidth={1.75} aria-hidden="true" />
                Download CSV
              </Button>
            </div>
            <DataTable minWidthClassName="min-w-[44rem]" footer={sensitivePaged.footer}>
              <DataTableHead>
                <DataTableTh>Timestamp</DataTableTh>
                <DataTableTh>User</DataTableTh>
                <DataTableTh>Item Opened</DataTableTh>
                <DataTableTh>Record</DataTableTh>
              </DataTableHead>
              <DataTableBody>
                {sensitivePaged.pageItems.length === 0 ? (
                  <DataTableEmpty colSpan={4}>
                    No sensitive data was opened in this date range.
                  </DataTableEmpty>
                ) : (
                  sensitivePaged.pageItems.map((entry) => (
                    <DataTableRow key={entry.id}>
                      <DataTableTd muted>{formatUsageTimestamp(entry.at)}</DataTableTd>
                      <DataTableTd>
                        <UserCell user={entry.user} />
                      </DataTableTd>
                      <DataTableTd>
                        <span className="inline-flex rounded-full bg-[var(--sx-primary-50)] px-2.5 py-1 text-[12px] font-semibold text-[var(--sx-neutral-900)]">
                          {entry.itemType}
                        </span>
                      </DataTableTd>
                      <DataTableTd strong>{entry.record}</DataTableTd>
                    </DataTableRow>
                  ))
                )}
              </DataTableBody>
            </DataTable>
          </div>
        </Collapse>
      </section>
    </PageContainer>
  )
}

function UserCell({ user }: { user: UsageUser }) {
  return (
    <span className="flex flex-col">
      <span className="font-medium text-[var(--sx-neutral-900)]">{user.name}</span>
      {user.email ? <span className="text-[12px] text-[var(--sx-neutral-500)]">{user.email}</span> : null}
    </span>
  )
}

function UsageRow({ event }: { event: UsageEvent }) {
  return (
    <DataTableRow>
      <DataTableTd muted>{formatUsageTimestamp(event.at)}</DataTableTd>
      <DataTableTd>
        <UserCell user={event.user} />
      </DataTableTd>
      <DataTableTd>{event.feature.label}</DataTableTd>
      <DataTableTd muted>{event.feature.action}</DataTableTd>
      <DataTableTd className="text-right tabular-nums">{event.quantity}</DataTableTd>
      <DataTableTd className="text-right tabular-nums">{formatCount(event.consumedAfter)}</DataTableTd>
      <DataTableTd className="text-right tabular-nums">
        {event.remaining === null ? (
          <span title="Unlimited" aria-label="Unlimited">∞</span>
        ) : (
          formatCount(event.remaining)
        )}
      </DataTableTd>
      <DataTableTd>
        <span
          className={cn(
            'inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none tracking-[0.04em]',
            event.breach ? 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-500)]' : 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-600)]',
          )}
        >
          {event.breach ? 'YES' : 'NO'}
        </span>
      </DataTableTd>
    </DataTableRow>
  )
}
