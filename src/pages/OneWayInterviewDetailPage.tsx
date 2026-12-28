import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  ClipboardList,
  Copy,
  Link2,
  Search,
} from 'lucide-react'
import { PageContainer, PageHeader } from '../components/layout'
import { ViewTemplatesPanel } from '../components/interviews/ViewTemplatesPanel'
import { InviteCandidatesPanel } from '../components/interviews/InviteCandidatesPanel'
import {
  OneWayRoundSummary,
  type RoundSelection,
} from '../components/interviews/OneWayRoundSummary'
import {
  getOneWayInterviewById,
  getOneWayInviteStatusCounts,
  getOneWayInvites,
  getOneWayRoundSummary,
  ONE_WAY_INVITE_STATUS_META,
  type OneWayInvite,
  type OneWayInviteStatus,
} from '../data/oneWayInterviews'
import {
  Button,
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTablePaginationBar,
  DataTableRow,
  DataTableSortHeader,
  DataTableTd,
  DataTableTh,
  FilterCtaButton,
  Pagination,
  Select,
  SidePanel,
  StarRating,
  ThreeDotsMenu,
  toast,
  type ThreeDotsMenuItem,
} from '../components/ui'
import { cn } from '../lib/cn'

type StatusTab = 'all' | OneWayInviteStatus

type SortKey =
  | 'name'
  | 'email'
  | 'templateName'
  | 'templateType'
  | 'invitedOn'
  | 'status'
  | 'expiringOn'
  | 'completedOn'
  | 'rating'

type DetailFilters = {
  templateType: string
  status: string
}

const EMPTY_FILTERS: DetailFilters = {
  templateType: '',
  status: '',
}

const STATUS_TABS: Array<{ id: StatusTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'invited', label: 'Invited' },
  { id: 'completed', label: 'Completed' },
  { id: 'incomplete', label: 'Incomplete' },
  { id: 'expired', label: 'Expired' },
  { id: 'cancelled', label: 'Cancelled' },
]

const ICON_CLASS = { strokeWidth: 1.75 as const }

function getInviteMenuItems(status: OneWayInviteStatus): ThreeDotsMenuItem[] {
  switch (status) {
    case 'completed':
      return [
        {
          id: 'viewAssessment',
          label: 'View Assessment',
          icon: <ClipboardList {...ICON_CLASS} aria-hidden="true" />,
        },
      ]
    case 'invited':
      return [
        {
          id: 'sendReminder',
          label: 'Send Reminder',
          icon: <Bell {...ICON_CLASS} aria-hidden="true" />,
        },
        {
          id: 'copyInterviewLink',
          label: 'Copy Interview Link',
          icon: <Copy {...ICON_CLASS} aria-hidden="true" />,
        },
      ]
    case 'incomplete':
    case 'expired':
    case 'cancelled':
      return [
        {
          id: 'sendInterviewLink',
          label: 'Send Interview Link',
          icon: <Link2 {...ICON_CLASS} aria-hidden="true" />,
        },
      ]
    default: {
      const _exhaustive: never = status
      return _exhaustive
    }
  }
}

/**
 * One-Way Interview detail — invitations table + View Templates.
 */
