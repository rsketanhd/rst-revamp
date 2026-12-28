import type { ReactNode } from 'react'
import { Pencil } from 'lucide-react'
import { ReviewField } from '../../jobs/create/StepChrome'
import { TELEPHONIC_KIND_META } from '../../../data/telephonicInterviews'
import type { CreateTelephonicSetForm } from './types'

type Props = {
  value: CreateTelephonicSetForm
  onEditDetails: () => void
  onEditQuestions: () => void
}

function ReviewSection({
  title,
  onEdit,
  children,
}: {
  title: string
  onEdit: () => void
  children: ReactNode
}) {
  return (
    <section className="rounded-lg border border-[var(--sx-neutral-100)] bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-[var(--sx-neutral-100)] pb-2">
        <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">{title}</h3>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--sx-neutral-900)] hover:underline"
        >
          <Pencil className="size-3.5" strokeWidth={2} aria-hidden="true" />
          Edit
        </button>
      </div>
      {children}
    </section>
  )
}

/**
 * Step 03 — Review the telephonic interview set before creating it.
 */
export function StepTelephonicReview({
  value,
  onEditDetails,
  onEditQuestions,
}: Props) {
  const kindLabel = TELEPHONIC_KIND_META[value.kind].label
  const isAssessment = value.kind === 'assessment'
  const totalPoints = value.questions.reduce((sum, q) => sum + q.points, 0)

  return (
    <div className="flex flex-col gap-5 pb-4">
      <div>
        <h2 className="text-lg font-bold text-[var(--sx-neutral-900)]">Review</h2>
        <p className="mt-0.5 text-sm text-[var(--sx-neutral-500)]">
          Check the set before you create it.
        </p>
      </div>

      <ReviewSection title="Details" onEdit={onEditDetails}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ReviewField label="Set Name" value={value.name.trim()} />
          <ReviewField
            label="Language"
            value={value.language || 'Company Language'}
          />
          <ReviewField label="Set Type" value={kindLabel} />
          <ReviewField
            label="Default set"
            value={value.isDefault ? 'Yes' : 'No'}
          />
        </div>
      </ReviewSection>

      <ReviewSection title="Questions" onEdit={onEditQuestions}>
        <div className="flex flex-col gap-4">
          <ReviewField
            label="Opening Message"
            value={value.openingMessage.trim() || "Agent's standard opening"}
          />

          <div>
            <p className="text-xs text-[var(--sx-neutral-500)]">
              {kindLabel} Questions ({value.questions.length})
              {isAssessment
                ? ` · Pass mark ${value.passMark} of ${totalPoints}`
                : ''}
            </p>
            <ol className="mt-1.5 flex flex-col gap-1.5">
              {value.questions.map((q, index) => (
                <li
                  key={q.id}
                  className="flex flex-wrap items-center gap-2 text-sm text-[var(--sx-neutral-900)]"
                >
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-[var(--sx-neutral-900)] px-1 text-[10px] font-semibold text-white">
                    Q{index + 1}
                  </span>
                  <span className="min-w-0 flex-1 font-semibold">{q.text}</span>
                  <span className="rounded bg-[var(--sx-neutral-100)] px-2 py-0.5 text-[11px] font-medium text-[var(--sx-neutral-600)]">
                    Expected: {q.expectedAnswer === 'yes' ? 'Yes' : 'No'}
                  </span>
                  {isAssessment ? (
                    <span className="rounded bg-[var(--sx-neutral-100)] px-2 py-0.5 text-[11px] font-medium text-[var(--sx-neutral-600)]">
                      {q.points} pt
                    </span>
                  ) : q.knockout ? (
                    <span className="rounded bg-[var(--sx-danger-50)] px-2 py-0.5 text-[11px] font-medium text-[var(--sx-danger-500)]">
                      Knockout
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>

          <ReviewField
            label="Closing Message"
            value={value.closingMessage.trim() || "Agent's standard closing"}
          />
        </div>
      </ReviewSection>
    </div>
  )
}
