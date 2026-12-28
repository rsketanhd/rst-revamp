import { useEffect, useState } from 'react'
import { AlertTriangle, CalendarDays, Check } from 'lucide-react'
import {
  Button,
  Select,
  SidePanel,
  toast,
} from '../ui'
import { cn } from '../../lib/cn'

export type UpdateInterviewTeamContext = {
  candidateName: string
  jobReference: string
  /** Display label, e.g. "HR SCREENING" */
  roundCategory: string
  /** Optional pre-filled datetime-local value */
  initialSlot?: string
}

export type UpdateInterviewTeamPanelProps = {
  open: boolean
  onClose: () => void
  context: UpdateInterviewTeamContext | null
  onConfirm?: (payload: {
    slot: string
    timezone: string
  }) => void
  onPostpone?: () => void
}

const TIMEZONE_OPTIONS = [
  'Asia/Calcutta (UTC+05:30)',
  'Asia/Dubai (UTC+04:00)',
  'Europe/London (UTC+00:00)',
  'America/New_York (UTC-05:00)',
  'UTC (UTC+00:00)',
]

const CHECKLIST_ITEMS = [
  {
    id: 'organizer',
    getText: (name: string) =>
      `Technical Organizer (${name}) is AVAILABLE at chosen Slot time.`,
    organizerName: 'Heli Shah',
  },
  {
    id: 'mandatory',
    getText: (name: string) =>
      `Mandatory Participants (${name}) calendar overlaps successfully.`,
    organizerName: 'Sarah Miller',
  },
  {
    id: 'duration',
    getText: () =>
      'Chosen duration fits well within recruiter working hours limit.',
    organizerName: '',
  },
] as const

/**
 * Book Candidates → + Assign — setup interviewee slot & team validation.
 */
export function UpdateInterviewTeamPanel({
  open,
  onClose,
  context,
  onConfirm,
  onPostpone,
}: UpdateInterviewTeamPanelProps) {
  const [slot, setSlot] = useState('2026-06-15T14:00')
  const [timezone, setTimezone] = useState(TIMEZONE_OPTIONS[0] ?? '')

  useEffect(() => {
    if (!open) return
    setSlot(context?.initialSlot || '2026-06-15T14:00')
    setTimezone(TIMEZONE_OPTIONS[0] ?? '')
  }, [open, context])

  const name = context?.candidateName ?? '—'
  const jobRef = context?.jobReference ?? '—'
  const round = context?.roundCategory ?? '—'

  function handleConfirm() {
    onConfirm?.({ slot, timezone })
    toast.success(`Interview team updated for ${name}.`, {
      title: 'Confirm & Update',
    })
    onClose()
  }

  function handlePostpone() {
    onPostpone?.()
    toast.success(`Interview postponed for ${name}.`, {
      title: 'Postpone',
    })
    onClose()
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Update Interview Team"
      widthClassName="w-full max-w-[32rem]"
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            onClick={handlePostpone}
            className="!h-10 !rounded-md !bg-[var(--sx-neutral-100)] px-4 text-sm font-semibold text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-info-50)]"
          >
            Postpone
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            className="!h-10 !rounded-md !bg-[var(--sx-action)] px-4 text-xs font-semibold uppercase tracking-wide text-white hover:!bg-[var(--sx-action-hover)] sm:px-5"
          >
            Confirm &amp; Update
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <p className="-mt-1 text-sm text-[var(--sx-neutral-500)]">
          Setup candidate slot availability and overlap rosters
        </p>

        {/* Interviewee summary */}
        <div className="rounded-lg border border-[var(--sx-neutral-200)] bg-white px-3.5 py-3.5 sm:px-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--sx-neutral-500)]">
                Target Interviewee:
              </p>
              <p className="mt-0.5 text-sm font-bold text-[var(--sx-neutral-900)]">{name}</p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--sx-neutral-500)]">
                Round Category:{' '}
                <span className="text-[var(--sx-neutral-600)]">{round}</span>
              </p>
            </div>
            <div className="shrink-0 sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--sx-neutral-500)]">
                Job Reference:
              </p>
              <span className="mt-1 inline-flex rounded-md border border-[var(--sx-neutral-200)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--sx-neutral-600)]">
                {jobRef}
              </span>
            </div>
          </div>
        </div>

        {/* Slot + timezone */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1.5">
            <label
              htmlFor="interview-slot"
              className="text-xs font-medium text-[var(--sx-neutral-900)]"
            >
              Interview Date &amp; Time Slot:
            </label>
            <div className="relative">
              <input
                id="interview-slot"
                type="datetime-local"
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className={cn(
                  'h-11 w-full rounded-md border border-[var(--sx-neutral-300)] bg-white py-2 pl-3 pr-10 text-sm text-[var(--sx-neutral-900)]',
                  'outline-none transition-colors focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10',
                )}
              />
              <CalendarDays
                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--sx-neutral-500)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
          </div>
          <Select
            label="Target Workspace Timezone:"
            options={TIMEZONE_OPTIONS}
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="bg-white"
          />
        </div>

        {/* Overlap validation */}
        <div className="rounded-lg border border-[var(--sx-neutral-200)] bg-white px-3.5 py-3.5 sm:px-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-[var(--sx-neutral-600)]">
            Automatic Overlap Validation Checklists:
          </p>
          <ul className="mt-3 flex flex-col gap-2.5">
            {CHECKLIST_ITEMS.map((item) => (
              <li key={item.id} className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-[var(--sx-success-500)] text-white">
                  <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                </span>
                <p className="text-xs leading-relaxed text-[var(--sx-neutral-700)]">
                  {item.getText(item.organizerName)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Notice */}
        <div className="flex items-start gap-2.5 rounded-lg bg-white px-3.5 py-3 border border-line">
          <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded text-[var(--sx-warning-500)]">
            <AlertTriangle className="size-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <p className="text-xs leading-relaxed text-[var(--sx-neutral-600)]">
            Updating this team configuration will notify both the candidate and
            selected interview organizers. A secure calendar invitation with the
            meeting coordinates will be dispatched.
          </p>
        </div>
      </div>
    </SidePanel>
  )
}
