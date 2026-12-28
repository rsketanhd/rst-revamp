import { useState, type ReactNode } from 'react'
import { ChevronDown, ThumbsDown, ThumbsUp } from 'lucide-react'
import type { AssessmentRoundResult } from '../../../data/oneWayAssessment'
import { cn } from '../../../lib/cn'
import { StarRating, Tooltip, toast } from '../../ui'

type FeedbackVote = 'up' | 'down'

const SCORING_HELP =
  'The overall score is the AI’s evaluation of every answer in this round. ' +
  'Suitability compares the candidate’s answers with the role’s skills and responsibilities.'

export type AiRecommendationSectionProps = {
  result: AssessmentRoundResult
  /** Jump to the round's recorded answers. */
  onViewAllQuestions: () => void
}

/** Red below 50%, amber below 75%, green from 75%. */
function scoreTone(percent: number) {
  if (percent < 50)
    return { stroke: '#c9294b', text: 'text-[var(--sx-danger-500)]', tag: 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-500)]' }
  if (percent < 75)
    return { stroke: '#f2b544', text: 'text-[var(--sx-warning-600)]', tag: 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-600)]' }
  return { stroke: '#2e9e6b', text: 'text-[var(--sx-success-600)]', tag: 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]' }
}

/** Splits a paragraph into sentences so each can be shown as a bullet. */
/** Points shown before "Show More"; the rest are revealed on demand. */
const VISIBLE_POINTS = 2

function toSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
}

/**
 * Top-of-round summary: how suitable the candidate is against the pass
 * mark, the AI's written recommendation, and a shortcut to the answers.
 */
export function AiRecommendationSection({
  result,
  onViewAllQuestions,
}: AiRecommendationSectionProps) {
  const ai = result.aiAssessment
  const [vote, setVote] = useState<FeedbackVote | null>(ai.feedbackVote)
  const [showAllPoints, setShowAllPoints] = useState(false)

  const suitability = ai.summaryPercent
  const overallTone = scoreTone(result.aiScore)
  const suitabilityTone = scoreTone(suitability)
  const total = result.questions.length
  const answered = result.questions.filter((q) => q.answer.trim()).length

  const points: Array<{ key: string; label?: string; text: string }> =
    ai.recommendationPoints?.length
      ? ai.recommendationPoints.map((point) => ({
          key: point.label,
          label: point.label,
          text: point.text,
        }))
      : toSentences(ai.overallSummary).map((sentence) => ({
          key: sentence,
          text: sentence,
        }))
  const hiddenCount = Math.max(0, points.length - VISIBLE_POINTS)
  const shownPoints = showAllPoints ? points : points.slice(0, VISIBLE_POINTS)

  function handleVote(next: FeedbackVote) {
    setVote((current) => (current === next ? null : next))
    toast.success(
      next === 'up'
        ? 'Marked recommendation as helpful.'
        : 'Marked recommendation as unhelpful.',
      { title: 'AI Recommendation' },
    )
  }

  return (
    <section className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[var(--sx-neutral-900)]">
          AI Recommendation and Overall Assessment
        </h2>
        <div className="flex items-center gap-2">
          <StarRating value={ai.overallStars} size="sm" />
          <span className="text-[13px] font-semibold tabular-nums text-[var(--sx-neutral-900)]">
            {ai.overallStars}/5
          </span>
          <VoteButton
            label="Helpful recommendation"
            active={vote === 'up'}
            onClick={() => handleVote('up')}
          >
            <ThumbsUp className="size-4" strokeWidth={1.75} />
          </VoteButton>
          <VoteButton
            label="Unhelpful recommendation"
            active={vote === 'down'}
            onClick={() => handleVote('down')}
          >
            <ThumbsDown className="size-4" strokeWidth={1.75} />
          </VoteButton>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-5 rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:flex-row sm:items-center sm:p-5">
        {/* Overall AI score ring */}
        <div className="flex shrink-0 flex-col items-center gap-1.5 self-center">
          <ScoreRing
            percent={result.aiScore}
            stroke={overallTone.stroke}
            textClass={overallTone.text}
          />
        </div>

        {/* Verdict + recommendation */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] text-[var(--sx-neutral-600)]">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold',
                suitabilityTone.tag,
              )}
            >
              <span aria-hidden className="size-1.5 rounded-full bg-current" />
              Suitability Score {suitability}%
            </span>
            <span aria-hidden className="size-1 rounded-full bg-[var(--sx-neutral-300)]" />
            <span>
              {answered} of {total} questions answered
            </span>
          </div>
          <ul className="mt-2.5 max-w-3xl list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-[var(--sx-neutral-700)] marker:text-[var(--sx-neutral-500)]">
            {shownPoints.map((point) => (
              <li key={point.key}>
                {point.label ? (
                  <>
                    <span className="font-semibold text-[var(--sx-neutral-900)]">
                      {point.label}:
                    </span>{' '}
                  </>
                ) : null}
                {point.text}
              </li>
            ))}
          </ul>
          {hiddenCount > 0 ? (
            <button
              type="button"
              onClick={() => setShowAllPoints((open) => !open)}
              aria-expanded={showAllPoints}
              className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--sx-primary-600)] transition-colors hover:text-[var(--sx-neutral-900)]"
            >
              {showAllPoints ? 'Show Less' : `Show More (${hiddenCount})`}
              <ChevronDown
                className={cn(
                  'size-4 transition-transform duration-200',
                  showAllPoints && 'rotate-180',
                )}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>
          ) : null}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 flex-col items-center gap-2 sm:self-center">
          <button
            type="button"
            onClick={onViewAllQuestions}
            className="h-11 rounded-xl border border-[var(--sx-neutral-900)] bg-white px-5 text-sm font-semibold text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-neutral-50)]"
          >
            View answers ({total})
          </button>
          <Tooltip content={SCORING_HELP} side="bottom" align="end" maxWidth={280}>
            <button
              type="button"
              className="text-[12px] text-[var(--sx-neutral-700)] underline underline-offset-2 hover:text-[var(--sx-neutral-900)]"
            >
              How is this scored?
            </button>
          </Tooltip>
        </div>
      </div>
    </section>
  )
}

function ScoreRing({
  percent,
  stroke,
  textClass,
}: {
  percent: number
  stroke: string
  textClass: string
}) {
  const radius = 34
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, percent))
  return (
    <div
      className="relative grid size-[5.5rem] place-items-center"
      role="img"
      aria-label={`Overall AI score ${clamped}%`}
    >
      <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90">
        <circle cx="40" cy="40" r={radius} fill="none" stroke="#f6f1e7" strokeWidth="7" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
        />
      </svg>
      <div className="relative text-center leading-none">
        <p className="text-[11px] font-medium text-[var(--sx-neutral-600)]">Overall</p>
        <p className={cn('mt-1 text-[20px] font-bold tabular-nums', textClass)}>
          {clamped}%
        </p>
      </div>
    </div>
  )
}

function VoteButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'grid size-8 place-items-center rounded-full border transition-colors',
        active
          ? 'border-[var(--sx-neutral-900)] bg-[var(--sx-neutral-900)] text-white'
          : 'border-[var(--sx-neutral-200)] bg-white text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]',
      )}
    >
      {children}
    </button>
  )
}