export function OneWayInterviewDetailPage() {
  const navigate = useNavigate()
  const { interviewId = '' } = useParams()
  const interview = useMemo(
    () => getOneWayInterviewById(interviewId),
    [interviewId],
  )

  const allInvites = useMemo(
    () => (interview ? getOneWayInvites(interview.id) : []),
    [interview],
  )

  const [statusTab, setStatusTab] = useState<StatusTab>('all')
  const [search, setSearch] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilters] = useState<DetailFilters>(EMPTY_FILTERS)
  const filterCount =
    Number(Boolean(filters.templateType)) + Number(Boolean(filters.status))
  const [templatesOpen, setTemplatesOpen] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  // Opens on the first round, as in the design
  const [roundSelection, setRoundSelection] = useState<RoundSelection>('round-1')

  const roundSummary = useMemo(
    () => getOneWayRoundSummary(allInvites),
    [allInvites],
  )

  const roundInvites = useMemo(
    () =>
      roundSelection === 'all'
        ? allInvites
        : allInvites.filter((i) => i.roundId === roundSelection),
    [allInvites, roundSelection],
  )

  const counts = useMemo(
    () => getOneWayInviteStatusCounts(roundInvites),
    [roundInvites],
  )

  const filtered = useMemo(() => {
    let rows = roundInvites
    if (statusTab !== 'all') {
      rows = rows.filter((r) => r.status === statusTab)
    }
    if (filters.templateType) {
      rows = rows.filter((r) => r.templateType === filters.templateType)
    }
    if (filters.status) {
      rows = rows.filter((r) => r.status === filters.status)
    }
    const q = search.trim().toLowerCase()
    if (q) {
      rows = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.templateName.toLowerCase().includes(q) ||
          r.templateType.toLowerCase().includes(q),
      )
    }
    rows = [...rows].sort((a, b) => {
      const av = sortValue(a, sortKey)
      const bv = sortValue(b, sortKey)
      const cmp = av.localeCompare(bv, undefined, { sensitivity: 'base' })
      return sortDir === 'asc' ? cmp : -cmp
    })
    return rows
  }, [roundInvites, statusTab, filters, search, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage))
  const currentPage = Math.min(page, totalPages)
  const pageRows = filtered.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  )

  const pageIds = pageRows.map((r) => r.id)
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selected[id])

  function toggleAll(checked: boolean) {
    setSelected((prev) => {
      const next = { ...prev }
      for (const id of pageIds) {
        if (checked) next[id] = true
        else delete next[id]
      }
      return next
    })
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = { ...prev }
      if (next[id]) delete next[id]
      else next[id] = true
      return next
    })
  }

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  function sortDirectionFor(key: SortKey) {
    if (sortKey !== key) return null
    return sortDir
  }

  function handleRowAction(actionId: string, invite: OneWayInvite) {
    switch (actionId) {
      case 'viewAssessment':
        navigate(
          `/e2e-interviews/one-way/${interviewId}/assessment/${invite.id}`,
        )
        return
      case 'sendReminder':
        toast.success(`Reminder sent to ${invite.email}.`, {
          title: 'Send Reminder',
        })
        return
      case 'copyInterviewLink': {
        const link =
          typeof window !== 'undefined'
            ? `${window.location.origin}/share/one-way/${interviewId}/invite/${invite.id}`
            : `https://share.example.com/${invite.id}`
        void navigator.clipboard?.writeText(link).catch(() => undefined)
        toast.success('Interview link copied to clipboard.', {
          title: 'Copy Interview Link',
        })
        return
      }
      case 'sendInterviewLink':
        toast.success(`Interview link sent to ${invite.email}.`, {
          title: 'Send Interview Link',
        })
        return
      default:
        return
    }
  }

  if (!interview) {
    return (
      <PageContainer contentClassName="gap-4">
        <button
          type="button"
          onClick={() => navigate('/e2e-interviews/one-way')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sx-neutral-900)] hover:underline"
        >
          <ArrowLeft className="size-4" strokeWidth={2} aria-hidden="true" />
          Back to Interviews
        </button>
        <div className="rounded-xl border border-dashed border-[var(--sx-neutral-200)] bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[var(--sx-neutral-900)]">
            Interview not found
          </p>
          <p className="mt-1 text-sm text-[var(--sx-neutral-500)]">
            This one-way interview may have been removed.
          </p>
        </div>
      </PageContainer>
    )
  }


  const isCompletedTab = statusTab === 'completed'

  const defaultColumns = [
    ['name', 'Name'],
    ['email', 'Email'],
    ['templateName', 'Template Name'],
    ['templateType', 'Template Type'],
    ['invitedOn', 'Invited On'],
    ['status', 'Status'],
    ['expiringOn', 'Expiring On'],
  ] as const

  const completedColumns = [
    ['name', 'Name'],
    ['email', 'Email'],
    ['templateName', 'Template Name'],
    ['templateType', 'Template Type'],
    ['invitedOn', 'Invited On'],
    ['status', 'Status'],
    ['completedOn', 'Completed On'],
    ['rating', 'Rating'],
  ] as const

  const tableColumns = isCompletedTab ? completedColumns : defaultColumns
  const colSpan = 2 + tableColumns.length + (isCompletedTab ? 1 : 1)

  return (
    <PageContainer contentClassName="gap-5">
      <button
        type="button"
        onClick={() => navigate('/e2e-interviews/one-way')}
        className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[var(--sx-neutral-900)] transition-colors hover:text-[var(--sx-neutral-800)]"
      >
        <ArrowLeft className="size-4" strokeWidth={2} aria-hidden="true" />
        Back to Interviews
      </button>

      <PageHeader
        title={`Interview for ${interview.title}`}
        subtitle="Review invited candidates and interview progress."
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTemplatesOpen(true)}
              className="!h-10 !rounded-md border-[var(--sx-neutral-900)] bg-white px-4 text-sm font-semibold text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]"
            >
              View Templates
            </Button>
            <Button
              type="button"
              onClick={() => setInviteOpen(true)}
              className="!h-10 !rounded-md !bg-[var(--sx-action)] px-4 text-sm font-semibold text-white hover:!bg-[var(--sx-action-hover)]"
            >
              Invite Candidates
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[17.5rem_minmax(0,1fr)]">
        <OneWayRoundSummary
          summary={roundSummary}
          selected={roundSelection}
          onSelect={(next) => {
            setRoundSelection(next)
            setStatusTab('all')
            setPage(1)
            setSelected({})
          }}
        />

        <section className="flex min-w-0 flex-col gap-4 rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4">
      {/* Status tabs — full-width equal segments */}
      <div
        className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6 lg:gap-2.5"
        role="tablist"
        aria-label="Invitation status"
      >
        {STATUS_TABS.map((tab) => {
          const active = statusTab === tab.id
          const count = String(counts[tab.id]).padStart(2, '0')
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setStatusTab(tab.id)
                setPage(1)
                setSelected({})
              }}
              className={cn(
                'relative inline-flex h-11 w-full items-center justify-center rounded-md border px-2 text-sm font-semibold transition-colors sm:px-3',
                active
                  ? 'border-[var(--sx-neutral-900)] bg-[var(--sx-neutral-900)] text-white'
                  : 'border-[var(--sx-neutral-200)] bg-white text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]',
              )}
            >
              {tab.label}({count})
              {active ? (
                <span
                  className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 bg-[var(--sx-neutral-900)]"
                  aria-hidden="true"
                />
              ) : null}
            </button>
          )
        })}
      </div>

      {/* Search + filter */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--sx-neutral-500)]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search by Template Name, Type"
            className={cn(
              'h-11 w-full rounded-md border border-[var(--sx-neutral-300)] bg-white py-2 pl-10 pr-11 text-sm text-[var(--sx-neutral-900)]',
              'placeholder:text-[var(--sx-neutral-400)] outline-none focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10',
            )}
          />
          <button
            type="button"
            aria-label="Search"
            className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]"
          >
            <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
        <FilterCtaButton
          label="Filter"
          count={filterCount}
          onClick={() => setFiltersOpen(true)}
          className="!h-11 !rounded-md !border-[var(--sx-neutral-300)] !font-semibold"
        />
      </div>

      <DataTable
        minWidthClassName={
          isCompletedTab
            ? 'min-w-[32rem] sm:min-w-[56rem] lg:min-w-[72rem]'
            : 'min-w-[28rem] sm:min-w-[48rem] lg:min-w-[64rem]'
        }
        footer={
          <DataTablePaginationBar
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(n) => {
              setRowsPerPage(n)
              setPage(1)
            }}
            pagination={
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            }
          />
        }
      >
        <DataTableHead>
          <DataTableTh checkbox>
            <input
              type="checkbox"
              checked={allPageSelected}
              onChange={(e) => toggleAll(e.target.checked)}
              aria-label="Select all on this page"
              className="size-4 shrink-0 rounded border-[var(--sx-neutral-300)] accent-[var(--sx-neutral-900)]"
            />
          </DataTableTh>
          {tableColumns.map(([key, label]) => (
            <DataTableSortHeader
              key={key}
              label={label}
              direction={sortDirectionFor(key)}
              onSort={() => handleSort(key)}
            />
          ))}
          {isCompletedTab ? (
            <DataTableSortHeader
              label="Assessment"
              sortable={false}
            />
          ) : (
            <DataTableTh className="w-12 text-center">
              <span className="sr-only">Actions</span>
            </DataTableTh>
          )}
        </DataTableHead>
        <DataTableBody>
          {pageRows.length === 0 ? (
            <DataTableEmpty colSpan={colSpan}>
              No invitations match the current filters.
            </DataTableEmpty>
          ) : (
            pageRows.map((invite, index) => (
              <DataTableRow
                key={invite.id}
                className={index % 2 === 1 ? 'bg-[var(--sx-neutral-50)]' : undefined}
              >
                <DataTableTd checkbox>
                  <input
                    type="checkbox"
                    checked={Boolean(selected[invite.id])}
                    onChange={() => toggleOne(invite.id)}
                    aria-label={`Select ${invite.name}`}
                    className="size-4 shrink-0 rounded border-[var(--sx-neutral-300)] accent-[var(--sx-neutral-900)]"
                  />
                </DataTableTd>
                <DataTableTd strong>{invite.name}</DataTableTd>
                <DataTableTd muted>{invite.email}</DataTableTd>
                <DataTableTd>{invite.templateName}</DataTableTd>
                <DataTableTd>{invite.templateType}</DataTableTd>
                <DataTableTd>{invite.invitedOn}</DataTableTd>
                <DataTableTd>
                  <span
                    className={cn(
                      'text-[13px] font-medium',
                      ONE_WAY_INVITE_STATUS_META[invite.status].className,
                    )}
                  >
                    {ONE_WAY_INVITE_STATUS_META[invite.status].label}
                  </span>
                </DataTableTd>
                {isCompletedTab ? (
                  <>
                    <DataTableTd>
                      {invite.completedOn ?? '—'}
                    </DataTableTd>
                    <DataTableTd>
                      <StarRating
                        value={invite.rating ?? 0}
                        size="md"
                        aria-label={`Rating ${invite.rating ?? 0} of 5`}
                      />
                    </DataTableTd>
                    <DataTableTd>
                      <button
                        type="button"
                        onClick={() =>
                          handleRowAction('viewAssessment', invite)
                        }
                        className="text-[13px] font-semibold text-[var(--sx-primary-600)] transition-colors hover:text-[var(--sx-neutral-900)] hover:underline"
                      >
                        View Assessment
                      </button>
                    </DataTableTd>
                  </>
                ) : (
                  <>
                    <DataTableTd>{invite.expiringOn}</DataTableTd>
                    <DataTableTd className="text-center">
                      <ThreeDotsMenu
                        triggerLabel={`Actions for ${invite.name}`}
                        side="left"
                        items={getInviteMenuItems(invite.status)}
                        onItemSelect={(id) => handleRowAction(id, invite)}
                      />
                    </DataTableTd>
                  </>
                )}
              </DataTableRow>
            ))
          )}
        </DataTableBody>
      </DataTable>
        </section>
      </div>

      <InviteFilterPanel
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        value={filters}
        onApply={(next) => {
          setFilters(next)
          setPage(1)
        }}
      />

      <InviteCandidatesPanel
        open={inviteOpen}
        interview={interview}
        onClose={() => setInviteOpen(false)}
      />

      <ViewTemplatesPanel
        open={templatesOpen}
        interview={interview}
        onClose={() => setTemplatesOpen(false)}
        onEditInterviewSet={() =>
          navigate(`/e2e-interviews/one-way/${interview.id}/edit`)
        }
      />
    </PageContainer>
  )
}

