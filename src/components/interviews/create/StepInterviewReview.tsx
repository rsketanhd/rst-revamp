import { Info, Pencil } from 'lucide-react'
import {
  isTelephonicInterview,
  type CreateOneWayInterviewForm,
  type InterviewRound,
} from './types'
import type { InterviewTemplateOption } from './templates'
import type { TemplateQuestion } from './CreateTemplatePanel'
import { cn } from '../../../lib/cn'

type Props = {
  value: CreateOneWayInterviewForm
  jobLabel: string
  templates: InterviewTemplateOption[]
  onEditDetails?: () => void
  onEditRounds?: () => void
}

/**
 * Step 03 — Review interview details + each round's template before create.
 */
export function StepInterviewReview({
  value,
  jobLabel,
  templates,
  onEditDetails,
  onEditRounds,
}: Props) {
  const jobTitle = jobLabel || '—'
  const description = value.description.trim() || '—'
  const byId = (id: string) => templates.find((t) => t.id === id)
  const templateFor = (round: InterviewRound) => byId(round.defaultTemplateId)
  const languages = [
    ...new Set(
      value.rounds.flatMap((round) => templateFor(round)?.language ?? []),
    ),
  ]
  const language = languages.length > 0 ? languages.join(', ') : 'English'

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-bold text-[var(--sx-neutral-900)]">Review</h2>
        <p className="mt-0.5 text-sm text-[var(--sx-neutral-500)]">
          Set up the questions for the interview template
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-[var(--sx-neutral-300)] bg-white px-3.5 py-3">
        <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--sx-neutral-900)] text-white">
          <Info className="size-3" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <p className="text-sm leading-snug text-[var(--sx-neutral-900)]">
          Interview will be in{' '}
          <span className="font-semibold">{language}</span> as you have selected{' '}
          <span className="font-semibold">{language}</span>{' '}
          {languages.length > 1 ? 'templates' : 'template'}.
        </p>
      </div>

      {/* Interview Details */}
      <section className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
        <header className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">Interview Details</h3>
          {onEditDetails ? (
            <button
              type="button"
              onClick={onEditDetails}
              aria-label="Edit interview details"
              className="inline-flex size-8 items-center justify-center rounded-md text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-neutral-50)]"
            >
              <Pencil className="size-4" strokeWidth={1.75} />
            </button>
          ) : null}
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <DetailField label="Job Title" value={jobTitle} />
          <DetailField label="Link Valid For (Days)" value={value.linkExpiration || '—'} />
        </div>

        <div className="mt-4 border-t border-[var(--sx-neutral-100)] pt-4">
          <p className="text-xs font-medium text-[var(--sx-neutral-500)]">
            Job Descriptions
          </p>
          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-[var(--sx-neutral-900)]">
            {description}
          </p>
        </div>
      </section>

      {/* Interview Rounds */}
      <section className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
        <header className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">
            Interview Rounds ({String(value.rounds.length).padStart(2, '0')})
          </h3>
          {onEditRounds ? (
            <button
              type="button"
              onClick={onEditRounds}
              aria-label="Edit interview rounds"
              className="inline-flex size-8 items-center justify-center rounded-md text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-neutral-50)]"
            >
              <Pencil className="size-4" strokeWidth={1.75} />
            </button>
          ) : null}
        </header>

        {value.rounds.length === 0 ? (
          <p className="rounded-lg bg-white px-3.5 py-4 text-sm text-[var(--sx-neutral-500)] border border-line">
            No rounds added yet.
          </p>
        ) : (
          <ol className="flex flex-col divide-y divide-[var(--sx-neutral-100)]">
            {value.rounds.map((round, index) => (
              <li key={round.id} className="py-4 first:pt-0 last:pb-0">
                <RoundReview
                  round={round}
                  number={index + 1}
                  template={templateFor(round)}
                  resendTemplates={round.resendTemplateIds.flatMap(
                    (id) => byId(id) ?? [],
                  )}
                />
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}

function RoundReview({
  round,
  number,
  template,
  resendTemplates,
}: {
  round: InterviewRound
  number: number
  /** Default template (sent with the first invite) */
  template: InterviewTemplateOption | undefined
  resendTemplates: InterviewTemplateOption[]
}) {
  const questions = template?.questions ?? []
  const questionCount = String(questions.length).padStart(2, '0')
  const telephonic = isTelephonicInterview(round.interviewType)

  return (
    <>
      <div className="mb-4 flex items-start gap-3">
        <span className="inline-flex h-7 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--sx-neutral-900)] text-[11px] font-bold tabular-nums text-white">
          {String(number).padStart(2, '0')}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-[var(--sx-neutral-900)]">{round.name}</p>
          <p className="mt-0.5 text-xs text-[var(--sx-neutral-500)]">
            {round.interviewType || 'Interview type not set'}
            <span className="mx-1.5 text-[var(--sx-neutral-300)]">•</span>
            {round.difficulty ? `${round.difficulty} difficulty` : 'Difficulty not set'}
            <span className="mx-1.5 text-[var(--sx-neutral-300)]">•</span>
            Avatar {round.avatarEnabled ? 'enabled' : 'disabled'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <DetailField label="Default Template" value={template?.name || '—'} />
        <DetailField
          label="Template Language"
          value={template?.language || '—'}
        />
        <div className="min-w-0 sm:col-span-2">
          <p className="text-xs font-medium text-[var(--sx-neutral-500)]">Resend Order</p>
          {resendTemplates.length === 0 ? (
            <p className="mt-1 text-sm font-semibold text-[var(--sx-neutral-900)]">—</p>
          ) : (
            <ol className="mt-1 flex flex-col gap-0.5 text-sm font-semibold text-[var(--sx-neutral-900)]">
              {resendTemplates.map((t, i) => (
                <li key={t.id} dir="auto">
                  {i + 1}. {t.name}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div className="mt-4 border-t border-[var(--sx-neutral-100)] pt-4">
        {telephonic ? (
          <>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold text-[var(--sx-neutral-900)]">
                Screening &amp; Logistics ({questionCount})
              </p>
              <span className="inline-flex rounded-full bg-[var(--sx-warning-500)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.04em] text-[var(--sx-warning-700)]">
                Fit Score
              </span>
              {template?.screeningEnabled === false ? (
                <span className="text-xs font-medium text-[var(--sx-neutral-500)]">
                  Disabled
                </span>
              ) : null}
            </div>
            <p className="mb-3 text-xs text-[var(--sx-neutral-500)]">
              Drawn from the shared screening library. Answers write back to the
              candidate record.
            </p>
          </>
        ) : (
          <p className="mb-3 text-sm font-bold text-[var(--sx-neutral-900)]">
            Default Template Questions ({questionCount})
          </p>
        )}

        {questions.length === 0 ? (
          <p className="rounded-lg bg-white px-3.5 py-4 text-sm text-[var(--sx-neutral-500)] border border-line">
            No questions added to this template yet.
          </p>
        ) : telephonic ? (
          <ul className="flex flex-col gap-2">
            {questions.map((question, index) => (
              <li
                key={question.id}
                className="rounded-lg bg-white px-3 py-2.5 border border-line"
              >
                <div className="flex items-start gap-2.5">
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--sx-neutral-900)] text-[10px] font-bold text-white">
                    Q{index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug text-[var(--sx-neutral-900)]">
                      {question.text.trim() || 'Untitled question'}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--sx-neutral-600)]">
                      <span>
                        Type:{' '}
                        <span className="font-semibold text-[var(--sx-neutral-900)]">
                          {question.questionType ?? 'Yes/No'}
                        </span>
                      </span>
                      <span>
                        Accepts when:{' '}
                        <span className="font-semibold text-[var(--sx-neutral-900)]">
                          {formatAcceptsWhen(question)}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="flex flex-col gap-2">
            {questions.map((question, index) => (
              <li
                key={question.id}
                className="flex flex-col gap-2 rounded-lg bg-white px-3 py-2.5 sm:flex-row sm:items-center sm:gap-3 border border-line"
              >
                <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center">
                  <span className="inline-flex h-7 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--sx-neutral-900)] text-[11px] font-bold text-white">
                    Q{index + 1}
                  </span>
                  <p className="min-w-0 text-sm leading-snug text-[var(--sx-neutral-900)]">
                    {question.text.trim() || 'Untitled question'}
                  </p>
                </div>
                <div className="flex shrink-0 gap-4 pl-10 text-[11px] leading-tight text-[var(--sx-neutral-500)] sm:flex-col sm:items-end sm:gap-0.5 sm:pl-0 sm:text-right">
                  <p>
                    <span className="font-medium text-[var(--sx-neutral-600)]">Prep Time</span>{' '}
                    <span className="tabular-nums text-[var(--sx-neutral-900)]">
                      {formatTimeDisplay(question.prep)} mins
                    </span>
                  </p>
                  <p>
                    <span className="font-medium text-[var(--sx-neutral-600)]">Ans Time</span>{' '}
                    <span className="tabular-nums text-[var(--sx-neutral-900)]">
                      {formatTimeDisplay(question.answer)} mins
                    </span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

function formatAcceptsWhen(question: TemplateQuestion): string {
  const type = question.questionType ?? 'Yes/No'
  switch (type) {
    case 'Range': {
      const from = question.acceptRangeFrom?.trim() || '—'
      const to = question.acceptRangeTo?.trim() || '—'
      return `${from} to ${to}`
    }
    case 'Yes/No':
    case 'Single Choice':
    case 'Multi-Select':
      return question.acceptValue?.trim() || '—'
    default: {
      const _exhaustive: never = type
      return _exhaustive
    }
  }
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-[var(--sx-neutral-500)]">{label}</p>
      <p className={cn('mt-1 text-sm font-semibold text-[var(--sx-neutral-900)]')}>{value}</p>
    </div>
  )
}

function formatTimeDisplay(raw: string): string {
  const value = raw.trim()
  if (!value) return '00:00'
  if (/^\d{1,2}:\d{2}$/.test(value)) {
    const [m, s] = value.split(':')
    return `${m.padStart(2, '0')}:${s}`
  }
  if (/^\d+$/.test(value)) {
    return `${value.padStart(2, '0')}:00`
  }
  return value
}
