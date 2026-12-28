import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Copy,
  EyeOff,
  FolderOpen,
  Phone,
  Search,
  Send,
  SquarePen,
  Trash2,
} from 'lucide-react'
import { PageContainer, PageHeader } from '../components/layout'
import { SettingsUnderlineTabs } from '../components/settings/SettingsUnderlineTabs'
import {
  BulkActionsBar,
  Button,
  SegmentedControl,
  ThreeDotsMenu,
  toast,
  type ThreeDotsMenuItem,
} from '../components/ui'
import { cn } from '../lib/cn'
import {
  TELEPHONIC_CALL_STATUS_META,
  TELEPHONIC_KIND_META,
  countTelephonicSetsByKind,
  filterTelephonicCalls,
  filterTelephonicSets,
  getTelephonicCalls,
  getTelephonicSets,
  type TelephonicCall,
  type TelephonicInterviewSet,
  type TelephonicSetFilter,
} from '../data/telephonicInterviews'

type MainTab = 'sets' | 'interviews'

const SET_ACTIONS: Array<{
  id: string
  label: string
  icon: ThreeDotsMenuItem['icon']
}> = [
  {
    id: 'open',
    label: 'Open interview set',
    icon: <FolderOpen strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: 'edit',
    label: 'Edit Interview Set',
    icon: <SquarePen strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: 'duplicate',
    label: 'Duplicate set',
    icon: <Copy strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: 'deactivate',
    label: 'Mark as inactive',
    icon: <EyeOff strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: 'delete',
    label: 'Delete set',
    icon: <Trash2 strokeWidth={1.75} aria-hidden="true" />,
  },
]

const CALL_ACTIONS: Array<{
  id: string
  label: string
  icon: ThreeDotsMenuItem['icon']
}> = [
  {
    id: 'view',
    label: 'View call details',
    icon: <FolderOpen strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    id: 'retry',
    label: 'Retry call',
    icon: <Phone strokeWidth={1.75} aria-hidden="true" />,
  },
]

/**
 * Telephonic Interview landing — One-Way card layout with set/call data.
 */
