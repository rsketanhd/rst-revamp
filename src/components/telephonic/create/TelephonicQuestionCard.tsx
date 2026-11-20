import { useRef } from 'react'
import { ChevronDown, ChevronUp, Pencil, Trash2 } from 'lucide-react'
import { SegmentedToggle } from '../../ui'
import { cn } from '../../../lib/cn'
import type { TelephonicSetKind } from '../../../data/telephonicInterviews'
import type { TelephonicAnswer, TelephonicQuestion } from './types'

type Props = {
  index: number
  total: number
  kind: TelephonicSetKind
  question: TelephonicQuestion
  showError: boolean
  onChange: (patch: Partial<TelephonicQuestion>) => void
  onMove: (direction: -1 | 1) => void
  onDelete: () => void
}

const ANSWER_OPTIONS: Array<{ value: TelephonicAnswer; label: string }> = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
]

const ICON_BUTTON =
  'inline-flex size-6 items-center justify-center rounded text-[#6B6B80] transition-colors hover:bg-[#F1F0F7] hover:text-[#2D2061] disabled:pointer-events-none disabled:opacity-35'

/**
 * One yes / no question card, always expanded: wording, expected answer and
 * knockout (pre-screening) or points (assessment).
 */
export function TelephonicQuestionCard({
  index,
  total,
  kind,
  question,
  showError,
  onChange,
  onMove,
  onDelete,
}: Props) {
  const number = index + 1
  const empty = !question.text.trim()
  const invalid = showError && empty
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div
      className={cn(
        'rounded-lg border bg-white',
        invalid ? 'border-[#E53935]' : 'border-[#E4E3EC]',
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5 px-3 py-2">
        <span className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded bg-[#2D2061] px-1 text-[11px] font-semibold text-white">
          Q{number}
        </span>

        <input
          ref={inputRef}
          autoFocus={empty}
          aria-label={`Question ${number}`}
          value={question.text}
          onChange={(e) => onChange({ text: e.target.value })}
          placeholder="Type a yes / no question"
          className="h-8 min-w-0 flex-1 rounded-md border border-[#ddd9e8] bg-white px-2.5 text-sm text-[#2D2061] outline-none placeholder:text-[#A0A0B2] focus:border-[#2D2061] focus:ring-2 focus:ring-[#2D2061]/10"
        />

        <span className="hidden shrink-0 rounded bg-[#F1F0F7] px-2 py-0.5 text-[11px] font-medium text-[#6B6B80] sm:inline-flex">
          Expected: {question.expectedAnswer === 'yes' ? 'Yes' : 'No'}
          {kind === 'assessment' ? ` · ${question.points} pt` : ''}
        </span>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            aria-label="Move question up"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            className={ICON_BUTTON}
          >
            <ChevronUp className="size-4" strokeWidth={2} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Move question down"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            className={ICON_BUTTON}
          >
            <ChevronDown
              className="size-4"
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            aria-label="Delete question"
            onClick={onDelete}
            className={ICON_BUTTON}
          >
            <Trash2 className="size-3.5" strokeWidth={2} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Edit question"
            onClick={() => inputRef.current?.focus()}
            className={ICON_BUTTON}
          >
            <Pencil className="size-3.5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#EEEDF4] bg-[#FAFAFC] px-4 py-3 sm:pl-12">
        <div className="flex items-center gap-2.5">
          <span className="text-xs text-[#2D2061]">Expected Answer</span>
          <SegmentedToggle
            aria-label="Expected answer"
            value={question.expectedAnswer}
            options={ANSWER_OPTIONS}
            onChange={(expectedAnswer) => onChange({ expectedAnswer })}
          />
        </div>

        {kind === 'pre-screening' ? (
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={question.knockout}
              onChange={(e) => onChange({ knockout: e.target.checked })}
              className="size-4 shrink-0 cursor-pointer rounded border-[#C9C5DA] accent-[#2D2061]"
            />
            <span className="text-xs text-[#6B6B80]">
              <span className="font-semibold text-[#2D2061]">Knockout</span>
              {' — a clear different answer ends the call'}
            </span>
          </label>
        ) : (
          <label className="inline-flex items-center gap-2">
            <span className="text-xs text-[#2D2061]">Points</span>
            <input
              type="number"
              min={1}
              max={100}
              value={question.points}
              onChange={(e) =>
                onChange({ points: Math.max(1, Number(e.target.value) || 1) })
              }
              className="h-8 w-20 rounded-md border border-[#ddd9e8] bg-white px-2.5 text-sm text-[#2D2061] outline-none focus:border-[#2D2061] focus:ring-2 focus:ring-[#2D2061]/10"
            />
          </label>
        )}

        {invalid ? (
          <p className="w-full text-xs text-[#E53935]">
            Enter the question wording.
          </p>
        ) : null}
      </div>
    </div>
  )
}
