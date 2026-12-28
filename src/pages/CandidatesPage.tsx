import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Send, Upload } from 'lucide-react'
import { cn } from '../lib/cn'
import { matchesSearch } from '../lib/textSearch'
import { PageContainer, PageHeader } from '../components/layout'
import {
  countCandidateFilters,
  DEFAULT_EXPERIENCE,
  emptyCandidatesMoreFilters,
  getCandidates,
  PORTAL_ACCESS_META,
  portalAccessLabel,
  type Candidate,
  type CandidateScope,
  type CandidatesMoreFilters,
} from '../data/candidates'
import {
  BulkActionsBar,
  Button,
  ConfigureColumnsPanel,
  ConfirmDeleteModal,
  FilterCtaButton,
  DataTable,
  DataTableActionsHeader,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTablePaginationBar,
  DataTableRow,
  DataTableSortHeader,
  DataTableTd,
  DataTableTh,
  getVisibleTableColumns,
  Pagination,
  StatusPillBadge,
  ThreeDotsMenu,
  toast,
  type TableColumnConfig,
} from '../components/ui'
import { getApplicantRowMenuItems } from '../components/applications/applicantRowActions'
import {
  ActiveFilterChips,
  type ActiveFilterChip,
} from '../components/candidates/ActiveFilterChips'
import { CandidatesMoreFiltersPanel } from '../components/candidates/CandidatesMoreFiltersPanel'
import { ImportCandidatesPanel } from '../components/candidates/ImportCandidatesPanel'
import { ProfileCompletionCell } from '../components/candidates/ProfileCompletionCell'
import { getCandidateBulkActions } from '../components/candidates/candidateBulkActions'

type CandidateColumnId =
  | 'candidateId'
  | 'name'
  | 'email'
  | 'phone'
  | 'linkedin'
  | 'country'
  | 'city'
  | 'designation'
  | 'source'
  | 'createdBy'
  | 'skills'
  | 'experience'
  | 'profileCompleted'
  | 'portalAccess'
  | 'associatedJob'

const DEFAULT_CANDIDATE_COLUMNS: Array<
  TableColumnConfig & { id: CandidateColumnId }
> = [
  // What recruiters compare first; IDs and contact details follow
  { id: 'name', label: 'Name', visible: true },
  { id: 'designation', label: 'Designation', visible: true },
  { id: 'experience', label: 'Experience (Total)', visible: true },
  { id: 'skills', label: 'Skills', visible: true },
  { id: 'city', label: 'City', visible: true },
  { id: 'profileCompleted', label: 'Profile (%)', visible: true },
  { id: 'portalAccess', label: 'Candidate Portal Access', visible: true },
  { id: 'candidateId', label: 'Candidate ID', visible: true },
  { id: 'email', label: 'Email', visible: true },
  { id: 'phone', label: 'Phone', visible: true },
  { id: 'linkedin', label: 'LinkedIn', visible: true },
  { id: 'country', label: 'Country', visible: true },
  { id: 'source', label: 'Source', visible: false },
  { id: 'createdBy', label: 'Created By', visible: false },
  { id: 'associatedJob', label: 'Associated to Job', visible: false },
]

type CandidateSort = { column: CandidateColumnId; direction: 'asc' | 'desc' }

function sortValue(
  candidate: Candidate,
  column: CandidateColumnId,
): string | number {
  switch (column) {
    case 'experience':
      return candidate.experienceYears
    case 'profileCompleted':
      return candidate.profileCompletion
    case 'portalAccess':
      return portalAccessLabel(candidate.portalAccess)
    default:
      return candidate[column]
  }
}

const SINGLE_VALUE_FILTERS = [
  ['source', 'Source'],
  ['createdBy', 'Created by'],
  ['skills', 'Skill'],
  ['companies', 'Company'],
  ['job', 'Job'],
  ['applicationStatus', 'Status'],
] as const

function candidateCountLabel(count: number): string {
  return `${count} ${count === 1 ? 'candidate' : 'candidates'}`
}

/**
 * Candidates list — search, scope, and the design table columns.
 */