export function TelephonicInterviewPage() {
  const navigate = useNavigate()
  const allSets = useMemo(() => getTelephonicSets(), [])
  const allCalls = useMemo(() => getTelephonicCalls(), [])

  const [mainTab, setMainTab] = useState<MainTab>('sets')
  const [kindFilter, setKindFilter] = useState<TelephonicSetFilter>('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Record<string, boolean>>({})

  const filteredSets = useMemo(
    () => filterTelephonicSets(allSets, kindFilter, query, 'active'),
    [allSets, kindFilter, query],
  )
  const filteredCalls = useMemo(
    () => filterTelephonicCalls(allCalls, kindFilter, query),
    [allCalls, kindFilter, query],
  )

  const kindCounts = useMemo(
    () => ({
      all: countTelephonicSetsByKind(allSets, 'all'),
      'pre-screening': countTelephonicSetsByKind(allSets, 'pre-screening'),
      assessment: countTelephonicSetsByKind(allSets, 'assessment'),
    }),
    [allSets],
  )

  const rows = mainTab === 'sets' ? filteredSets : filteredCalls
  const totalFound = rows.length
  const selectedCount = Object.values(selected).filter(Boolean).length
  const entityLabel = mainTab === 'sets' ? 'Sets' : 'Interviews'

  function clearSelection() {
    setSelected({})
  }

  function toggleSelect(id: string) {
    setSelected((current) => ({ ...current, [id]: !current[id] }))
  }

  function toggleSelectAll(checked: boolean) {
    if (!checked) {
      clearSelection()
      return
    }
    setSelected(Object.fromEntries(rows.map((row) => [row.id, true])))
  }

  function handleSetAction(id: string, set: TelephonicInterviewSet) {
    switch (id) {
      case 'open':
        toast.success(`Opening “${set.name}”.`, { title: 'Interview set' })
        return
      case 'edit':
        toast.success(`Edit “${set.name}”.`, { title: 'Interview set' })
        return
      case 'duplicate':
        toast.success(`Duplicated “${set.name}”.`, { title: 'Interview set' })
        return
      case 'deactivate':
        toast.success(`“${set.name}” marked as inactive.`, {
          title: 'Mark as inactive',
        })
        return
      case 'delete':
        toast.success(`“${set.name}” deleted.`, { title: 'Delete set' })
        return
      default:
        return
    }
  }

  function handleCallAction(id: string, call: TelephonicCall) {
    switch (id) {
      case 'view':
        toast.success(`Opening call for ${call.candidateName}.`, {
          title: 'Call details',
        })
        return
      case 'retry':
        toast.success(`Retrying call to ${call.candidateName}.`, {
          title: 'Retry call',
        })
        return
      default:
        return
    }
  }

  return (
    <PageContainer contentClassName="gap-5">
      <PageHeader
        title="Telephonic Interview"
        subtitle="Yes / no question sets the voice agent asks over the phone. The Default set is used when none is chosen."
        actions={
          <Button
            type="button"
            onClick={() => navigate('/telephonic-interview/sets/new')}
            className="!h-10 !rounded-md bg-[var(--sx-action)] px-4 text-sm font-semibold text-white hover:bg-[var(--sx-action-hover)]"
          >
            Create Interview Set
          </Button>
        }
      />

      <SettingsUnderlineTabs
        aria-label="Telephonic interview views"
        value={mainTab}
        options={[
          {
            value: 'sets',
            label: `Interview Sets (${allSets.length})`,
          },
          {
            value: 'interviews',
            label: `All Interviews (${allCalls.length})`,
          },
        ]}
        onChange={(next) => {
          setMainTab(next)
          clearSelection()
          setQuery('')
        }}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--sx-neutral-900)]/80">
          <span className="font-semibold tabular-nums">
            &quot;{String(totalFound).padStart(2, '0')}{' '}
            {mainTab === 'sets' ? 'Sets' : 'Interviews'} found&quot;
          </span>
        </p>

        <SegmentedControl
          value={kindFilter}
          aria-label="Set type filter"
          options={[
            { value: 'all', label: `All sets (${kindCounts.all})` },
            {
              value: 'pre-screening',
              label: `Pre-screenings (${kindCounts['pre-screening']})`,
            },
            {
              value: 'assessment',
              label: `Assessments (${kindCounts.assessment})`,
            },
          ]}
          onChange={(next) => {
            setKindFilter(next)
            clearSelection()
          }}
          className="w-full sm:w-auto"
        />
      </div>

      <div className="relative min-w-0">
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
            clearSelection()
          }}
          placeholder={
            mainTab === 'sets' ? 'Search sets' : 'Search interviews'
          }
          aria-label={mainTab === 'sets' ? 'Search sets' : 'Search interviews'}
          className="h-11 w-full rounded-[5px] border border-[var(--sx-neutral-200)] bg-white py-2 pl-11 pr-12 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-400)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
        />
        <span
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--sx-info-500)]"
          aria-hidden="true"
        >
          <Send className="size-4" strokeWidth={1.75} />
        </span>
      </div>

      {selectedCount > 0 ? (
        <BulkActionsBar
          selectedCount={selectedCount}
          entityLabel={entityLabel}
          actions={(mainTab === 'sets' ? SET_ACTIONS : CALL_ACTIONS).map(
            ({ id, label, icon }) => ({ id, label, icon }),
          )}
          onAction={(id) => {
            toast.success(
              `Bulk action “${id}” applied to ${selectedCount} ${entityLabel.toLowerCase()}.`,
              { title: 'Bulk action' },
            )
          }}
          onClear={clearSelection}
          selectAll={{
            checked: rows.length > 0 && rows.every((row) => selected[row.id]),
            indeterminate: selectedCount > 0 && selectedCount < rows.length,
            onChange: toggleSelectAll,
          }}
        />
      ) : null}

      <div className="flex flex-col gap-3">
        {mainTab === 'sets'
          ? filteredSets.map((set) => (
              <SetCard
                key={set.id}
                set={set}
                selected={Boolean(selected[set.id])}
                onSelectChange={() => toggleSelect(set.id)}
                onAction={(actionId) => handleSetAction(actionId, set)}
                onOpen={() => handleSetAction('open', set)}
              />
            ))
          : filteredCalls.map((call) => (
              <CallCard
                key={call.id}
                call={call}
                selected={Boolean(selected[call.id])}
                onSelectChange={() => toggleSelect(call.id)}
                onAction={(actionId) => handleCallAction(actionId, call)}
                onOpen={() => handleCallAction('view', call)}
              />
            ))}

        {rows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--sx-neutral-200)] bg-white px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[var(--sx-neutral-900)]">
              No {mainTab === 'sets' ? 'sets' : 'interviews'} found
            </p>
            <p className="mt-1 text-sm text-[var(--sx-neutral-500)]">
              Adjust filters or create a new interview set.
            </p>
          </div>
        ) : null}
      </div>
    </PageContainer>
  )
}

