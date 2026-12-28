import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  Send,
  Share2,
  SquarePen,
  Sparkles,
} from 'lucide-react'
import { PageContainer, PageHeader } from '../components/layout'
import { JobViewEditPanel } from '../components/jobs/JobViewEditPanel'
import { AddFetchCandidatePanel } from '../components/applications/AddFetchCandidatePanel'
import { CompareCandidatesPanel } from '../components/applications/CompareCandidatesPanel'
import {
  MAX_COMPARE,
  toComparisonCandidate,
  type ComparisonCandidate,
} from '../data/candidateComparison'
import { applyCreateFormToListing } from '../components/jobs/create/jobListingToForm'
import type { JobListing } from '../data/jobs'
import {
  APPLICANT_STATUS_META,
  APPLICANT_STATUS_OPTIONS,
  getApplicantsForJob,
  getJobByCode,
  getPipelineStages,
  type Applicant,
  type ApplicantStatus,
  type PipelineStageId,
} from '../data/applications'
import {
  Button,
  BulkActionsBar,
  ConfigureColumnsPanel,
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
  StarRating,
  StatusPillSelect,
  ShareJobPopover,
  ThreeDotsMenu,
  type TableColumnConfig,
  toast,
} from '../components/ui'

import { PipelineFunnel } from '../components/applications/PipelineFunnel'
import {
  ApplicationMoreFiltersPanel,
  emptyApplicationMoreFilters,
  matchesApplicationMoreFilters,
  type ApplicationMoreFilters,
} from '../components/applications/ApplicationMoreFiltersPanel'
import {
  getApplicantBulkActions,
  getApplicantRowMenuItems,
} from '../components/applications/applicantRowActions'

const DEFAULT_APPLICATION_COLUMNS: TableColumnConfig[] = [
  { id: 'name', label: 'Name', visible: true, required: true },
  { id: 'email', label: 'Email', visible: true },
  { id: 'experience', label: 'Experience', visible: true },
  { id: 'location', label: 'Location', visible: true },
  { id: 'cvRelevancy', label: 'CV Relevancy', visible: true },
  { id: 'nationality', label: 'Nationality', visible: true },
  { id: 'suitability', label: 'Suitability', visible: true },
  { id: 'updatedOn', label: 'Updated On', visible: true },
  { id: 'age', label: 'Age', visible: true },
  { id: 'status', label: 'Status', visible: true },
]

