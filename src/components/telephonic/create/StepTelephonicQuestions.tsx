import { useMemo, useState } from 'react'
import { Plus, Sparkles } from 'lucide-react'
import { Button, ConfirmDeleteModal, Modal, Select } from '../../ui'
import { JOBS } from '../../../data/jobs'
import { TELEPHONIC_KIND_META } from '../../../data/telephonicInterviews'
import { PersonalizationTextarea } from './PersonalizationTextarea'
import { TelephonicQuestionCard } from './TelephonicQuestionCard'
import {
  DEFAULT_CLOSING_PLACEHOLDER,
  DEFAULT_OPENING_PLACEHOLDER,
  MAX_TELEPHONIC_QUESTIONS,
  TELEPHONIC_KIND_BANNER,
  createTelephonicQuestion,
  type CreateTelephonicSetForm,
  type TelephonicQuestion,
} from './types'

type Props = {
  value: CreateTelephonicSetForm
  onChange: (patch: Partial<CreateTelephonicSetForm>) => void
  /** Highlights empty questions / missing questions after a failed Continue */
  showErrors: boolean
}

/** Mock "AI" suggestions built from the selected job. */
function suggestQuestionsForJob(jobCode: string): string[] {
  const job = JOBS.find((j) => j.code === jobCode)
  if (!job) return []
  return [
    `Willing to relocate to ${job.location}?`,
    `Do you have at least 3 years of experience as a ${job.title}?`,
    'Is your notice period 60 days or less?',
    `Are you legally authorised to work in ${job.location}?`,
  ]
}

/**
 * Step 02 — Questions: opening message, ordered yes / no questions, closing
 * message.
 */
