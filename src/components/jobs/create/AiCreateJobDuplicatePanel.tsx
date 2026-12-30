import { useEffect, useState } from 'react'
import { Briefcase, Info } from 'lucide-react'
import { Button, SidePanel } from '../../ui'
import { cn } from '../../../lib/cn'
import {
  AI_SIMILAR_JOBS,
  type SimilarJobMatch,
} from './aiCreateJobData'

const outlineBtnClass =
  '!h-10 !rounded-md !border-[var(--sx-neutral-900)]/40 !px-4 !text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]'
const primaryBtnClass =
  '!h-10 !rounded-md !bg-[var(--sx-action)] !px-5 text-sm font-semibold text-white hover:!bg-[var(--sx-action-hover)]'

export type AiCreateJobDuplicatePanelProps = {
  open: boolean
  onClose: () => void
  /** Return to the AI prompt panel */
  onPrevious: () => void
  /**
   * Continue into the wizard. Passes the selected similar job when one
   * was chosen; otherwise continues without copying.
   */
  onSkipAndContinue: (selected: SimilarJobMatch | null) => void
  onSaveDraft: () => void
  similarJobs?: SimilarJobMatch[]
}

/**
 * Second AI Create Job panel — similar/duplicate job detection.
 */
export function AiCreateJobDuplicatePanel({
  open,
  onClose,
  onPrevious,
  onSkipAndContinue,
  onSaveDraft,
  similarJobs = AI_SIMILAR_JOBS,
}: AiCreateJobDuplicatePanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setSelectedId(null)
  }, [open])

  const selected =
    similarJobs.find((job) => job.id === selectedId) ?? null

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Create Job"
      widthClassName="w-full sm:w-[85%] lg:w-[60%]"
      footerClassName="flex-wrap justify-between gap-3 border-t border-[var(--sx-neutral-100)]"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onPrevious}
            className={outlineBtnClass}
          >
            Previous
          </Button>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onSaveDraft()}
              className={outlineBtnClass}
            >
              Save as Draft
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className={outlineBtnClass}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => onSkipAndContinue(selected)}
              className={primaryBtnClass}
            >
              Skip & Continue
            </Button>
          </div>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--sx-neutral-100)] px-3 py-1.5">
          <Info
            className="size-3.5 text-[var(--sx-primary-600)]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span className="text-xs font-semibold text-[var(--sx-primary-600)]">
            Similar Jobs Detected
          </span>
        </div>

        <div>
          <h2 className="text-lg font-bold text-[var(--sx-neutral-900)]">
            Avoid duplicate listings
          </h2>
          <p className="mt-1 text-sm text-[var(--sx-neutral-600)]">
            We found active roles that are highly similar to your description.
            Duplicate listings may confuse candidates.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {similarJobs.map((job) => {
            const active = selectedId === job.id
            return (
              <button
                key={job.id}
                type="button"
                onClick={() =>
                  setSelectedId((current) =>
                    current === job.id ? null : job.id,
                  )
                }
                className={cn(
                  'flex items-start gap-3 rounded-xl border p-4 text-left transition-colors',
                  active
                    ? 'border-[var(--sx-primary-400)] bg-[var(--sx-neutral-50)]'
                    : 'border-[var(--sx-neutral-200)] bg-white hover:border-[var(--sx-primary-400)]/50 hover:bg-[var(--sx-neutral-50)]',
                )}
              >
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-[var(--sx-neutral-300)] bg-white text-[var(--sx-primary-600)]">
                  <Briefcase
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[var(--sx-neutral-900)]">
                    {job.title}
                  </span>
                  <span className="mt-1 block text-xs text-[var(--sx-neutral-600)]">
                    {job.department}{' '}
                    <span className="font-semibold text-[var(--sx-success-500)]">
                      • {job.matchPercent}% match
                    </span>
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </SidePanel>
  )
}
