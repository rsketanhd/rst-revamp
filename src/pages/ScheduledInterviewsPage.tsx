import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BellRing, CalendarClock, Eye, Search, Send, XCircle } from 'lucide-react'
import { PageContainer, PageHeader } from '../components/layout'
import { RescheduleInterviewPanel } from '../components/interviews/two-way/RescheduleInterviewPanel'
import { ViewScheduledInterviewPanel } from '../components/interviews/two-way/ViewScheduledInterviewPanel'
import {
  Button,
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTablePaginationBar,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  Modal,
  Pagination,
  SegmentedControl,
  StatusPillBadge,
  ThreeDotsMenu,
  toast,
  type StatusPillOption,
  type ThreeDotsMenuItem,
} from '../components/ui'
import { cn } from '../lib/cn'
import {
  getScheduledInterviews,
  INTERVIEW_PANEL,
  type ScheduledInterview,
  type ScheduledInterviewResult,
  type ScheduledInterviewStatus,
} from '../data/scheduledInterviews'

const STATUS_PILL: Record<ScheduledInterviewStatus, StatusPillOption> = {
  completed: { value: 'completed', label: 'Completed', className: 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]', dotClassName: 'bg-[var(--sx-success-600)]' },
  scheduled: { value: 'scheduled', label: 'Scheduled', className: 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-500)]', dotClassName: 'bg-[var(--sx-danger-500)]' },
  invited: { value: 'invited', label: 'Invited', className: 'bg-[var(--sx-info-50)] text-[var(--sx-info-600)]', dotClassName: 'bg-[var(--sx-info-600)]' },
  cancelled: { value: 'cancelled', label: 'Cancelled', className: 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-500)]', dotClassName: 'bg-[var(--sx-danger-500)]' },
}

const RESULT_PILL: Record<ScheduledInterviewResult, StatusPillOption> = {
  selected: { value: 'selected', label: 'Selected', className: 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]', dotClassName: 'bg-[var(--sx-success-600)]' },
  awaiting: { value: 'awaiting', label: 'Awaiting', className: 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-600)]', dotClassName: 'bg-[var(--sx-warning-600)]' },
  rejected: { value: 'rejected', label: 'Rejected', className: 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-500)]', dotClassName: 'bg-[var(--sx-danger-500)]' },
}

type RowActionId = 'view' | 'reschedule' | 'remind' | 'cancel'
type LeadMode = 'all' | 'aiAssisted' | 'humanLed'

/**
 * E2E Interviews → Two-Way Interviews → Scheduled Interviews.
 */
