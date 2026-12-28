import { useMemo, useState, type ReactNode } from 'react'
import { ArrowRight, Plus } from 'lucide-react'
import {
  getTeamPanelJobs,
  jobRosterLabel,
  TEAM_PANEL_DURATION_OPTIONS,
  TEAM_PANEL_TIMEZONE_OPTIONS,
  type InterviewPanelLoop,
  type TeamPanelJob,
  type TeamPanelJobStatus,
  type TeamPanelParticipant,
} from '../../data/teamPanelConfig'
import { Button, MetricCard, Select, Switch, toast } from '../ui'
import { cn } from '../../lib/cn'

type StatusFilter = 'all' | 'configured' | 'pending'
type RoleKind = 'recruiter' | 'hiringManager'
type ParticipantSlot = 'organizer' | 'mandatory' | 'optional'

/**
 * Team Panel Configurations — job loop setup + configuration status sidebar.
 */
export function TeamPanelConfigurations() {
  const initialJobs = useMemo(() => getTeamPanelJobs(), [])
  const [jobs, setJobs] = useState<TeamPanelJob[]>(initialJobs)
  const [selectedJobId, setSelectedJobId] = useState(initialJobs[0]?.id ?? '')
  const [team, setTeam] = useState(
    initialJobs[0]?.teamOptions[0] ?? 'Internal Team',
  )
  const [roleKind, setRoleKind] = useState<RoleKind>('recruiter')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {}
    for (const job of initialJobs) {
      for (const panel of job.panels) {
        if (panel.defaultExpanded) map[panel.id] = true
      }
    }
    return map
  })

  const selectedJob = jobs.find((j) => j.id === selectedJobId) ?? jobs[0]

  const configuredCount = jobs.filter((j) => j.status === 'configured').length
  const pendingCount = jobs.filter((j) => j.status === 'pending').length

  const filteredSidebarJobs = useMemo(() => {
    if (statusFilter === 'all') return jobs
    return jobs.filter((j) => j.status === statusFilter)
  }, [jobs, statusFilter])

  function selectJob(jobId: string) {
    setSelectedJobId(jobId)
    const job = jobs.find((j) => j.id === jobId)
    if (job) setTeam(job.teamOptions[0] ?? 'Internal Team')
  }

  function updatePanel(
    panelId: string,
    updater: (panel: InterviewPanelLoop) => InterviewPanelLoop,
  ) {
    setJobs((current) =>
      current.map((job) => {
        if (job.id !== selectedJobId) return job
        return {
          ...job,
          panels: job.panels.map((p) =>
            p.id === panelId ? updater(p) : p,
          ),
        }
      }),
    )
  }

  function togglePanelEnabled(panelId: string, enabled: boolean) {
    updatePanel(panelId, (p) => ({ ...p, enabled }))
    setExpanded((current) => ({
      ...current,
      [panelId]: enabled,
    }))
  }

  function setPanelField(
    panelId: string,
    patch: Partial<Pick<InterviewPanelLoop, 'duration' | 'timezone'>>,
  ) {
    updatePanel(panelId, (p) => ({ ...p, ...patch }))
  }

  function addTag(panelId: string, slot: ParticipantSlot) {
    updatePanel(panelId, (panel) => {
      const person = panel[slot]
      const nextTag = `Tag ${person.tags.length + 1}`
      return {
        ...panel,
        [slot]: { ...person, tags: [...person.tags, nextTag] },
      }
    })
    toast.success('Tag added to participant.', { title: 'Add Tag' })
  }

  function handleSave() {
    toast.success('Team panel configuration saved.', { title: 'Saved' })
  }

  function handleStartMail() {
    toast.success('Applicant mail loop queued.', {
      title: 'Sending mail',
    })
  }

  if (!selectedJob) return null

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
      {/* Main configuration column */}
      <div className="flex min-w-0 flex-col gap-5 xl:col-span-8 2xl:col-span-9">
        {/* Job roster */}
        <ConfigFieldRow
          label="Target Job Requisition Roster"
          hint="Independent scheduling loop configurations per role."
        >
          <Select
            options={jobs.map((j) => ({
              value: j.id,
              label: jobRosterLabel(j),
            }))}
            value={selectedJobId}
            placeholder="Select job"
            onChange={(e) => selectJob(e.target.value)}
            className="bg-white"
          />
        </ConfigFieldRow>

        {/* Team + role radios */}
        <ConfigFieldRow
          label="Target Job Requisition Roster"
          hint="Independent scheduling loop configurations per role."
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="min-w-0 flex-1">
              <Select
                options={selectedJob.teamOptions}
                value={team}
                placeholder="Select team"
                onChange={(e) => setTeam(e.target.value)}
                className="bg-white"
              />
            </div>
            <div
              className="flex shrink-0 items-center gap-4 sm:gap-5"
              role="radiogroup"
              aria-label="Configuration owner"
            >
              <RoleRadio
                checked={roleKind === 'recruiter'}
                label="Recruiter"
                onChange={() => setRoleKind('recruiter')}
              />
              <RoleRadio
                checked={roleKind === 'hiringManager'}
                label="Hiring Manager"
                onChange={() => setRoleKind('hiringManager')}
              />
            </div>
          </div>
        </ConfigFieldRow>

        {/* Panel accordions */}
        <div className="flex flex-col gap-3">
          {selectedJob.panels.map((panel) => {
            const isOpen = Boolean(expanded[panel.id])
            return (
              <InterviewPanelAccordion
                key={panel.id}
                panel={panel}
                roleLabel={selectedJob.title}
                open={isOpen}
                onToggleOpen={() =>
                  setExpanded((current) => ({
                    ...current,
                    [panel.id]: !current[panel.id],
                  }))
                }
                onEnabledChange={(on) => togglePanelEnabled(panel.id, on)}
                onDurationChange={(value) =>
                  setPanelField(panel.id, { duration: value })
                }
                onTimezoneChange={(value) =>
                  setPanelField(panel.id, { timezone: value })
                }
                onAddTag={(slot) => addTag(panel.id, slot)}
              />
            )
          })}
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center gap-4 pt-1">
          <Button
            type="button"
            onClick={handleSave}
            className="!h-10 min-w-[5.5rem] !rounded-md !bg-[var(--sx-action)] px-6 text-sm font-semibold text-white hover:!bg-[var(--sx-action-hover)]"
          >
            Save
          </Button>
          <button
            type="button"
            onClick={handleStartMail}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sx-primary-600)] transition-colors hover:text-[var(--sx-primary-600)]"
          >
            Start Sending Mail to Applicants
            <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Status sidebar */}
      <aside className="xl:col-span-4 2xl:col-span-3">
        <div className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--sx-neutral-900)]">
            Team Panel Configuration Status
          </h2>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <MetricCard label="Configured" value={configuredCount} />
            <MetricCard label="Pending" value={pendingCount} />
          </div>

          <div
            className="mt-4 flex flex-wrap items-center gap-1 border-b border-[var(--sx-neutral-100)] pb-2"
            role="tablist"
            aria-label="Filter by status"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'configured', label: 'Configured' },
                { id: 'pending', label: 'Pending' },
              ] as const
            ).map((item) => {
              const active = statusFilter === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(item.id)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-semibold transition-colors',
                    active
                      ? 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-900)]'
                      : 'text-[var(--sx-neutral-500)] hover:text-[var(--sx-neutral-900)]',
                  )}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          <ul className="mt-3 flex flex-col gap-0">
            {filteredSidebarJobs.map((job) => (
              <li key={job.id}>
                <button
                  type="button"
                  onClick={() => selectJob(job.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-md px-1 py-2.5 text-left transition-colors',
                    'hover:bg-[var(--sx-neutral-50)]',
                    job.id === selectedJobId && 'bg-[var(--sx-neutral-50)]',
                  )}
                >
                  <span className="min-w-0 truncate text-sm font-medium text-[var(--sx-neutral-900)]">
                    {job.title}
                  </span>
                  <StatusPill status={job.status} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}

function ConfigFieldRow({
  label,
  hint,
  children,
}: {
  label: string
  hint: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[var(--sx-neutral-200)] bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5">
      <div className="min-w-0 shrink-0 sm:max-w-[14rem] lg:max-w-[16rem]">
        <p className="text-sm font-bold text-[var(--sx-neutral-900)]">{label}</p>
        <p className="mt-0.5 text-xs leading-snug text-[var(--sx-neutral-500)]">{hint}</p>
      </div>
      <div className="min-w-0 w-full flex-1">{children}</div>
    </div>
  )
}

function RoleRadio({
  checked,
  label,
  onChange,
}: {
  checked: boolean
  label: string
  onChange: () => void
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2">
      <span className="relative inline-flex size-[1.125rem] shrink-0 items-center justify-center">
        <input
          type="radio"
          checked={checked}
          onChange={onChange}
          className="peer size-[1.125rem] appearance-none rounded-full border-2 border-[var(--sx-neutral-300)] transition-colors checked:border-[var(--sx-neutral-900)]"
        />
        <span
          className={cn(
            'pointer-events-none absolute size-2 rounded-full bg-[var(--sx-neutral-900)] opacity-0 transition-opacity',
            'peer-checked:opacity-100',
          )}
          aria-hidden="true"
        />
      </span>
      <span className="text-sm font-medium text-[var(--sx-neutral-900)]">{label}</span>
    </label>
  )
}

function InterviewPanelAccordion({
  panel,
  roleLabel,
  open,
  onToggleOpen,
  onEnabledChange,
  onDurationChange,
  onTimezoneChange,
  onAddTag,
}: {
  panel: InterviewPanelLoop
  roleLabel: string
  open: boolean
  onToggleOpen: () => void
  onEnabledChange: (enabled: boolean) => void
  onDurationChange: (value: string) => void
  onTimezoneChange: (value: string) => void
  onAddTag: (slot: ParticipantSlot) => void
}) {
  const muted = !panel.enabled

  return (
    <section
      className={cn(
        'overflow-hidden rounded-xl border bg-white transition-colors',
        muted ? 'border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)]' : 'border-[var(--sx-neutral-200)]',
      )}
    >
      <header className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
        <button
          type="button"
          onClick={onToggleOpen}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
          aria-expanded={open}
        >
          <span
            className={cn(
              'min-w-0 text-sm font-bold',
              muted
                ? 'text-[var(--sx-neutral-400)] line-through decoration-[var(--sx-neutral-400)]'
                : 'text-[var(--sx-neutral-900)]',
            )}
          >
            {panel.title} [{roleLabel}]
          </span>
          <LoopBadge enabled={panel.enabled} />
        </button>
        <Switch
          checked={panel.enabled}
          onCheckedChange={onEnabledChange}
          className="!gap-0"
        />
      </header>

      {open ? (
        <div className="border-t border-[var(--sx-neutral-100)] px-4 pb-4 pt-4 sm:px-5">
          {/* Participants */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <ParticipantColumn
              title="Interview Organizer"
              person={panel.organizer}
              variant="organizer"
              onAddTag={() => onAddTag('organizer')}
            />
            <ParticipantColumn
              title="Mandatory Participants"
              person={panel.mandatory}
              variant="mandatory"
              onAddTag={() => onAddTag('mandatory')}
            />
            <ParticipantColumn
              title="Optional Participants"
              person={panel.optional}
              variant="optional"
              onAddTag={() => onAddTag('optional')}
            />
          </div>

          {/* Duration + timezone */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Interview Durations (Minutes)"
              options={TEAM_PANEL_DURATION_OPTIONS}
              value={panel.duration}
              onChange={(e) => onDurationChange(e.target.value)}
              className="bg-white"
            />
            <Select
              label="Fallback Target Timezone"
              options={TEAM_PANEL_TIMEZONE_OPTIONS}
              value={panel.timezone}
              onChange={(e) => onTimezoneChange(e.target.value)}
              className="bg-white"
            />
          </div>

          {/* Working hours summary */}
          <div className="mt-4 rounded-lg border border-[var(--sx-neutral-200)] bg-white px-3 py-3 sm:px-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--sx-neutral-500)]">
                  Recruiter Details
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--sx-neutral-900)]">
                  {panel.workingHours.recruiterName}
                </p>
                <p className="truncate text-xs text-[var(--sx-primary-600)]">
                  {panel.workingHours.recruiterEmail}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--sx-neutral-500)]">
                  Working Days
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--sx-neutral-900)]">
                  {panel.workingHours.workingDays.join(', ')}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--sx-neutral-500)]">
                  Start Time Hrs
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--sx-success-500)]">
                  {panel.workingHours.startTime}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--sx-neutral-500)]">
                  End Time Hrs
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--sx-danger-500)]">
                  {panel.workingHours.endTime}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