export function JobApplicationsPage() {
  const navigate = useNavigate()
  const { jobCode = '' } = useParams()
  /** Edits saved from the Edit Job panel (demo: kept for this visit) */
  const [editedJob, setEditedJob] = useState<JobListing | null>(null)
  const sourceJob = getJobByCode(jobCode)
  const job = editedJob && editedJob.id === sourceJob?.id ? editedJob : sourceJob
  const [editJobOpen, setEditJobOpen] = useState(false)

  const pipeline = useMemo(
    () => (job ? getPipelineStages(job) : []),
    [job],
  )
  const allApplicants = useMemo(
    () => (job ? getApplicantsForJob(job.code) : []),
    [job],
  )

  const [activeStage, setActiveStage] = useState<PipelineStageId>(
    'clientEndorsement',
  )
  const [query, setQuery] = useState('')
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false)
  const [moreFilters, setMoreFilters] = useState<ApplicationMoreFilters>(
    emptyApplicationMoreFilters,
  )
  const [shareOpen, setShareOpen] = useState(false)
  const [addCandidateOpen, setAddCandidateOpen] = useState(false)
  const shareAnchorRef = useRef<HTMLDivElement>(null)
  const [columns, setColumns] = useState<TableColumnConfig[]>(
    DEFAULT_APPLICATION_COLUMNS,
  )
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [compareOpen, setCompareOpen] = useState(false)
  /** Snapshot of the selection taken when Compare is clicked */
  const [compareCandidates, setCompareCandidates] = useState<
    ComparisonCandidate[]
  >([])
  const [statuses, setStatuses] = useState<Record<string, ApplicantStatus>>({})
  /** Every applicant for the job, so more can be added inside the panel */
  const comparePool = useMemo(
    () =>
      allApplicants.map((applicant) =>
        toComparisonCandidate(
          applicant,
          APPLICANT_STATUS_META[statuses[applicant.id] ?? applicant.status].label,
        ),
      ),
    [allApplicants, statuses],
  )
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  const filterCount = Object.values(moreFilters).filter(Boolean).length

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return allApplicants.filter((applicant) => {
      if (
        q &&
        ![applicant.name, applicant.email, applicant.location, applicant.nationality]
          .join(' ')
          .toLowerCase()
          .includes(q)
      ) {
        return false
      }
      const resolvedStatus = statuses[applicant.id] ?? applicant.status
      return matchesApplicationMoreFilters(applicant, moreFilters, resolvedStatus)
    })
  }, [allApplicants, query, moreFilters, statuses])

  const stageScoped = useMemo(() => {
    const matched = filtered.filter((a) => a.stage === activeStage)
    return matched.length > 0 ? matched : filtered
  }, [filtered, activeStage])

  const totalPages = Math.max(1, Math.ceil(stageScoped.length / rowsPerPage))
  const currentPage = Math.min(page, totalPages)
  const pageRows = stageScoped.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  )

  const pageIds = pageRows.map((r) => r.id)
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selected[id])
  const somePageSelected =
    pageIds.some((id) => selected[id]) && !allPageSelected
  const selectedIds = Object.keys(selected).filter((id) => selected[id])
  const selectedCount = selectedIds.length
  /** Bulk bar as soon as any applicant is selected (same as Candidates) */
  const showBulkActions = selectedCount > 0

  function getStatus(applicant: Applicant): ApplicantStatus {
    return statuses[applicant.id] ?? applicant.status
  }

  function setStatus(id: string, status: ApplicantStatus) {
    setStatuses((prev) => ({ ...prev, [id]: status }))
  }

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

  function handleBulkAction(actionId: string) {
    if (actionId === 'compare') {
      if (selectedCount > MAX_COMPARE) {
        toast.error(
          `You can compare up to ${MAX_COMPARE} candidates at a time. You have ${selectedCount} selected.`,
          { title: 'Compare' },
        )
        return
      }
      setCompareCandidates(
        allApplicants
          .filter((applicant) => selected[applicant.id])
          .map((applicant) =>
            toComparisonCandidate(
              applicant,
              APPLICANT_STATUS_META[getStatus(applicant)].label,
            ),
          ),
      )
      setCompareOpen(true)
      return
    }
    console.info('applicant bulk action', actionId, selectedIds)
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = { ...prev }
      if (next[id]) delete next[id]
      else next[id] = true
      return next
    })
  }

  const visibleColumns = useMemo(
    () => getVisibleTableColumns(columns),
    [columns],
  )
  const colSpan = 2 + visibleColumns.length

  function renderHeader(column: TableColumnConfig) {
    return (
      <DataTableSortHeader key={column.id} label={column.label} />
    )
  }

  function renderCell(applicant: Applicant, columnId: string) {
    const status = getStatus(applicant)
    switch (columnId) {
      case 'name':
        return (
          <DataTableTd key={columnId} strong>
            <Link
              to={`/jobs/${job?.code ?? jobCode}/applications/${applicant.id}`}
              className="font-semibold text-[var(--sx-neutral-900)] hover:underline"
            >
              {applicant.name}
            </Link>
          </DataTableTd>
        )
      case 'email':
        return <DataTableTd key={columnId}>{applicant.email}</DataTableTd>
      case 'experience':
        return (
          <DataTableTd key={columnId}>{applicant.experience}</DataTableTd>
        )
      case 'location':
        return <DataTableTd key={columnId}>{applicant.location}</DataTableTd>
      case 'cvRelevancy':
        return (
          <DataTableTd key={columnId}>
            <StarRating value={applicant.cvRelevancy} size="md" />
          </DataTableTd>
        )
      case 'nationality':
        return (
          <DataTableTd key={columnId}>{applicant.nationality}</DataTableTd>
        )
      case 'suitability':
        return (
          <DataTableTd key={columnId} className="font-semibold text-[var(--sx-success-500)]">
            {applicant.suitability}%
          </DataTableTd>
        )
      case 'updatedOn':
        return <DataTableTd key={columnId}>{applicant.updatedOn}</DataTableTd>
      case 'age':
        return <DataTableTd key={columnId}>{applicant.age}</DataTableTd>
      case 'status':
        return (
          <DataTableTd key={columnId}>
            <StatusPillSelect
              value={status}
              aria-label={`Status for ${applicant.name}`}
              options={APPLICANT_STATUS_OPTIONS.map((opt) => ({
                value: opt,
                label: APPLICANT_STATUS_META[opt].label,
                className: APPLICANT_STATUS_META[opt].className,
                dotClassName: APPLICANT_STATUS_META[opt].dotClassName,
              }))}
              onChange={(next) =>
                setStatus(applicant.id, next as ApplicantStatus)
              }
            />
          </DataTableTd>
        )
      default:
        return <DataTableTd key={columnId}>—</DataTableTd>
    }
  }

  if (!job) {
    return (
      <PageContainer contentClassName="items-center justify-center">
        <p className="text-sm font-medium text-[var(--sx-neutral-900)]">Job not found.</p>
        <Button
          type="button"
          variant="outline"
          className="mt-3"
          onClick={() => navigate('/jobs')}
        >
          Back to Jobs
        </Button>
      </PageContainer>
    )
  }

  return (
    <PageContainer contentClassName="gap-4 sm:gap-5">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => navigate('/jobs')}
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--sx-neutral-600)] transition-colors hover:text-[var(--sx-neutral-900)]"
          >
            <ArrowLeft
              className="size-3.5 shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
            Back to Jobs
          </button>
          <PageHeader
            className="mt-1"
            title={`${job.title} Applications`}
            subtitle={
              <dl className="flex flex-col gap-1 text-sm text-[var(--sx-neutral-600)] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-1 sm:gap-y-1">
                <div className="min-w-0">
                  <dt className="inline">Job ID : </dt>
                  <dd className="inline font-medium text-[var(--sx-neutral-900)]">{job.code}</dd>
                </div>
                <span className="hidden text-[var(--sx-neutral-300)] sm:inline" aria-hidden="true">
                  •
                </span>
                <div className="min-w-0">
                  <dt className="inline">Location : </dt>
                  <dd className="inline font-medium text-[var(--sx-neutral-900)]">{job.location}</dd>
                </div>
                <span className="hidden text-[var(--sx-neutral-300)] sm:inline" aria-hidden="true">
                  •
                </span>
                <div className="min-w-0">
                  <dt className="inline">Skills : </dt>
                  <dd className="inline font-medium text-[var(--sx-neutral-900)]">
                    Programming, Problem Solving
                  </dd>
                </div>
              </dl>
            }
          />
        </div>

        <div className="flex flex-col items-stretch gap-3 sm:items-end">
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAddCandidateOpen(true)}
              className="w-full !gap-2.5 !rounded-lg !border-[var(--sx-primary-200)] !bg-[var(--sx-neutral-50)] !pr-1.5 !text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-primary-50)] sm:w-auto"
            >
              Add/Fetch Candidate
              <span className="inline-flex items-center gap-1 rounded-full bg-[image:var(--sx-gradient-brand)] px-2.5 py-1 text-xs font-semibold leading-none text-white">
                <Sparkles className="size-3" strokeWidth={2.25} aria-hidden="true" />
                AI
              </span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditJobOpen(true)}
              className="w-full !rounded-md border-[var(--sx-neutral-300)] bg-white text-[var(--sx-neutral-900)] sm:w-auto"
            >
              <SquarePen className="size-3.5" aria-hidden="true" />
              Edit Job
            </Button>
            <div ref={shareAnchorRef} className="relative inline-flex w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-haspopup="menu"
                aria-expanded={shareOpen}
                onClick={() => setShareOpen((open) => !open)}
                className="w-full !rounded-md border-[var(--sx-neutral-300)] bg-white text-[var(--sx-neutral-900)] sm:w-auto"
              >
                <Share2 className="size-3.5" aria-hidden="true" />
                Share Job
              </Button>
            </div>
          </div>
        </div>
      </div>

      <PipelineFunnel
        stages={pipeline}
        activeId={activeStage}
        onChange={(id) => {
          setActiveStage(id)
          setPage(1)
        }}
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--sx-neutral-500)]"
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
            placeholder="Type here to search"
            aria-label="Search applications"
            className="h-11 w-full rounded-[5px] border border-[var(--sx-neutral-200)] bg-white py-2 pl-11 pr-12 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-400)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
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

      <CompareCandidatesPanel
        key={compareCandidates.map((c) => c.id).join()}
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        job={job}
        candidates={compareCandidates}
        pool={comparePool}
      />

      <ApplicationMoreFiltersPanel
        open={moreFiltersOpen}
        onClose={() => setMoreFiltersOpen(false)}
        value={moreFilters}
        onApply={(next) => {
          setMoreFilters(next)
          setPage(1)
        }}
      />

      {showBulkActions ? (
        <BulkActionsBar
          selectedCount={selectedCount}
          entityLabel="Candidates"
          actions={getApplicantBulkActions(selectedCount)}
          onAction={handleBulkAction}
          onClear={clearSelection}
          selectAll={{
            checked: allPageSelected,
            indeterminate: somePageSelected,
            label: 'Select All',
            onChange: toggleAll,
          }}
          className="border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-100)] shadow-none"
        />
      ) : null}

      {/* Shared DataTable — matches product table design for reuse */}
      <DataTable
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
              aria-label="Select all applicants on this page"
              className="size-4 shrink-0 rounded border-[var(--sx-neutral-300)] accent-[var(--sx-neutral-900)]"
            />
          </DataTableTh>
          {visibleColumns.map(renderHeader)}
          <DataTableActionsHeader
            onSettingsClick={() => setColumnsOpen(true)}
          />
        </DataTableHead>
        <DataTableBody>
          {pageRows.map((applicant) => (
            <DataTableRow key={applicant.id}>
              <DataTableTd checkbox>
                <input
                  type="checkbox"
                  checked={Boolean(selected[applicant.id])}
                  onChange={() => toggleOne(applicant.id)}
                  aria-label={`Select ${applicant.name}`}
                  className="size-4 shrink-0 rounded border-[var(--sx-neutral-300)] accent-[var(--sx-neutral-900)]"
                />
              </DataTableTd>
              {visibleColumns.map((column) =>
                renderCell(applicant, column.id),
              )}
              <DataTableTd className="pr-1">
                <ThreeDotsMenu
                  triggerLabel={`Actions for ${applicant.name}`}
                  side="left"
                  items={getApplicantRowMenuItems()}
                />
              </DataTableTd>
            </DataTableRow>
          ))}

          {pageRows.length === 0 ? (
            <DataTableEmpty colSpan={colSpan}>
              No applicants match the current filters.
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

      <ShareJobPopover
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        anchorRef={shareAnchorRef}
        jobCode={job.code}
        jobTitle={job.title}
      />

      <AddFetchCandidatePanel
        open={addCandidateOpen}
        onClose={() => setAddCandidateOpen(false)}
        job={job}
      />

      <JobViewEditPanel
        open={editJobOpen}
        job={job}
        initialMode="edit"
        onClose={() => setEditJobOpen(false)}
        onSave={(current, form) => {
          const next = applyCreateFormToListing(current, form)
          setEditedJob(next)
          toast.success(`“${next.title}” was saved.`, { title: 'Job updated' })
        }}
      />
    </PageContainer>
  )
}