export function ScheduledInterviewsPage() {
  const [searchParams] = useSearchParams()
  const jobFromQuery = searchParams.get('job')?.trim() ?? ''
  const [rows, setRows] = useState(() => getScheduledInterviews())
  const [query, setQuery] = useState(jobFromQuery)
  const [leadMode, setLeadMode] = useState<LeadMode>('all')
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [viewing, setViewing] = useState<ScheduledInterview | null>(null)
  const [rescheduling, setRescheduling] = useState<ScheduledInterview | null>(null)
  const [pendingCancel, setPendingCancel] = useState<ScheduledInterview | null>(null)

  // Keep the search box in sync when ?job= changes (e.g. from Interview Sets)
  const [appliedJobQuery, setAppliedJobQuery] = useState(jobFromQuery)
  if (jobFromQuery !== appliedJobQuery) {
    setAppliedJobQuery(jobFromQuery)
    if (jobFromQuery) {
      setQuery(jobFromQuery)
      setPage(1)
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter((row) => {
      if (leadMode === 'aiAssisted' && row.type !== 'twoWayAi') return false
      if (leadMode === 'humanLed' && row.type !== 'standard') return false
      if (!q) return true
      return [row.candidate, row.email, row.job].join(' ').toLowerCase().includes(q)
    })
  }, [rows, query, leadMode])

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage))
  const currentPage = Math.min(page, totalPages)
  const pageRows = filtered.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage)

  function patchRow(id: string, patch: Partial<ScheduledInterview>) {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  }

  function handleAction(actionId: string, row: ScheduledInterview) {
    const id = actionId as RowActionId
    switch (id) {
      case 'view':
        setViewing(row)
        return
      case 'reschedule':
        setRescheduling(row)
        return
      case 'remind':
        toast.success(`Reminder sent to ${row.candidate} (${row.email}).`, {
          title: 'Send reminder',
        })
        return
      case 'cancel':
        setPendingCancel(row)
        return
      default: {
        const unreachable: never = id
        return unreachable
      }
    }
  }

  function confirmCancel() {
    if (!pendingCancel) return
    patchRow(pendingCancel.id, {
      status: 'cancelled',
      statusNote: 'Cancelled by recruiter',
      cancelledBy: 'You',
      rescheduleRequested: false,
      result: null,
    })
    toast.success(`Interview with ${pendingCancel.candidate} cancelled.`, {
      title: 'Cancel interview',
    })
    setPendingCancel(null)
  }

  function actionsFor(row: ScheduledInterview): ThreeDotsMenuItem[] {
    const cancelled = row.status === 'cancelled'
    const completed = row.status === 'completed'
    return [
      { id: 'view', label: 'View details', icon: <Eye strokeWidth={1.75} aria-hidden="true" /> },
      {
        id: 'reschedule',
        label: 'Reschedule',
        icon: <CalendarClock strokeWidth={1.75} aria-hidden="true" />,
        disabled: cancelled || completed,
      },
      {
        id: 'remind',
        label: 'Send reminder',
        icon: <BellRing strokeWidth={1.75} aria-hidden="true" />,
        disabled: cancelled || completed,
      },
      {
        id: 'cancel',
        label: 'Cancel interview',
        destructive: true,
        icon: <XCircle strokeWidth={1.75} aria-hidden="true" />,
        disabled: cancelled || completed,
      },
    ]
  }

  return (
    <PageContainer contentClassName="gap-5">
      <PageHeader
        title="Scheduled Interviews"
        subtitle="Every interview booked through your interview sets — Two-Way AI and standard panel interviews together."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--sx-neutral-500)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder="Search by candidate or job"
            aria-label="Search by candidate or job"
            className="h-11 w-full rounded-[5px] border border-[var(--sx-neutral-200)] bg-white py-2 pr-12 pl-11 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-400)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
          />
          <span
            className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[var(--sx-info-500)]"
            aria-hidden="true"
          >
            <Send className="size-4" strokeWidth={1.75} />
          </span>
        </div>
        <SegmentedControl
          value={leadMode}
          aria-label="Interview lead mode"
          options={[
            { value: 'all', label: 'All' },
            { value: 'aiAssisted', label: 'AI Assisted' },
            { value: 'humanLed', label: 'Human Led' },
          ]}
          onChange={(next) => {
            setLeadMode(next)
            setPage(1)
          }}
          className="w-full sm:w-auto"
        />
      </div>

      <DataTable
        minWidthClassName="min-w-[32rem] sm:min-w-[52rem] lg:min-w-[68rem]"
        footer={
          <DataTablePaginationBar
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(n) => {
              setRowsPerPage(n)
              setPage(1)
            }}
            pagination={
              <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
            }
          />
        }
      >
        <DataTableHead>
          <DataTableTh>Candidate</DataTableTh>
          <DataTableTh>Job · Round</DataTableTh>
          <DataTableTh>Type</DataTableTh>
          <DataTableTh>Slot</DataTableTh>
          <DataTableTh>Status</DataTableTh>
          <DataTableTh>Result</DataTableTh>
          <DataTableTh className="w-14">
            <span className="sr-only">Actions</span>
          </DataTableTh>
        </DataTableHead>
        <DataTableBody>
          {pageRows.length === 0 ? (
            <DataTableEmpty colSpan={7}>No interviews match your search.</DataTableEmpty>
          ) : (
            pageRows.map((row) => (
              <DataTableRow key={row.id} className="border-b border-[var(--sx-neutral-100)] align-top">
                <DataTableTd className="!align-top">
                  <p className="font-semibold text-[var(--sx-neutral-900)]">{row.candidate}</p>
                  <p className="mt-0.5 text-xs text-[var(--sx-neutral-500)]">{row.email}</p>
                </DataTableTd>
                <DataTableTd className="!align-top">
                  <p className="font-medium text-[var(--sx-neutral-900)]">{row.job}</p>
                  <p className="mt-0.5 text-xs text-[var(--sx-neutral-600)]">
                    Round {row.round} of {row.totalRounds}: {row.roundName}
                  </p>
                  <RoundChips row={row} />
                </DataTableTd>
                <DataTableTd className="!align-top">
                  <span
                    className={cn(
                      'inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold',
                      row.type === 'twoWayAi'
                        ? 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-500)]'
                        : 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-700)]',
                    )}
                  >
                    {row.type === 'twoWayAi' ? 'AI Assisted' : 'Human Led'}
                  </span>
                  <p className="mt-1 text-xs text-[var(--sx-neutral-600)]">{row.platform}</p>
                </DataTableTd>
                <DataTableTd className="!align-top">
                  {row.slot ? (
                    <p className="text-[var(--sx-neutral-900)]">{row.slot}</p>
                  ) : (
                    <p className="text-[var(--sx-neutral-500)]">Not booked</p>
                  )}
                  {row.rescheduleRequested ? (
                    <p className="mt-0.5 text-xs font-medium text-[var(--sx-warning-600)]">Reschedule requested</p>
                  ) : null}
                </DataTableTd>
                <DataTableTd className="!align-top">
                  <StatusPillBadge option={STATUS_PILL[row.status]} />
                  {row.statusNote ? (
                    <p className="mt-1 text-xs text-[var(--sx-neutral-600)]">{row.statusNote}</p>
                  ) : null}
                </DataTableTd>
                <DataTableTd className="!align-top">
                  {row.result ? (
                    <>
                      <StatusPillBadge option={RESULT_PILL[row.result]} />
                      <p className="mt-1 text-xs text-[var(--sx-neutral-600)]">
                        {[row.ratedSummary, row.aiFit != null ? `AI fit ${row.aiFit}%` : null]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </>
                  ) : (
                    <span className="text-[var(--sx-neutral-500)]">—</span>
                  )}
                </DataTableTd>
                <DataTableTd className="!align-top text-center">
                  <ThreeDotsMenu
                    triggerLabel={`Actions for ${row.candidate}`}
                    side="left"
                    items={actionsFor(row)}
                    onItemSelect={(id) => handleAction(id, row)}
                  />
                </DataTableTd>
              </DataTableRow>
            ))
          )}
        </DataTableBody>
      </DataTable>

      <ViewScheduledInterviewPanel
        open={viewing !== null}
        interview={viewing}
        onClose={() => setViewing(null)}
      />

      <RescheduleInterviewPanel
        open={rescheduling !== null}
        interview={rescheduling}
        panel={INTERVIEW_PANEL}
        onClose={() => setRescheduling(null)}
        onConfirm={(result) => {
          if (!rescheduling) return
          if (result.mode === 'pick') {
            patchRow(rescheduling.id, {
              slot: result.slot,
              status: 'scheduled',
              rescheduleRequested: false,
            })
            toast.success(`${rescheduling.candidate} moved to ${result.slot}.`, {
              title: 'Reschedule',
            })
          } else {
            toast.success(`Booking link sent to ${rescheduling.candidate}.`, {
              title: 'Reschedule',
            })
          }
          setRescheduling(null)
        }}
      />

      <Modal
        open={Boolean(pendingCancel)}
        onClose={() => setPendingCancel(null)}
        title="Cancel Interview"
        className="max-w-md"
        zClassName="z-[70]"
      >
        <p className="text-sm leading-relaxed text-[var(--sx-neutral-700)]">
          Cancel the interview with{' '}
          <span className="font-semibold text-[var(--sx-neutral-900)]">{pendingCancel?.candidate}</span>
          {pendingCancel?.slot ? (
            <>
              {' '}
              on {pendingCancel.slot}
            </>
          ) : null}
          ? The candidate and panel will be notified.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setPendingCancel(null)}
            className="!h-10 !rounded-md !border-[var(--sx-neutral-900)] !px-5 !text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]"
          >
            Keep interview
          </Button>
          <Button
            type="button"
            onClick={confirmCancel}
            className="!h-10 !rounded-md !bg-[var(--sx-danger-500)] !px-5 text-sm font-semibold text-white hover:!bg-[var(--sx-danger-500)]"
          >
            Cancel interview
          </Button>
        </div>
      </Modal>
    </PageContainer>
  )
}

/** R1…Rn: earlier rounds green, current round blue (green once completed), later grey. */
function RoundChips({ row }: { row: ScheduledInterview }) {
  return (
    <ul className="mt-1.5 flex gap-1" aria-label={`Round ${row.round} of ${row.totalRounds}`}>
      {Array.from({ length: row.totalRounds }, (_, i) => {
        const n = i + 1
        const done = n < row.round || (n === row.round && row.status === 'completed')
        const current = n === row.round && !done
        return (
          <li
            key={n}
            className={cn(
              'inline-flex h-5 min-w-7 items-center justify-center rounded-full px-1.5 text-[10px] font-semibold',
              done
                ? 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]'
                : current
                  ? 'bg-[var(--sx-info-50)] text-[var(--sx-info-600)]'
                  : 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-500)]',
            )}
          >
            R{n}
          </li>
        )
      })}
    </ul>
  )
}
