import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  EyeOff,
  FolderOpen,
  LayoutList,
  SquarePen,
  UserPlus,
} from 'lucide-react'
import { PageContainer, PageHeader } from '../components/layout'
import { OneWayFilterSortPanel } from '../components/interviews/OneWayFilterSortPanel'
import { ViewTemplatesPanel } from '../components/interviews/ViewTemplatesPanel'
import { InviteCandidatesPanel } from '../components/interviews/InviteCandidatesPanel'
import {
  BulkActionsBar,
  Button,
  FilterCtaButton,
  SegmentedControl,
  ThreeDotsMenu,
  toast,
  type ThreeDotsMenuItem,
} from '../components/ui'
import { cn } from '../lib/cn'
import {
  ONE_WAY_TYPE_META,
  countOneWayFilters,
  emptyOneWayFilters,
  getOneWayInterviews,
  type OneWayFilterValues,
  type OneWayInterview,
  type OneWayStatus,
} from '../data/oneWayInterviews'

const ROW_ACTIONS: Array<{ id: string; label: string; icon: ThreeDotsMenuItem['icon'] }> = [
  {
    id: 'open',
    label: 'Open interview set',
    icon: <FolderOpen strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: 'viewTemplates',
    label: 'View Templates (read-only)',
    icon: <LayoutList strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: 'edit',
    label: 'Edit Interview Set',
    icon: <SquarePen strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: 'invite',
    label: 'Invite Candidates',
    icon: <UserPlus strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: 'deactivate',
    label: 'Mark as inactive',
    icon: <EyeOff strokeWidth={1.75} aria-hidden="true" />,
  },
]

/**
 * One-Way Interviews list — matches design cards + Active/Inactive switcher.
 */
export function OneWayInterviewsPage() {
  const navigate = useNavigate()
  const all = useMemo(() => getOneWayInterviews(), [])

  const [status, setStatus] = useState<OneWayStatus>('active')
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [templatesFor, setTemplatesFor] = useState<OneWayInterview | null>(null)
  const [inviteFor, setInviteFor] = useState<OneWayInterview | null>(null)
  const [filters, setFilters] = useState<OneWayFilterValues>(emptyOneWayFilters)

  const jobReqIdOptions = useMemo(
    () => [...new Set(all.map((i) => i.jobReqId))].sort(),
    [all],
  )
  const recruiterOptions = useMemo(
    () => [...new Set(all.map((i) => i.recruiter))].sort(),
    [all],
  )

  const filtered = useMemo(() => {
    let rows = all.filter((item) => item.status === status)
    if (filters.type) {
      rows = rows.filter((item) => item.type === filters.type)
    }
    if (filters.jobReqId) {
      rows = rows.filter((item) => item.jobReqId === filters.jobReqId)
    }
    if (filters.recruiter) {
      rows = rows.filter((item) => item.recruiter === filters.recruiter)
    }

    rows = [...rows].sort((a, b) => {
      switch (filters.sortBy) {
        case 'title':
          return a.title.localeCompare(b.title)
        case 'createdOn':
          return a.createdOn.localeCompare(b.createdOn)
        case 'updatedOn':
          return a.updatedOn.localeCompare(b.updatedOn)
        default: {
          const _exhaustive: never = filters.sortBy
          return _exhaustive
        }
      }
    })
    return rows
  }, [all, status, filters])

  const totalFound = filtered.length
  const selectedCount = Object.values(selected).filter(Boolean).length
  const filterCount = countOneWayFilters(filters)

  function toggleSelect(id: string) {
    setSelected((current) => ({ ...current, [id]: !current[id] }))
  }

  function toggleSelectAll(checked: boolean) {
    if (!checked) {
      setSelected({})
      return
    }
    setSelected(Object.fromEntries(filtered.map((r) => [r.id, true])))
  }

  function handleRowAction(id: string, interview: OneWayInterview) {
    switch (id) {
      case 'open':
        navigate(`/e2e-interviews/one-way/${interview.id}`)
        return
      case 'viewTemplates':
        setTemplatesFor(interview)
        return
      case 'edit':
        navigate(`/e2e-interviews/one-way/${interview.id}/edit`)
        return
      case 'invite':
        setInviteFor(interview)
        return
      case 'deactivate':
        toast.success(`“${interview.title}” marked as inactive.`, {
          title: 'Mark as inactive',
        })
        return
    }
  }

  return (
    <PageContainer contentClassName="gap-5">
      <PageHeader
        title="One-Way Interviews"
        subtitle="Manage and track all one-way interviews."
        actions={
          <>
            <Button
              type="button"
              onClick={() => navigate('/e2e-interviews/one-way/new')}
              className="!h-10 !rounded-md bg-[var(--sx-action)] px-4 text-sm font-semibold text-white hover:bg-[var(--sx-action-hover)]"
            >
              Create Interview
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--sx-neutral-900)]/80">
          <span className="font-semibold tabular-nums">
            &quot;{String(totalFound).padStart(2, '0')} Interviews found&quot;
          </span>
        </p>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          <SegmentedControl
            value={status}
            aria-label="Interview status"
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
            onChange={(next) => {
              setStatus(next)
              setSelected({})
            }}
            className="w-full sm:w-auto"
          />
          <FilterCtaButton
            label="Filter & Sort By"
            count={filterCount}
            onClick={() => setFiltersOpen(true)}
            className="!h-9 !rounded-full !border-[var(--sx-neutral-200)] !px-3.5 !text-xs !font-semibold !shadow-none sm:!h-8"
          />
        </div>
      </div>

      {selectedCount > 0 ? (
        <BulkActionsBar
          selectedCount={selectedCount}
          entityLabel="Interviews"
          actions={ROW_ACTIONS.map(({ id, label, icon }) => ({
            id,
            label,
            icon,
          }))}
          onAction={(id) => {
            toast.success(`Bulk action “${id}” applied to ${selectedCount} interview(s).`, {
              title: 'Bulk action',
            })
          }}
          onClear={() => setSelected({})}
          selectAll={{
            checked:
              filtered.length > 0 && filtered.every((r) => selected[r.id]),
            indeterminate:
              selectedCount > 0 && selectedCount < filtered.length,
            onChange: toggleSelectAll,
          }}
        />
      ) : null}

      <div className="flex flex-col gap-3">
        {filtered.map((interview) => (
          <InterviewCard
            key={interview.id}
            interview={interview}
            selected={Boolean(selected[interview.id])}
            onSelectChange={() => toggleSelect(interview.id)}
            onAction={(actionId) => handleRowAction(actionId, interview)}
            onOpen={() => navigate(`/e2e-interviews/one-way/${interview.id}`)}
          />
        ))}

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--sx-neutral-200)] bg-white px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[var(--sx-neutral-900)]">
              No {status} interviews found
            </p>
            <p className="mt-1 text-sm text-[var(--sx-neutral-500)]">
              Adjust filters or create a new one-way interview.
            </p>
          </div>
        ) : null}
      </div>

      <OneWayFilterSortPanel
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        value={filters}
        jobReqIdOptions={jobReqIdOptions}
        recruiterOptions={recruiterOptions}
        onApply={setFilters}
      />

      <ViewTemplatesPanel
        open={templatesFor !== null}
        interview={templatesFor}
        onClose={() => setTemplatesFor(null)}
        onEditInterviewSet={() => {
          const interview = templatesFor
          setTemplatesFor(null)
          if (interview) handleRowAction('edit', interview)
        }}
      />

      <InviteCandidatesPanel
        open={inviteFor !== null}
        interview={inviteFor}
        onClose={() => setInviteFor(null)}
      />
    </PageContainer>
  )
}

