import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, SidePanel } from '../../ui'
import {
  SCORE_BANDS,
  describeOutcome,
  sortByGap,
  starCount,
  type AiVsRecruiterReport,
  type StarRating,
} from '../../../data/aiVsRecruiter'
import { formatReportDate, plural, type SuccessLevel } from '../../../data/scoreAccuracy'
import {
  LINK_CLASS,
  NOTE_CLASS,
  PRIMARY_BUTTON_CLASS,
  Pill,
  usePanelFocus,
} from '../score-accuracy/parts'
import { SIDE_META, StarAxis, StarLane, StarLegend } from './starParts'

/** What was chosen on the page. */
export type RatingPanelView =
  | { kind: 'disagreements' }
  | { kind: 'recruiter'; name: string }
  | { kind: 'category'; name: string }
  | { kind: 'cell'; aiStars: number; stars: number }
  | { kind: 'unrated' }

const APART = 'The AI and your team were 2 stars or more apart.'

function readView(view: RatingPanelView, report: AiVsRecruiterReport) {
  switch (view.kind) {
    case 'disagreements':
      return { people: report.disagreements, noun: 'disagreement', detail: APART }
    case 'recruiter':
      return {
        people: report.disagreements.filter((item) => item.ratedBy === view.name),
        noun: 'disagreement',
        detail: `Rated by ${view.name}. ${APART}`,
      }
    case 'category':
      return {
        people: report.disagreements.filter((item) => item.job.category === view.name),
        noun: 'disagreement',
        detail: `${view.name}. ${APART}`,
      }
    case 'cell':
      return {
        people: sortByGap(
          report.ratings.filter(
            (item) => item.aiStars === view.aiStars && item.stars === view.stars,
          ),
        ),
        noun: 'person',
        detail: `AI’s score ${SCORE_BANDS[view.aiStars - 1].toLowerCase()}, ${starCount(view.stars)} from your team.`,
      }
    case 'unrated':
      return { people: [], noun: '', detail: '' }
    default: {
      const _exhaustive: never = view
      return _exhaustive
    }
  }
}

export function RatingPanel({
  view,
  report,
  success,
  onClose,
}: {
  view: RatingPanelView | null
  report: AiVsRecruiterReport
  success: SuccessLevel
  onClose: () => void
}) {
  const contentRef = usePanelFocus(view !== null)
  // Keeps the content in place while the panel slides out
  const [shown, setShown] = useState<RatingPanelView>({ kind: 'disagreements' })
  useEffect(() => {
    if (view) setShown(view)
  }, [view])

  const current = view ?? shown
  const isUnrated = current.kind === 'unrated'
  const { people, noun, detail } = readView(current, report)
  const waiting = report.total - report.ratings.length

  return (
    <SidePanel
      open={view !== null}
      onClose={onClose}
      title={
        isUnrated
          ? `${waiting} without a rating`
          : plural(people.length, noun, noun === 'person' ? 'people' : undefined)
      }
      footer={
        <>
          <p className={`mr-auto ${NOTE_CLASS}`}>
            {isUnrated ? 'Open a CV to give it stars.' : 'Open the CV and decide together.'}
          </p>
          <Button type="button" onClick={onClose} className={PRIMARY_BUTTON_CLASS}>
            Done
          </Button>
        </>
      }
    >
      <div ref={contentRef} className="flex flex-col gap-4">
        {isUnrated ? (
          <>
            <p className="text-sm text-[#1A1A2E]">
              Choose a job to see its applications. Jobs with the most to rate come first.
            </p>
            <ul className="divide-y divide-[#ECEAF3] rounded-xl border border-[#E4E1EE]">
              {report.unratedByJob.map(({ job, count }) => (
                <li key={job.code} className="flex items-center justify-between gap-4 px-4 py-3">
                  <span className="min-w-0">
                    <Link
                      to={`/jobs/${job.code}/applications`}
                      className={`text-sm ${LINK_CLASS}`}
                    >
                      {job.title}
                    </Link>
                    <span className={`block ${NOTE_CLASS}`}>{job.code}</span>
                  </span>
                  <span className="shrink-0 text-sm tabular-nums text-[#1A1A2E]">
                    {count} to rate
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p className="text-sm text-[#1A1A2E]">{detail}</p>
            <StarLegend />
            <ul className="flex flex-col gap-3">
              {people.map((item) => (
                <PersonCard key={item.candidateId} item={item} success={success} />
              ))}
            </ul>
          </>
        )}
      </div>
    </SidePanel>
  )
}

function PersonCard({ item, success }: { item: StarRating; success: SuccessLevel }) {
  const facts = [
    ['AI’s score', `${item.score}%`],
    ['Your team’s rating', starCount(item.stars)],
    ['Rated by', item.ratedBy],
    ['Rated', formatReportDate(item.date)],
    ['What happened', describeOutcome(item, success)],
  ]
  return (
    <li className="rounded-xl border border-[#E4E1EE] p-4">
      <div className="mb-2.5 flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
        <div className="min-w-0">
          <Link to={`/candidates/${item.candidateId}`} className={`text-sm ${LINK_CLASS}`}>
            {item.candidateName}
          </Link>
          <p className={NOTE_CLASS}>
            {item.job.code} · {item.job.title}
          </p>
        </div>
        <Pill tone={SIDE_META[item.side].tone}>{SIDE_META[item.side].label}</Pill>
      </div>
      <StarLane
        aiStars={item.aiStars}
        teamStars={item.stars}
        label={`AI: ${item.score}%, the same as ${starCount(item.aiStars)}. ${item.ratedBy}: ${starCount(item.stars)}.`}
      />
      <StarAxis className="mt-1" />
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-[#5C5878]">{label}</dt>
            <dd className="text-sm text-[#1A1A2E]">{value}</dd>
          </div>
        ))}
      </dl>
    </li>
  )
}