export function StepTelephonicQuestions({ value, onChange, showErrors }: Props) {
  const isAssessment = value.kind === 'assessment'
  const kindLabel = TELEPHONIC_KIND_META[value.kind].label
  const count = value.questions.length
  const atLimit = count >= MAX_TELEPHONIC_QUESTIONS

  const [pendingDelete, setPendingDelete] = useState<TelephonicQuestion | null>(
    null,
  )
  const [suggestOpen, setSuggestOpen] = useState(false)
  const [suggestJob, setSuggestJob] = useState('')

  const jobOptions = useMemo(
    () =>
      JOBS.filter((job) => job.status === 'active').map((job) => ({
        value: job.code,
        label: `${job.code} — ${job.title}`,
      })),
    [],
  )

  const totalPoints = value.questions.reduce((sum, q) => sum + q.points, 0)

  function setQuestions(questions: TelephonicQuestion[]) {
    onChange({ questions })
  }

  function addQuestion() {
    if (atLimit) return
    const question = createTelephonicQuestion()
    setQuestions([...value.questions, question])
  }

  function patchQuestion(id: string, patch: Partial<TelephonicQuestion>) {
    setQuestions(
      value.questions.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    )
  }

  function moveQuestion(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= count) return
    const next = [...value.questions]
    ;[next[index], next[target]] = [next[target], next[index]]
    setQuestions(next)
  }

  function addSuggestions() {
    const existing = new Set(
      value.questions.map((q) => q.text.trim().toLowerCase()),
    )
    const room = MAX_TELEPHONIC_QUESTIONS - count
    const fresh = suggestQuestionsForJob(suggestJob)
      .filter((text) => !existing.has(text.toLowerCase()))
      .slice(0, room)
      .map((text) => createTelephonicQuestion(text))
    setQuestions([...value.questions, ...fresh])
    setSuggestOpen(false)
    setSuggestJob('')
  }

  return (
    <div className="flex flex-col gap-5 pb-4">
      <div className="border-b border-[var(--sx-neutral-100)] pb-3">
        <h2 className="text-lg font-bold text-[var(--sx-neutral-900)]">Questions</h2>
        <p className="mt-0.5 text-sm text-[var(--sx-neutral-500)]">
          What the agent says first, the questions it asks in order, and what it
          says last.
        </p>
      </div>

      <div className="flex flex-col gap-2 rounded-lg border border-[var(--sx-neutral-300)] bg-white px-3.5 py-2.5 sm:flex-row sm:items-center sm:gap-3">
        <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-[var(--sx-neutral-900)]/30 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[var(--sx-neutral-900)]">
          {kindLabel}
        </span>
        <p className="text-xs leading-snug text-[var(--sx-primary-600)]">
          {TELEPHONIC_KIND_BANNER[value.kind]}
        </p>
      </div>

      <PersonalizationTextarea
        id="telephonic-opening-message"
        label="Opening Message"
        value={value.openingMessage}
        onChange={(openingMessage) => onChange({ openingMessage })}
        placeholder={DEFAULT_OPENING_PLACEHOLDER}
        helperText="Spoken first, as written. Leave empty for the agent's standard opening."
      />

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">
              {kindLabel} Questions ({count}/{MAX_TELEPHONIC_QUESTIONS})
            </h3>
            <p className="mt-0.5 text-xs text-[var(--sx-neutral-600)]">
              Each question must be answerable with yes or no. Put any threshold
              or location into the wording, e.g. “Is your notice period 60 days
              or less?”.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              disabled={atLimit}
              onClick={() => setSuggestOpen(true)}
              className="!h-8 gap-1.5 !rounded-md !bg-[var(--sx-primary-600)] px-3 text-xs font-semibold text-white hover:!bg-[var(--sx-primary-700)]"
            >
              <Sparkles className="size-3.5" strokeWidth={2} aria-hidden="true" />
              Suggest from a Job
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={atLimit}
              onClick={addQuestion}
              className="!h-8 gap-1 !rounded-md border-[var(--sx-neutral-900)]/40 px-3 text-xs font-semibold text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]"
            >
              <Plus className="size-3.5" strokeWidth={2} aria-hidden="true" />
              Add Questions
            </Button>
          </div>
        </div>

        {isAssessment ? (
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--sx-neutral-900)]">
            <label htmlFor="telephonic-pass-mark" className="font-medium">
              Pass Mark
            </label>
            <input
              id="telephonic-pass-mark"
              type="number"
              min={1}
              max={Math.max(1, totalPoints)}
              value={value.passMark}
              onChange={(e) =>
                onChange({ passMark: Math.max(1, Number(e.target.value) || 1) })
              }
              className="h-8 w-20 rounded-md border border-[var(--sx-neutral-300)] bg-white px-2.5 text-sm text-[var(--sx-neutral-900)] outline-none focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
            />
            <span className="text-[var(--sx-neutral-500)]">
              out of {totalPoints} {totalPoints === 1 ? 'point' : 'points'}
            </span>
          </div>
        ) : null}

        {count === 0 ? (
          <div
            className={
              showErrors
                ? 'rounded-lg border border-dashed border-[var(--sx-danger-500)] px-6 py-8 text-center'
                : 'rounded-lg border border-dashed border-[var(--sx-neutral-300)] px-6 py-8 text-center'
            }
          >
            <p className="text-sm font-semibold text-[var(--sx-neutral-900)]">No questions yet</p>
            <p className="mt-1 text-xs text-[var(--sx-neutral-500)]">
              Add a question or let us suggest some from a job.
            </p>
            {showErrors ? (
              <p className="mt-2 text-xs text-[var(--sx-danger-500)]">
                Add at least one question to continue.
              </p>
            ) : null}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {value.questions.map((question, index) => (
              <TelephonicQuestionCard
                key={question.id}
                index={index}
                total={count}
                kind={value.kind}
                question={question}
                showError={showErrors}
                onChange={(patch) => patchQuestion(question.id, patch)}
                onMove={(direction) => moveQuestion(index, direction)}
                onDelete={() =>
                  question.text.trim()
                    ? setPendingDelete(question)
                    : setQuestions(
                        value.questions.filter((q) => q.id !== question.id),
                      )
                }
              />
            ))}
          </div>
        )}
      </section>

      <PersonalizationTextarea
        id="telephonic-closing-message"
        label="Closing Message"
        value={value.closingMessage}
        onChange={(closingMessage) => onChange({ closingMessage })}
        placeholder={DEFAULT_CLOSING_PLACEHOLDER}
        helperText="Spoken at the end of the call."
      />

      <Modal
        open={suggestOpen}
        onClose={() => setSuggestOpen(false)}
        title="Suggest from a Job"
        className="max-w-md"
      >
        <p className="mb-4 text-sm text-[var(--sx-neutral-600)]">
          Pick a job and we'll add yes / no questions based on its location and
          requirements. You can edit them afterwards.
        </p>
        <Select
          id="telephonic-suggest-job"
          label="Job"
          options={jobOptions}
          placeholder="Select job"
          value={suggestJob}
          onChange={(e) => setSuggestJob(e.target.value)}
        />
        <div className="mt-6 flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setSuggestOpen(false)}
          >
            Cancel
          </Button>
          <Button type="button" disabled={!suggestJob} onClick={addSuggestions}>
            Add Suggestions
          </Button>
        </div>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(pendingDelete)}
        title="Delete Question"
        itemName={pendingDelete?.text}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return
          setQuestions(value.questions.filter((q) => q.id !== pendingDelete.id))
          setPendingDelete(null)
        }}
      />
    </div>
  )
}
