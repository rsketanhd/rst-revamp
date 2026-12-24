import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Download, SearchX } from 'lucide-react'
import { PageContainer } from '../components/layout/PageContainer'
import { PageHeader } from '../components/layout/PageHeader'
import {
  AuditLogFigures,
  AuditLogFilters,
  AuditLogTable,
  ChangeDetailsPanel,
  useAuditLogView,
} from '../components/reports/audit-log'
import {
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
} from '../components/reports/score-accuracy'
import { Button, Tooltip, toast } from '../components/ui'
import { LOG_TIME_ZONE, buildAuditLogReport, type AuditChange } from '../data/auditLog'
import { downloadCsv } from '../lib/downloadCsv'

/** One row for each setting that changed. */
function exportChanges(changes: AuditChange[]) {
  downloadCsv(
    'audit-log.csv',
    [
      'Reference',
      'Date',
      `Time (${LOG_TIME_ZONE})`,
      'Changed by',
      'Area',
      'What changed',
      'Setting',
      'Before',
      'After',
      'IP address',
    ],
    changes.flatMap(({ id, date, time, who, area, kind, title, fields, ip }) =>
      fields.map(({ name, before = '', value }) => [
        id,
        date,
        time,
        who,
        area,
        title,
        name,
        // Something removed had its value before, and has none after
        kind === 'removed' ? value : before,
        kind === 'removed' ? '' : value,
        ip,
      ]),
    ),
  )
}

/** Audit Log: who changed which settings, when, and what the values were. */
export function AuditLogPage() {
  const view = useAuditLogView()
  const { filters, oldestFirst, clearFilters, clearLabel } = view
  const report = useMemo(() => buildAuditLogReport(filters), [filters])
  const changes = useMemo(
    () => (oldestFirst ? [...report.changes].reverse() : report.changes),
    [report, oldestFirst],
  )
  const [openChange, setOpenChange] = useState<AuditChange | null>(null)
  const isEmpty = changes.length === 0

  return (
    <PageContainer contentClassName="gap-5">
      <div className="shrink-0">
        <Link
          to="/reports#leadership-reports"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2D2061] transition-colors hover:text-[#241a52]"
        >
          <ArrowLeft className="size-4" strokeWidth={2} aria-hidden="true" />
          Go Back to Reports
        </Link>
      </div>

      <PageHeader
        title="Audit Log"
        subtitle="Who changed your settings, when, and what the values were before and after."
        actions={
          <Tooltip
            content="Has every change in your current filters, with the values before and after."
            side="bottom"
            align="end"
            maxWidth={240}
            className="w-full sm:w-auto"
          >
            <Button
              type="button"
              variant="outline"
              disabled={isEmpty}
              onClick={() => {
                exportChanges(changes)
                toast.success('Your file is downloading.', { title: 'Audit Log' })
              }}
              className={OUTLINE_BUTTON_CLASS}
            >
              <Download className="size-4" aria-hidden="true" />
              Export CSV
            </Button>
          </Tooltip>
        }
      />

      <AuditLogFilters view={view} />

      {isEmpty ? (
        <section className="flex shrink-0 flex-col items-center rounded-xl border border-[#E4E1EE] bg-white px-4 py-12 text-center">
          <SearchX className="size-8 text-[#5C5878]" strokeWidth={1.5} aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-[#2D2061]">No changes match these filters</h2>
          <p className="mt-1 max-w-[29rem] text-sm leading-relaxed text-[#5C5878]">
            Try fewer words, another area or a longer period. Changes are kept for 2 years.
          </p>
          <Button
            type="button"
            onClick={clearFilters}
            className={`mt-5 ${PRIMARY_BUTTON_CLASS}`}
          >
            {clearLabel}
          </Button>
        </section>
      ) : (
        <>
          <AuditLogFigures report={report} view={view} />
          <AuditLogTable changes={changes} view={view} onOpen={setOpenChange} />
        </>
      )}

      <ChangeDetailsPanel
        change={openChange}
        changes={changes}
        onMove={setOpenChange}
        onClose={() => setOpenChange(null)}
      />
    </PageContainer>
  )
}
