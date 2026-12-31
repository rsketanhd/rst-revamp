import { useEffect, useState } from 'react'
import { Briefcase, Info } from 'lucide-react'
import { Button, SidePanel } from '../../ui'
import { cn } from '../../../lib/cn'
import {
  AI_SIMILAR_JOBS,
  type SimilarJobMatch,
} from './aiCreateJobData'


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
      title="Create job"
      widthClassName="w-full sm:w-[80%] sm:max-w-[71.875rem]"
      footerClassName="flex-wrap justify-between gap-3"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onPrevious}
          >
            Previous
          </Button>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onSaveDraft()}
            >
              Save as draft
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => onSkipAndContinue(selected)}
            >
              Skip and continue
            </Button>
          </div>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-md bg-[var(--sx-info-50)] px-2 py-1">
          <Info
            className="size-4 text-[var(--sx-info-600)]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span className="text-xs font-medium text-[var(--sx-info-600)]">
            Similar jobs found
          </span>
        </div>

        <div>
          <h2 className="text-xl font-semibold leading-7 text-[var(--sx-neutral-900)]">
            Avoid duplicate listings
          </h2>
          <p className="mt-1 text-sm leading-5 text-[var(--sx-text-secondary)]">
            These active jobs are very similar to your description. Duplicate
            jobs can confuse candidates.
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
                  'flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]',
                  active
                    ? 'border-[var(--sx-primary-300)] bg-[var(--sx-bg-selected)]'
                    : 'border-[var(--sx-border)] bg-white hover:border-[var(--sx-border-control)] hover:bg-[var(--sx-bg-surface)]',
                )}
              >
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--sx-bg-surface)] text-[var(--sx-neutral-900)]">
                  <Briefcase
                    className="size-5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-5 text-[var(--sx-neutral-900)]">
                    {job.title}
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-[var(--sx-text-secondary)]">
                    {job.department}{' '}
                    <span className="font-semibold text-[var(--sx-text-brand)]">
                      · {job.matchPercent} match score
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
