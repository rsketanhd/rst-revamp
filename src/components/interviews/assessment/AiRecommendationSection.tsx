import { useState, type ReactNode } from 'react'
import { ThumbsDown, ThumbsUp } from 'lucide-react'
import type { AssessmentRoundResult } from '../../../data/oneWayAssessment'
import { cn } from '../../../lib/cn'
import { StarRating, toast } from '../../ui'

type FeedbackVote = 'up' | 'down'

export type AiRecommendationSectionProps = {
  result: AssessmentRoundResult
  /** Jump to the round's recorded answers. */
  onViewAllQuestions: () => void
}

/** Red below 50, amber below 75, green from 75. */
function scoreTone(percent: number) {
  if (percent < 50) return { stroke: '#EF4444', text: 'text-[#DC2626]' }
  if (percent < 75) return { stroke: '#F59E0B', text: 'text-[#B45309]' }
  return { stroke: '#22C55E', text: 'text-[#16A34A]' }
}

const pad2 = (n: number) => String(n).padStart(2, '0')

/**
 * Top-of-round summary: the AI's overall score and recommendation, how
 * suitable the candidate looks, and how many questions were answered.
 */
export function AiRecommendationSection({
  result,
  onViewAllQuestions,
}: AiRecommendationSectionProps) {
  const ai = result.aiAssessment
  const [vote, setVote] = useState<FeedbackVote | null>(ai.feedbackVote)

  const total = result.questions.length
  const answered = result.questions.filter((q) => q.answer.trim()).length
  const overallTone = scoreTone(result.aiScore)
  const suitabilityTone = scoreTone(ai.summaryPercent)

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
    <section className="rounded-xl border border-[#E8E6F0] bg-[#F8FAFC] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[#2D2061]">
          AI Recommendation and Overall Assessment
        </h2>
        <div className="flex items-center gap-2">
          <StarRating value={ai.overallStars} size="sm" />
          <span className="text-[13px] font-semibold tabular-nums text-[#2D2061]">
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

      <div className="mt-4 flex flex-col gap-4 rounded-xl border border-[#E8E6F0] bg-white p-4">
        {/* Key numbers first, in one row */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-lg bg-[#F4F5F9] px-4 py-3">
            <p className="text-[13px] text-[#6B6B80]">Suitability Score</p>
            <p
              className={cn(
                'text-xl font-bold leading-none tabular-nums',
                suitabilityTone.text,
              )}
            >
              {ai.summaryPercent}%
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-[#F4F5F9] px-4 py-3">
            <p className="text-[13px] text-[#6B6B80]">Interview Questions</p>
            <p className="ml-auto flex items-baseline gap-1.5 tabular-nums text-[#2D2061]">
              <span className="text-xl font-bold leading-none">{total}</span>
              <span className="text-[11px] text-[#6B6B80]">Total</span>
              <span className="ml-2 text-xl font-bold leading-none">
                {pad2(answered)}/{pad2(total)}
              </span>
              <span className="text-[11px] text-[#6B6B80]">Answered</span>
            </p>
            <button
              type="button"
              onClick={onViewAllQuestions}
              className="h-8 shrink-0 rounded-full border border-[#2D2061] bg-white px-3.5 text-[12px] font-semibold text-[#2D2061] transition-colors hover:bg-[#F4F3F8]"
            >
              View All
            </button>
          </div>
        </div>

        {/* Overall score + the AI's recommendation */}
        <div className="flex min-w-0 items-center gap-4">
          <ScoreRing
            percent={result.aiScore}
            stroke={overallTone.stroke}
            textClass={overallTone.text}
          />
          <p className="min-w-0 text-[13px] leading-relaxed text-[#4B4A66]">
            {ai.overallSummary}
          </p>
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
  const radius = 24
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, percent))
  return (
    <div
      className="relative grid size-14 shrink-0 place-items-center"
      role="img"
      aria-label={`Overall AI score ${clamped}%`}
    >
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90">
        <circle cx="28" cy="28" r={radius} fill="none" stroke="#EDEAF6" strokeWidth="4" />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
        />
      </svg>
      <div className="relative text-center leading-none">
        <p className="text-[9px] text-[#6B6B80]">Overall</p>
        <p className={cn('mt-0.5 text-[13px] font-bold tabular-nums', textClass)}>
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
          ? 'border-[#2D2061] bg-[#2D2061] text-white'
          : 'border-[#E0DDEA] bg-white text-[#2D2061] hover:bg-[#F4F3F8]',
      )}
    >
      {children}
    </button>
  )
}