function sortValue(invite: OneWayInvite, key: SortKey): string {
  switch (key) {
    case 'name':
      return invite.name
    case 'email':
      return invite.email
    case 'templateName':
      return invite.templateName
    case 'templateType':
      return invite.templateType
    case 'invitedOn':
      return invite.invitedOn
    case 'status':
      return ONE_WAY_INVITE_STATUS_META[invite.status].label
    case 'expiringOn':
      return invite.expiringOn
    case 'completedOn':
      return invite.completedOn ?? ''
    case 'rating':
      return String(invite.rating ?? 0)
    default: {
      const _exhaustive: never = key
      return _exhaustive
    }
  }
}

function InviteFilterPanel({
  open,
  onClose,
  value,
  onApply,
}: {
  open: boolean
  onClose: () => void
  value: DetailFilters
  onApply: (value: DetailFilters) => void
}) {
  const [draft, setDraft] = useState(value)

  useEffect(() => {
    if (open) setDraft(value)
  }, [open, value])

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Filter"
      widthClassName="w-full max-w-[28rem]"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => setDraft(EMPTY_FILTERS)}
            className="!h-10 !rounded-md border-[var(--sx-neutral-300)] text-[var(--sx-neutral-900)]"
          >
            Reset
          </Button>
          <Button
            type="button"
            onClick={() => {
              onApply(draft)
              onClose()
            }}
            className="!h-10 !rounded-md !bg-[var(--sx-action)] text-white hover:!bg-[var(--sx-action-hover)]"
          >
            Apply
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Select
          label="Template Type"
          options={['Default', 'Resend']}
          value={draft.templateType}
          placeholder="Select type"
          onChange={(e) =>
            setDraft((c) => ({ ...c, templateType: e.target.value }))
          }
          className="bg-white"
        />
        <Select
          label="Status"
          options={[
            { value: 'invited', label: 'Invited' },
            { value: 'completed', label: 'Completed' },
            { value: 'incomplete', label: 'Incomplete' },
            { value: 'expired', label: 'Expired' },
            { value: 'cancelled', label: 'Cancelled' },
          ]}
          value={draft.status}
          placeholder="Select status"
          onChange={(e) => setDraft((c) => ({ ...c, status: e.target.value }))}
          className="bg-white"
        />
      </div>
    </SidePanel>
  )
}