function SetCard({
  set,
  selected,
  onSelectChange,
  onAction,
  onOpen,
}: {
  set: TelephonicInterviewSet
  selected: boolean
  onSelectChange: () => void
  onAction: (id: string) => void
  onOpen: () => void
}) {
  const menuItems: ThreeDotsMenuItem[] = SET_ACTIONS.map((item) => ({
    id: item.id,
    label: item.label,
    icon: item.icon,
  }))
  const progress =
    set.calls > 0 ? Math.round((set.callsCompleted / set.calls) * 100) : 0

  return (
    <article className="rounded-xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(22,22,22,0.04)] sm:px-5 sm:py-4">
      <div className="flex gap-3">
        <input
          type="checkbox"
          checked={selected}
          onChange={onSelectChange}
          className="mt-1 size-4 shrink-0 rounded border-line accent-[var(--sx-neutral-900)]"
          aria-label={`Select ${set.name}`}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpen}
                  className="text-left text-sm font-bold text-[var(--sx-neutral-900)] transition-colors hover:text-[var(--sx-neutral-800)] hover:underline sm:text-base"
                >
                  {set.name}
                </button>
                <span
                  className={cn(
                    'inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-semibold',
                    TELEPHONIC_KIND_META[set.kind].className,
                  )}
                >
                  {TELEPHONIC_KIND_META[set.kind].label}
                </span>
                <span className="inline-flex h-6 items-center rounded-full bg-[var(--sx-neutral-100)] px-2.5 text-[11px] font-semibold text-[var(--sx-neutral-600)]">
                  {set.language}
                </span>
                {set.isDefault ? (
                  <span className="inline-flex h-6 items-center rounded-full bg-[var(--sx-info-50)] px-2.5 text-[11px] font-semibold text-[var(--sx-info-600)]">
                    Default
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs text-[var(--sx-neutral-500)]">
                Saved {set.savedAt} by {set.savedBy}
              </p>
            </div>

            <ThreeDotsMenu
              triggerLabel={`Actions for ${set.name}`}
              side="left"
              items={menuItems}
              onItemSelect={onAction}
            />
          </div>

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px]">
              <span className="font-medium text-[var(--sx-neutral-700)]">
                {set.callsCompleted} of {set.calls} calls completed
              </span>
              <span className="font-semibold tabular-nums text-[var(--sx-neutral-900)]">
                {progress}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--sx-neutral-100)]">
              <div
                className="h-full rounded-full bg-[var(--sx-success-500)]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
            <MetaField label="Questions" value={String(set.questions)} />
            <MetaField label="Rule" value={set.rule} />
            <MetaField label="Calls" value={String(set.calls)} />
            <MetaField label="Updated On" value={set.updatedOn} />
          </div>
        </div>
      </div>
    </article>
  )
}

function CallCard({
  call,
  selected,
  onSelectChange,
  onAction,
  onOpen,
}: {
  call: TelephonicCall
  selected: boolean
  onSelectChange: () => void
  onAction: (id: string) => void
  onOpen: () => void
}) {
  const menuItems: ThreeDotsMenuItem[] = CALL_ACTIONS.map((item) => ({
    id: item.id,
    label: item.label,
    icon: item.icon,
  }))
  const status = TELEPHONIC_CALL_STATUS_META[call.status]

  return (
    <article className="rounded-xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(22,22,22,0.04)] sm:px-5 sm:py-4">
      <div className="flex gap-3">
        <input
          type="checkbox"
          checked={selected}
          onChange={onSelectChange}
          className="mt-1 size-4 shrink-0 rounded border-line accent-[var(--sx-neutral-900)]"
          aria-label={`Select ${call.candidateName}`}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpen}
                className="text-left text-sm font-bold text-[var(--sx-neutral-900)] transition-colors hover:text-[var(--sx-neutral-800)] hover:underline sm:text-base"
              >
                {call.candidateName}
              </button>
              <span
                className={cn(
                  'inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-semibold',
                  TELEPHONIC_KIND_META[call.kind].className,
                )}
              >
                {TELEPHONIC_KIND_META[call.kind].label}
              </span>
              <span
                className={cn(
                  'inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-semibold',
                  status.className,
                )}
              >
                {status.label}
              </span>
              <span className="text-xs text-[var(--sx-neutral-500)]">{call.setName}</span>
            </div>

            <ThreeDotsMenu
              triggerLabel={`Actions for ${call.candidateName}`}
              side="left"
              items={menuItems}
              onItemSelect={onAction}
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
            <MetaField label="Phone" value={call.phone} />
            <MetaField label="Score" value={call.score} />
            <MetaField label="Duration" value={call.duration} />
            <MetaField label="Called On" value={call.calledOn} />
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
      <p className="mt-0.5 truncate text-sm font-medium text-[var(--sx-neutral-900)]">
        {value}
      </p>
    </div>
  )
}
