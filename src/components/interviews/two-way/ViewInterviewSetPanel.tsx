import { Button, SidePanel } from '../../ui'
import { cn } from '../../../lib/cn'
import {
  SETUP_STATUS_META,
  aiRoundsBadgeLabel,
  getTwoWayInterviewSetRounds,
  type TwoWayInterviewSet,
} from '../../../data/twoWayInterviewSets'

export type ViewInterviewSetPanelProps = {
  open: boolean
  set: TwoWayInterviewSet | null
  onClose: () => void
  onEdit: () => void
  onSchedule: () => void
  onViewScheduled: () => void
}

/**
 * Interview Sets → Open interview set side panel.
 */
export function ViewInterviewSetPanel({
  open,
  set,
  onClose,
  onEdit,
  onSchedule,
  onViewScheduled,
}: ViewInterviewSetPanelProps) {
  const rounds = set ? getTwoWayInterviewSetRounds(set.id) : []
  const statusMeta = set ? SETUP_STATUS_META[set.setupStatus] : undefined
  const aiBadge = set ? aiRoundsBadgeLabel(set.aiRounds) : null

  return (
    <SidePanel
      open={open && Boolean(set)}
      onClose={onClose}
      title={set ? set.jobTitle : 'Interview set'}
      widthClassName="w-full max-w-[32rem]"
      footerClassName="justify-end gap-3 border-t border-[var(--sx-neutral-100)]"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="!h-10 !rounded-md !border-[var(--sx-neutral-900)] !px-5 !text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]"
          >
            Close
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onEdit}
            className="!h-10 !rounded-md !border-[var(--sx-neutral-900)] !px-5 !text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]"
          >
            Edit
          </Button>
          <Button
            type="button"
            onClick={onSchedule}
            className="!h-10 !rounded-md !bg-[var(--sx-action)] !px-5 text-sm font-semibold text-white hover:!bg-[var(--sx-action-hover)]"
          >
            Schedule
          </Button>
        </>
      }
    >
      {set && statusMeta ? (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-semibold uppercase',
                statusMeta.className,
              )}
            >
              {statusMeta.label}
            </span>
            {aiBadge ? (
              <span className="inline-flex h-6 items-center rounded-full bg-[var(--sx-danger-50)] px-2.5 text-[11px] font-semibold text-[var(--sx-danger-500)]">
                {aiBadge}
              </span>
            ) : null}
            <span className="text-xs text-[var(--sx-neutral-500)]">
              {set.jobReqId} · {set.location}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <MetaField label="Rounds" value={String(set.rounds)} />
            <MetaField label="Ready" value={`${set.readyRounds} of ${set.rounds}`} />
            <MetaField label="Scheduled" value={String(set.scheduled)} />
            <MetaField label="Organiser" value={set.organiser} />
          </dl>

          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">Rounds</h3>
              {set.scheduled > 0 ? (
                <button
                  type="button"
                  onClick={onViewScheduled}
                  className="text-[13px] font-medium text-[var(--sx-neutral-900)] underline-offset-2 hover:underline"
                >
                  View scheduled ({set.scheduled})
                </button>
              ) : null}
            </div>

            {rounds.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--sx-neutral-200)] bg-white px-4 py-6 text-center text-sm text-[var(--sx-neutral-500)]">
                No rounds configured yet. Edit this set to add rounds.
              </p>
            ) : (
              <ol className="flex flex-col gap-2">
                {rounds.map((round, index) => (
                  <li
                    key={round.id}
                    className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-[var(--sx-neutral-200)] bg-white px-3 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-[var(--sx-neutral-900)]">
                      {String(index + 1).padStart(2, '0')}. {round.name}
                    </span>
                    <span className="text-[var(--sx-neutral-600)]">
                      {round.meetingPlatform} · {round.durationMins} min
                    </span>
                    {round.aiJoins ? (
                      <span className="inline-flex rounded-full bg-[var(--sx-danger-50)] px-2 py-0.5 text-[11px] font-semibold text-[var(--sx-danger-500)]">
                        Two-Way AI
                      </span>
                    ) : null}
                    <span
                      className={cn(
                        'ml-auto inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold',
                        round.ready
                          ? 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]'
                          : 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-600)]',
                      )}
                    >
                      {round.ready ? 'Ready' : 'Pending'}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <p className="text-xs text-[var(--sx-neutral-500)]">Updated {set.updatedOn}</p>
        </div>
      ) : null}
    </SidePanel>
  )
}

function MetaField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium text-[var(--sx-neutral-500)]">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-[var(--sx-neutral-900)]">{value}</dd>
    </div>
  )
}