function InterviewCard({
  interview,
  selected,
  onSelectChange,
  onAction,
  onOpen,
}: {
  interview: OneWayInterview
  selected: boolean
  onSelectChange: () => void
  onAction: (id: string) => void
  onOpen: () => void
}) {
  const menuItems: ThreeDotsMenuItem[] = ROW_ACTIONS.map((item) => ({
    id: item.id,
    label: item.label,
    icon: item.icon,
  }))

  return (
    <article className="rounded-xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(22,22,22,0.04)] sm:px-5 sm:py-4">
      <div className="flex gap-3">
        <input
          type="checkbox"
          checked={selected}
          onChange={onSelectChange}
          className="mt-1 size-4 shrink-0 rounded border-line accent-[var(--sx-neutral-900)]"
          aria-label={`Select ${interview.title}`}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpen}
                className="text-left text-sm font-bold text-[var(--sx-neutral-900)] transition-colors hover:text-[var(--sx-neutral-800)] hover:underline sm:text-base"
              >
                {interview.title}
              </button>
              {interview.roundTypes.map((type) => (
                <span
                  key={type}
                  className={cn(
                    'inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-semibold',
                    ONE_WAY_TYPE_META[type].className,
                  )}
                >
                  {ONE_WAY_TYPE_META[type].label}
                </span>
              ))}
              <span className="text-xs text-[var(--sx-neutral-500)]">
                {interview.jobReqId} · {interview.location}
              </span>
            </div>

            <ThreeDotsMenu
              triggerLabel={`Actions for ${interview.title}`}
              side="left"
              items={menuItems}
              onItemSelect={onAction}
            />
          </div>


          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
            <MetaField label="Rounds" value={String(interview.rounds)} />
            <MetaField
              label="Avatar"
              value={interview.avatarEnabled ? 'Enabled' : 'Disabled'}
            />
            <MetaField
              label="Templates Created"
              value={interview.templatesCreated}
            />
            <MetaField
              label="Link Expiration Duration"
              value={interview.linkExpiration}
            />
            <MetaField label="Created On" value={interview.createdOn} />
            <MetaField label="Updated On" value={interview.updatedOn} />
          </div>
        </div>
      </div>
    </article>
  )
}

function MetaField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium text-[var(--sx-neutral-500)]">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-[var(--sx-neutral-900)]">{value}</p>
    </div>
  )
}
