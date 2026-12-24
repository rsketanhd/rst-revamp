import { useRef } from 'react'
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTablePaginationBar,
  DataTableRow,
  DataTableSortHeader,
  DataTableTd,
  DataTableTh,
  Pagination,
} from '../../ui'
import { ReportChartPanel } from '../ReportChartPanel'
import { LINK_CLASS, NOTE_CLASS } from '../score-accuracy/parts'
import { LOG_TIME_ZONE, summariseFields, type AuditChange } from '../../../data/auditLog'
import { formatReportDate, plural } from '../../../data/scoreAccuracy'
import { PAGE_SIZES, type AuditLogView } from './AuditLogFilters'

type OpenChange = (change: AuditChange) => void

export function AuditLogTable({
  changes,
  view,
  onOpen,
}: {
  /** In the order they are shown */
  changes: AuditChange[]
  view: AuditLogView
  onOpen: OpenChange
}) {
  const { oldestFirst, pageSize, setPage, setPageSize, setOldestFirst } = view
  const topRef = useRef<HTMLDivElement>(null)
  const total = changes.length
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(view.page, pages)
  const first = (page - 1) * pageSize
  const visible = changes.slice(first, first + pageSize)

  return (
    <div ref={topRef} className="shrink-0 scroll-mt-4">
      <ReportChartPanel
        title="Changes"
        description={`${plural(total, 'change')}, ${oldestFirst ? 'oldest' : 'newest'} first. Times are in India time (${LOG_TIME_ZONE}).`}
      >
        <div className="hidden md:block">
          <DataTable minWidthClassName="min-w-[40rem]">
            <DataTableHead>
              <DataTableSortHeader
                label="When"
                direction={oldestFirst ? 'asc' : 'desc'}
                onSort={() => setOldestFirst(!oldestFirst)}
              />
              <DataTableTh>Changed by</DataTableTh>
              <DataTableTh>Area</DataTableTh>
              <DataTableTh className="xl:w-[45%]">What changed</DataTableTh>
              <DataTableTh>Details</DataTableTh>
            </DataTableHead>
            <DataTableBody>
              {visible.map((change) => (
                <DataTableRow key={change.id}>
                  <DataTableTd>
                    {formatReportDate(change.date)}
                    <p className={NOTE_CLASS}>{change.time}</p>
                  </DataTableTd>
                  <DataTableTd className="whitespace-normal!">{change.who}</DataTableTd>
                  <DataTableTd className="whitespace-normal!">{change.area}</DataTableTd>
                  <DataTableTd className="whitespace-normal!">
                    <ChangeSummary change={change} />
                  </DataTableTd>
                  <DataTableTd>
                    <DetailsButton change={change} onOpen={onOpen} />
                  </DataTableTd>
                </DataTableRow>
              ))}
            </DataTableBody>
          </DataTable>
        </div>

        {/* On a phone each row is a small card, so nothing is cut off */}
        <ul className="divide-y divide-[#E4E1EE] md:hidden">
          {visible.map((change) => (
            <li key={change.id} className="py-3.5 first:pt-0">
              <ChangeSummary change={change} />
              <p className={`mt-1.5 ${NOTE_CLASS}`}>
                {formatReportDate(change.date)}, {change.time} · {change.who} · {change.area}
              </p>
              <DetailsButton change={change} onOpen={onOpen} />
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#E4E1EE] pt-4">
          <p role="status" className={NOTE_CLASS}>
            Showing {first + 1} to {first + visible.length} of {total}
          </p>
          <DataTablePaginationBar
            rowsPerPage={pageSize}
            rowsPerPageOptions={PAGE_SIZES}
            onRowsPerPageChange={(next) => setPageSize(next, first)}
            pagination={
              pages > 1 ? (
                <Pagination
                  page={page}
                  totalPages={pages}
                  onPageChange={(next) => {
                    setPage(next)
                    topRef.current?.scrollIntoView({ block: 'start' })
                  }}
                  className="md:ml-auto"
                />
              ) : null
            }
          />
        </div>
        <p className={NOTE_CLASS}>
          Changes made by Recruitment Smart are included. Passwords and keys are never shown.
          Changes are kept for 2 years.
        </p>
      </ReportChartPanel>
    </div>
  )
}

function ChangeSummary({ change }: { change: AuditChange }) {
  return (
    <>
      <p className="text-sm font-semibold text-[#1A1A2E]">{change.title}</p>
      <p className={NOTE_CLASS}>{summariseFields(change.fields)}</p>
    </>
  )
}

function DetailsButton({ change, onOpen }: { change: AuditChange; onOpen: OpenChange }) {
  return (
    <button
      type="button"
      aria-label={`See details: ${change.title}, ${formatReportDate(change.date)}, ${change.time}`}
      onClick={() => onOpen(change)}
      className={`min-h-8 text-[13px] ${LINK_CLASS}`}
    >
      See details
    </button>
  )
}