export function CandidatesPage() {
  const allCandidates = useMemo(() => getCandidates(), [])

  const [columns, setColumns] = useState<TableColumnConfig[]>(
    DEFAULT_CANDIDATE_COLUMNS,
  )
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [scope, setScope] = useState<CandidateScope>('my')
  const [query, setQuery] = useState('')
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [moreFilters, setMoreFilters] = useState<CandidatesMoreFilters>(
    emptyCandidatesMoreFilters,
  )
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [sort, setSort] = useState<CandidateSort | null>(null)
  const [deletedIds, setDeletedIds] = useState<ReadonlySet<string>>(new Set())
  const [blockedIds, setBlockedIds] = useState<ReadonlySet<string>>(new Set())
  const [confirmAction, setConfirmAction] = useState<'block' | 'delete' | null>(
    null,
  )
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  const filtered = useMemo(() => {
    return allCandidates.filter((candidate) => {
      if (deletedIds.has(candidate.id)) return false
      if (scope === 'my' && !candidate.isMine) return false
      if (
        candidate.experienceYears < moreFilters.experience[0] ||
        candidate.experienceYears > moreFilters.experience[1]
      ) {
        return false
      }
      if (moreFilters.source && candidate.source !== moreFilters.source) {
        return false
      }
      if (
        moreFilters.createdBy &&
        candidate.createdBy !== moreFilters.createdBy
      ) {
        return false
      }
      if (moreFilters.skills && candidate.skills !== moreFilters.skills) {
        return false
      }
      if (moreFilters.companies) {
        const matchesCurrent =
          moreFilters.companyCurrent &&
          candidate.currentCompany === moreFilters.companies
        const matchesPast =
          moreFilters.companyPast &&
          candidate.pastCompany === moreFilters.companies
        if (!matchesCurrent && !matchesPast) return false
      }
      if (
        moreFilters.tags.length > 0 &&
        !moreFilters.tags.some((tag) => candidate.tags.includes(tag))
      ) {
        return false
      }
      if (moreFilters.job) {
        const matchesCurrent =
          moreFilters.jobCurrent && candidate.currentJob === moreFilters.job
        const matchesPast =
          moreFilters.jobPast && candidate.pastJob === moreFilters.job
        if (!matchesCurrent && !matchesPast) return false
      }
      if (
        moreFilters.applicationStatus &&
        candidate.applicationStatus !== moreFilters.applicationStatus
      ) {
        return false
      }
      return matchesSearch(
        [
          candidate.candidateId,
          candidate.name,
          candidate.email,
          candidate.phone,
          candidate.linkedin,
          candidate.country,
          candidate.city,
          candidate.designation,
          candidate.source,
          candidate.skills,
          portalAccessLabel(candidate.portalAccess),
        ],
        query,
      )
    })
  }, [allCandidates, deletedIds, scope, query, moreFilters])

  const sorted = useMemo(() => {
    if (!sort) return filtered
    const order = sort.direction === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => {
      const left = sortValue(a, sort.column)
      const right = sortValue(b, sort.column)
      return typeof left === 'number' && typeof right === 'number'
        ? (left - right) * order
        : String(left).localeCompare(String(right)) * order
    })
  }, [filtered, sort])

  const totalFound = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalFound / rowsPerPage))
  const currentPage = Math.min(page, totalPages)
  const pageRows = sorted.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  )

  const pageIds = pageRows.map((row) => row.id)
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selected[id])
  const somePageSelected =
    pageIds.some((id) => selected[id]) && !allPageSelected
  const selectedIds = Object.keys(selected).filter((id) => selected[id])
  const selectedCount = selectedIds.length
  const showBulkActions = selectedCount > 0
  const filterCount = countCandidateFilters(moreFilters)

  function clearSelection() {
    setSelected({})
  }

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

  function handleBulkAction(actionId: string) {
    if (actionId === 'block' || actionId === 'delete') {
      setConfirmAction(actionId)
      return
    }
    console.info('candidate bulk action', actionId, selectedIds)
  }

  function handleConfirmAction() {
    const people = candidateCountLabel(selectedCount)
    if (confirmAction === 'delete') {
      setDeletedIds((current) => new Set([...current, ...selectedIds]))
      toast.success(`${people} deleted.`)
    } else {
      setBlockedIds((current) => new Set([...current, ...selectedIds]))
      toast.success(`${people} blocked.`)
    }
    setConfirmAction(null)
    clearSelection()
  }

  function toggleSort(column: CandidateColumnId) {
    setSort((current) => {
      if (current?.column !== column) return { column, direction: 'asc' }
      return current.direction === 'asc' ? { column, direction: 'desc' } : null
    })
    setPage(1)
  }

  function updateFilters(patch: Partial<CandidatesMoreFilters>) {
    setMoreFilters((current) => ({ ...current, ...patch }))
    setPage(1)
  }

  function clearSearch() {
    setQuery('')
    setPage(1)
  }

  function clearAllFilters() {
    clearSearch()
    setMoreFilters(emptyCandidatesMoreFilters)
  }

  const filterChips: ActiveFilterChip[] = []
  if (query.trim()) {
    filterChips.push({
      id: 'search',
      label: `Search: “${query.trim()}”`,
      onRemove: clearSearch,
    })
  }
  if (
    moreFilters.experience[0] !== DEFAULT_EXPERIENCE[0] ||
    moreFilters.experience[1] !== DEFAULT_EXPERIENCE[1]
  ) {
    filterChips.push({
      id: 'experience',
      label: `Experience: ${moreFilters.experience[0]}–${moreFilters.experience[1]} yrs`,
      onRemove: () => updateFilters({ experience: DEFAULT_EXPERIENCE }),
    })
  }
  for (const [key, label] of SINGLE_VALUE_FILTERS) {
    if (moreFilters[key]) {
      filterChips.push({
        id: key,
        label: `${label}: ${moreFilters[key]}`,
        onRemove: () => updateFilters({ [key]: '' }),
      })
    }
  }
  for (const tag of moreFilters.tags) {
    filterChips.push({
      id: `tag-${tag}`,
      label: `Tag: ${tag}`,
      onRemove: () =>
        updateFilters({
          tags: moreFilters.tags.filter((item) => item !== tag),
        }),
    })
  }

  const visibleColumns = useMemo(
    () => getVisibleTableColumns(columns),
    [columns],
  )
  const colSpan = 2 + visibleColumns.length

  function renderCell(candidate: Candidate, columnId: CandidateColumnId) {
    switch (columnId) {
      case 'candidateId':
        return <DataTableTd key={columnId}>{candidate.candidateId}</DataTableTd>
      case 'name':
        return (
          <DataTableTd key={columnId}>
            <Link
              to={`/candidates/${candidate.id}`}
              className="font-semibold text-[var(--sx-neutral-900)] hover:underline"
            >
              {candidate.name}
            </Link>
            {blockedIds.has(candidate.id) ? (
              <span className="ml-2 rounded-full bg-[var(--sx-danger-50)] px-2 py-0.5 text-[11px] font-semibold text-[var(--sx-danger-600)]">
                Blocked
              </span>
            ) : null}
          </DataTableTd>
        )
      case 'email':
        return <DataTableTd key={columnId}>{candidate.email}</DataTableTd>
      case 'phone':
        return <DataTableTd key={columnId}>{candidate.phone}</DataTableTd>
      case 'linkedin':
        return (
          <DataTableTd key={columnId}>
            <a
              href={candidate.linkedin}
              target="_blank"
              rel="noreferrer"
              className="text-[13px] font-medium text-[var(--sx-info-500)] underline-offset-2 hover:underline"
            >
              {candidate.linkedin}
            </a>
          </DataTableTd>
        )
      case 'country':
        return <DataTableTd key={columnId}>{candidate.country}</DataTableTd>
      case 'city':
        return <DataTableTd key={columnId}>{candidate.city}</DataTableTd>
      case 'designation':
        return <DataTableTd key={columnId}>{candidate.designation}</DataTableTd>
      case 'source':
        return <DataTableTd key={columnId}>{candidate.source}</DataTableTd>
      case 'createdBy':
        return <DataTableTd key={columnId}>{candidate.createdBy}</DataTableTd>
      case 'skills':
        return <DataTableTd key={columnId}>{candidate.skills}</DataTableTd>
      case 'experience':
        return (
          <DataTableTd key={columnId}>{candidate.experienceYears} yrs</DataTableTd>
        )
      case 'profileCompleted':
        return (
          <DataTableTd key={columnId}>
            <ProfileCompletionCell
              percent={candidate.profileCompletion}
              incompleteFields={candidate.incompleteFields}
            />
          </DataTableTd>
        )
      case 'associatedJob':
        return <DataTableTd key={columnId}>{candidate.associatedJob}</DataTableTd>
      case 'portalAccess':
        return (
          <DataTableTd key={columnId}>
            <StatusPillBadge
              option={{
                value: candidate.portalAccess,
                label: portalAccessLabel(candidate.portalAccess),
                className: PORTAL_ACCESS_META[candidate.portalAccess].className,
                dotClassName:
                  PORTAL_ACCESS_META[candidate.portalAccess].dotClassName,
              }}
            />
          </DataTableTd>
        )
      default: {
        const exhaustive: never = columnId
        return <DataTableTd key={exhaustive}>—</DataTableTd>
      }
    }
  }

  return (
    <PageContainer contentClassName="gap-5">
      <PageHeader
        title="Candidates"
        subtitle={
          <>
            Find and manage people already in your database. To search by
            describing a role, use{' '}
            <Link
              to="/candidate-discovery"
              className="font-medium text-[var(--sx-neutral-900)] underline underline-offset-2"
            >
              Candidate Discovery
            </Link>
            .
          </>
        }
        actions={
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setImportOpen(true)}
            className="!h-10 w-full shrink-0 !rounded-md border-[var(--sx-neutral-300)] bg-white px-4 text-sm font-semibold text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)] sm:w-auto"
          >
            <Upload className="size-4" strokeWidth={2} aria-hidden="true" />
            Upload Resume
          </Button>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--sx-neutral-600)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder="Search name, ID, designation, skill or city"
            aria-label="Search candidates"
            className="h-11 w-full rounded-[5px] border border-[var(--sx-neutral-200)] bg-white py-2 pl-11 pr-12 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-600)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
          />
          <span
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--sx-info-500)]"
            aria-hidden="true"
          >
            <Send className="size-4" strokeWidth={1.75} />
          </span>
        </div>
        <FilterCtaButton
          count={filterCount}
          onClick={() => setMoreFiltersOpen(true)}
        />
      </div>

      <CandidatesMoreFiltersPanel
        open={moreFiltersOpen}
        onClose={() => setMoreFiltersOpen(false)}
        value={moreFilters}
        onApply={(next) => {
          setMoreFilters(next)
          setPage(1)
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--sx-neutral-900)]">
          “<span className="font-bold tabular-nums">{totalFound}</span> Candidates found”
        </p>
        <ScopeToggle
          value={scope}
          onChange={(next) => {
            setScope(next)
            setPage(1)
          }}
        />
      </div>

      <ActiveFilterChips chips={filterChips} onClearAll={clearAllFilters} />

      {showBulkActions ? (
        <BulkActionsBar
          selectedCount={selectedCount}
          entityLabel="Candidates"
          actions={getCandidateBulkActions(selectedCount)}
          actionsAlign="end"
          onAction={handleBulkAction}
          onClear={clearSelection}
          className="shadow-none"
        />
      ) : null}

      <DataTable
        minWidthClassName="min-w-[28rem] sm:min-w-[48rem] lg:min-w-[64rem]"
        footer={
          <DataTablePaginationBar
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(next) => {
              setRowsPerPage(next)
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
              ref={(input) => {
                if (input) input.indeterminate = somePageSelected
              }}
              checked={allPageSelected}
              onChange={(event) => toggleAll(event.target.checked)}
              aria-label="Select all candidates on this page"
              className="size-4 shrink-0 rounded border-[var(--sx-neutral-300)] accent-[var(--sx-neutral-900)]"
            />
          </DataTableTh>
          {visibleColumns.map((column) => (
            <DataTableSortHeader
              key={column.id}
              label={
                column.id === 'portalAccess' ? 'Portal Access' : column.label
              }
              sortable={
                column.id !== 'linkedin' && column.id !== 'portalAccess'
              }
              direction={sort?.column === column.id ? sort.direction : null}
              onSort={() => toggleSort(column.id as CandidateColumnId)}
            />
          ))}
          <DataTableActionsHeader onSettingsClick={() => setColumnsOpen(true)} />
        </DataTableHead>
        <DataTableBody>
          {pageRows.map((candidate) => (
            <DataTableRow key={candidate.id}>
              <DataTableTd checkbox>
                <input
                  type="checkbox"
                  checked={Boolean(selected[candidate.id])}
                  onChange={() => toggleOne(candidate.id)}
                  aria-label={`Select ${candidate.name}`}
                  className="size-4 shrink-0 rounded border-[var(--sx-neutral-300)] accent-[var(--sx-neutral-900)]"
                />
              </DataTableTd>
              {visibleColumns.map((column) =>
                renderCell(candidate, column.id as CandidateColumnId),
              )}
              <DataTableTd className="pr-1">
                <ThreeDotsMenu
                  triggerLabel={`Actions for ${candidate.name}`}
                  side="left"
                  items={getApplicantRowMenuItems()}
                />
              </DataTableTd>
            </DataTableRow>
          ))}

          {pageRows.length === 0 ? (
            <DataTableEmpty colSpan={colSpan}>
              <p className="font-semibold text-[var(--sx-neutral-900)]">
                No candidates match your search or filters
              </p>
              <p className="mt-1">
                {filterChips.length > 0
                  ? 'Remove a filter, or describe who you need in Candidate Discovery.'
                  : 'Upload a resume, or find people in Candidate Discovery.'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                {filterChips.length > 0 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={clearAllFilters}
                    className="!h-9 !rounded-md !border-[var(--sx-neutral-900)]/40 !text-[var(--sx-neutral-900)]"
                  >
                    Clear all filters
                  </Button>
                ) : null}
                <Link
                  to="/candidate-discovery"
                  state={query.trim() ? { prompt: query.trim() } : undefined}
                  className="inline-flex h-9 items-center rounded-md bg-[var(--sx-action)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--sx-action-hover)]"
                >
                  {query.trim()
                    ? `Search “${query.trim()}” in Candidate Discovery`
                    : 'Open Candidate Discovery'}
                </Link>
              </div>
            </DataTableEmpty>
          ) : null}
        </DataTableBody>
      </DataTable>

      <ConfigureColumnsPanel
        open={columnsOpen}
        onClose={() => setColumnsOpen(false)}
        columns={columns}
        onApply={setColumns}
      />

      <ConfirmDeleteModal
        open={confirmAction !== null}
        title={confirmAction === 'block' ? 'Block Candidates' : 'Delete Candidates'}
        confirmLabel={
          confirmAction === 'block'
            ? `Block ${selectedCount}`
            : `Delete ${selectedCount}`
        }
        message={
          confirmAction === 'block'
            ? `Block ${candidateCountLabel(selectedCount)}?`
            : `Delete ${candidateCountLabel(selectedCount)}? This action cannot be undone.`
        }
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
      />

      <ImportCandidatesPanel
        open={importOpen}
        onClose={() => setImportOpen(false)}
      />
    </PageContainer>
  )
}

function ScopeToggle({
  value,
  onChange,
}: {
  value: CandidateScope
  onChange: (value: CandidateScope) => void
}) {
  const options: Array<{ value: CandidateScope; label: string }> = [
    { value: 'my', label: 'My Candidates' },
    { value: 'all', label: 'All Candidates' },
  ]

  return (
    <div
      role="group"
      aria-label="Candidate scope"
      className="inline-flex rounded-full border border-[var(--sx-neutral-200)] bg-white p-0.5 shadow-[0_1px_2px_rgba(22,22,22,0.04)]"
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
              active
                ? 'bg-[var(--sx-neutral-900)] text-white'
                : 'text-[var(--sx-neutral-900)]/70 hover:text-[var(--sx-neutral-900)]',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
