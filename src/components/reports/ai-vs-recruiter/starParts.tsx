import { Tooltip } from '../../ui'
import { cn } from '../../../lib/cn'
import { STARS, oneDecimal, type Side } from '../../../data/aiVsRecruiter'
import type { PillTone } from '../score-accuracy/parts'

/** One colour per answer, everywhere in this report. */
export const AI_COLOR = '#5B46B0'
export const TEAM_COLOR = '#C9801E'
export const AGREE_COLOR = '#8F8BA6'

export const SIDE_META: Record<Side, { label: string; color: string; tone: PillTone }> = {
  ai: { label: 'The AI was higher', color: AI_COLOR, tone: 'violet' },
  agree: { label: 'They agree', color: AGREE_COLOR, tone: 'neutral' },
  team: { label: 'Your team was higher', color: TEAM_COLOR, tone: 'warn' },
}

const toPlace = (stars: number) => ((stars - 1) / 4) * 100

export function StarLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-[#1A1A2E]">
      <span className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-4 rounded-full border-4 bg-white"
          style={{ borderColor: AI_COLOR }}
        />
        AI’s score, as stars
      </span>
      <span className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-2.5 rounded-full"
          style={{ backgroundColor: TEAM_COLOR }}
        />
        Your team’s stars
      </span>
    </div>
  )
}

/** Two marks on a 1 to 5 star line: the AI's ring and the team's dot. */
export function StarLane({
  aiStars,
  teamStars,
  label,
  className,
}: {
  aiStars: number
  teamStars: number
  label?: string
  className?: string
}) {
  const ai = toPlace(aiStars)
  const team = toPlace(teamStars)
  const text = label ?? `AI: ${oneDecimal(aiStars)} stars. Your team: ${oneDecimal(teamStars)} stars.`
  const apart = Math.abs(teamStars - aiStars) > 1.001
  const bar = apart ? (teamStars > aiStars ? '#F0CF9F' : '#CDC3EA') : '#DDDAE6'
  return (
    <Tooltip content={text} className={cn('w-full min-w-0', className)}>
      <span role="img" aria-label={text} className="block w-full rounded-md bg-[#F7F6FA] px-3.5">
        <span className="relative block h-9">
          {STARS.map((star) => (
            <span
              key={star}
              className="absolute inset-y-0 border-l border-[#DCD8E8]"
              style={{ left: `${toPlace(star)}%` }}
            />
          ))}
          <span
            className="absolute top-[15px] h-1.5 rounded-sm"
            style={{
              left: `${Math.min(ai, team)}%`,
              width: `${Math.abs(ai - team)}%`,
              backgroundColor: bar,
            }}
          />
          <span
            className="absolute top-[9px] -ml-[9px] size-[18px] rounded-full border-4 bg-white"
            style={{ left: `${ai}%`, borderColor: AI_COLOR }}
          />
          <span
            className="absolute top-[13px] -ml-[5px] size-2.5 rounded-full"
            style={{ left: `${team}%`, backgroundColor: TEAM_COLOR }}
          />
        </span>
      </span>
    </Tooltip>
  )
}

export function StarAxis({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('relative mx-3.5 h-[18px] text-xs leading-[18px] text-[#5C5878]', className)}
    >
      {STARS.map((star) => (
        <span
          key={star}
          className="absolute -translate-x-1/2 whitespace-nowrap"
          style={{ left: `${toPlace(star)}%` }}
        >
          {star} ★
        </span>
      ))}
    </div>
  )
}
