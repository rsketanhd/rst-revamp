import { AlertTriangle } from 'lucide-react'
import { Button } from '../../ui'
import {
  RATINGS_NEEDED,
  describeLink,
  hasFewPairs,
  type AiVsRecruiterReport,
} from '../../../data/aiVsRecruiter'
import { percent, plural } from '../../../data/scoreAccuracy'
import {
  Figure,
  NAVY,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  Pill,
  ProgressRing,
  Track,
  type PillTone,
} from '../score-accuracy/parts'
import { AGREE_COLOR } from './starParts'

function describeFinding(report: AiVsRecruiterReport): {
  tone: PillTone
  chip: string
  title: string
  detail: string
} {
  const { ratings, total, agree } = report
  const count = ratings.length
  if (!report.enough) {
    const result =
      count === 1
        ? `The AI and your team ${agree ? 'agreed' : 'disagreed'} on that person.`
        : agree === count
          ? `The AI and your team agreed on all ${count}.`
          : `The AI and your team agreed on ${agree} of those ${count}.`
    return {
      tone: 'warn',
      chip: 'Too early to judge',
      title: `Only ${count} of ${total} applications ${count === 1 ? 'has' : 'have'} a star rating`,
      detail: `${result} The report needs ${RATINGS_NEEDED} ratings, so ${RATINGS_NEEDED - count} more to go.`,
    }
  }
  const share = Math.round((agree / count) * 100)
  return {
    tone: share >= 70 ? 'good' : 'warn',
    chip: share >= 70 ? 'Mostly agree' : share >= 55 ? 'Partly agree' : 'Often disagree',
    title: `The AI and your team agree on ${share}% of people`,
    detail: `${agree} of ${count} ratings were within one star of the AI’s score. Random ratings would agree about half the time.`,
  }
}

export function RatingFinding({
  report,
  onOpenDisagreements,
  onOpenUnrated,
}: {
  report: AiVsRecruiterReport
  onOpenDisagreements: () => void
  onOpenUnrated: () => void
}) {
  const finding = describeFinding(report)
  const waiting = report.total - report.ratings.length
  const onlyRecruiter =
    report.ratings.length > 1 && report.recruiters.length === 1 ? report.recruiters[0].name : null

  return (
    <section
      aria-label="What the report found"
      className="flex shrink-0 flex-col gap-3 rounded-xl border border-[#E4E1EE] bg-white px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:gap-6"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h2 className="text-lg font-bold leading-snug text-[#2D2061]">{finding.title}</h2>
          <Pill tone={finding.tone}>{finding.chip}</Pill>
        </div>
        <p className="mt-1.5 text-sm leading-snug text-[#1A1A2E] sm:mt-0.5">{finding.detail}</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-2">
          {report.disagreements.length > 0 ? (
            <Button type="button" onClick={onOpenDisagreements} className={PRIMARY_BUTTON_CLASS}>
              See {plural(report.disagreements.length, 'disagreement')}
            </Button>
          ) : null}
          {waiting > 0 ? (
            <Button
              type="button"
              variant="outline"
              onClick={onOpenUnrated}
              className={OUTLINE_BUTTON_CLASS}
            >
              See {waiting} without a rating
            </Button>
          ) : null}
          {onlyRecruiter ? (
            <p className="flex items-start gap-2 text-sm font-semibold leading-snug text-[#7A4B00] sm:ml-1.5">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {onlyRecruiter} gave all {report.ratings.length} ratings, so this is one person’s view.
            </p>
          ) : null}
        </div>
      </div>
      {report.enough ? null : (
        <ProgressRing count={report.ratings.length} needed={RATINGS_NEEDED} label="Star ratings" />
      )}
    </section>
  )
}

function describeLinkStrength(report: AiVsRecruiterReport): string {
  if (report.link === null) return 'It needs at least 3 different ratings.'
  if (!report.enough) return 'Too few ratings to judge'
  if (report.link >= 0.6) return 'Strong. High stars go with high scores.'
  if (report.link >= 0.3) return 'Some link between stars and scores'
  return 'Little link between stars and scores'
}

function describePredictor({ enough, aiPairs, teamPairs }: AiVsRecruiterReport): string {
  if (!aiPairs.total) return 'No result yet'
  if (!enough || hasFewPairs(aiPairs)) return 'Too few to judge'
  const lead = Math.round(((aiPairs.right - teamPairs.right) / aiPairs.total) * 100)
  if (Math.abs(lead) < 5) return 'About the same'
  return lead > 0 ? 'AI’s score' : 'Your ratings'
}

export function RatingFigures({ report }: { report: AiVsRecruiterReport }) {
  const { ratings, total, agree, exact, link, aiPairs, teamPairs, decided } = report
  const count = ratings.length
  const share = Math.round((count / total) * 1000) / 10

  return (
    <div className="grid shrink-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Figure
        label="Applications rated"
        value={`${count} of ${total}`}
        note={`${share}% of applications have stars`}
        help="How many applications in these filters have a 1 to 5 star rating from your team. Also called CV Relevancy."
      >
        <Track part={count} whole={total} />
      </Figure>
      <Figure
        label="How often you agree"
        value={report.enough ? percent(agree, count) : `${agree} of ${count}`}
        note={`${exact} matched exactly, ${agree - exact} within one star`}
        help="We turn the AI’s score into stars: below 40 is 1 star, 40 to 59 is 2, 60 to 74 is 3, 75 to 89 is 4, and 90 or more is 5. You agree when your stars are the same or one star away."
      >
        <div className="flex h-2 gap-0.5 rounded-full bg-[#E7E4F0]" aria-hidden="true">
          {[
            { part: exact, color: NAVY },
            { part: agree - exact, color: AGREE_COLOR },
          ].map(({ part, color }) =>
            part > 0 ? (
              <div
                key={color}
                className="h-full rounded-full"
                style={{ width: `${(part / count) * 100}%`, backgroundColor: color }}
              />
            ) : null,
          )}
        </div>
      </Figure>
      <Figure
        label="Do stars rise with the score?"
        value={describeLink(link)}
        note={describeLinkStrength(report)}
        help="1 means they always rise together. 0 means there is no link. Below 0 means they go opposite ways. Also called correlation."
      >
        <div className="relative h-2 rounded-full bg-[#E7E4F0]" aria-hidden="true">
          {link === null ? null : (
            <div
              className="absolute inset-y-0 rounded-full bg-[#2D2061]"
              style={{ left: `${Math.min(50, 50 + link * 50)}%`, width: `${Math.abs(link) * 50}%` }}
            />
          )}
          <span className="absolute -bottom-1 -top-1 left-1/2 w-0.5 bg-[#1A1A2E]" />
        </div>
      </Figure>
      <Figure
        label="Who predicts success better?"
        value={describePredictor(report)}
        note={
          aiPairs.total
            ? `AI ${percent(aiPairs.right, aiPairs.total)}, ratings ${percent(teamPairs.right, teamPairs.total)} in the right order`
            : `It needs a success and a rejection for fit on the same job. ${plural(decided, 'rated person has', 'rated people have')} a decision so far.`
        }
        help="We compare two people on the same job: one who succeeded and one rejected for fit. The better predictor puts the successful person higher more often. Also called ranking accuracy."
      />
    </div>
  )
}