function LoopBadge({ enabled }: { enabled: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.04em]',
        enabled
          ? 'bg-[var(--sx-warning-500)] text-[var(--sx-warning-700)]'
          : 'bg-[var(--sx-neutral-200)] text-[var(--sx-neutral-600)]',
      )}
    >
      {enabled ? 'Active Loop' : 'Muted Loop'}
    </span>
  )
}

function ParticipantColumn({
  title,
  person,
  variant,
  onAddTag,
}: {
  title: string
  person: TeamPanelParticipant
  variant: ParticipantSlot
  onAddTag: () => void
}) {
  const cardClass =
    variant === 'mandatory'
      ? 'border-[var(--sx-danger-200)] bg-[var(--sx-neutral-50)]'
      : variant === 'organizer'
        ? 'border-[var(--sx-neutral-200)] bg-white'
        : 'border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)]'

  const emailClass =
    variant === 'organizer'
      ? 'text-[var(--sx-primary-600)]'
      : variant === 'mandatory'
        ? 'text-[var(--sx-danger-500)]'
        : 'text-[var(--sx-neutral-900)]'

  return (
    <div className="min-w-0">
      <p className="mb-2 text-xs font-bold text-[var(--sx-neutral-900)]">{title}</p>
      <div className={cn('rounded-lg border px-3 py-2.5', cardClass)}>
        <p className="text-sm font-semibold text-[var(--sx-neutral-900)]">{person.name}</p>
        <p className={cn('truncate text-xs font-medium', emailClass)}>
          {person.email}
        </p>
        <p className="mt-1 text-[11px] leading-snug text-[var(--sx-neutral-500)]">
          {person.hoursNote}
        </p>
        {person.tags.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1">
            {person.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[var(--sx-neutral-900)] ring-1 ring-[var(--sx-neutral-200)]"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onAddTag}
        className="mt-2 inline-flex h-8 items-center gap-1 rounded-md border border-[var(--sx-neutral-200)] bg-white px-2.5 text-[11px] font-bold uppercase tracking-wide text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-neutral-50)]"
      >
        <Plus className="size-3" strokeWidth={2.5} aria-hidden="true" />
        Add Tag
      </button>
    </div>
  )
}

function StatusPill({ status }: { status: TeamPanelJobStatus }) {
  const configured = status === 'configured'
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide',
        configured
          ? 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]'
          : 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-600)]',
      )}
    >
      {configured ? 'Configured' : 'Pending'}
    </span>
  )
}
