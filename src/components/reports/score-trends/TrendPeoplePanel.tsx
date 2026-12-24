import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, SidePanel } from '../../ui'
import {
  describeResult,
  formatReportDate,
  plural,
  type Decision,
  type SuccessLevel,
} from '../../../data/scoreAccuracy'
import type { ScoreTrendsReport } from '../../../data/scoreTrends'
import {
  LINK_CLASS,
  Legend,
  NOTE_CLASS,
  PRIMARY_BUTTON_CLASS,
  Pill,
  REJECTED_COLOR,
  RESULT_LEGEND,
  SUCCEEDED_COLOR,
  ScoreAxis,
  ScoreLane,
  usePanelFocus,
} from '../score-accuracy/parts'
import { describeMonth } from './monthParts'

/** Whose decisions to list. */
export type TrendPanelView =
  | { kind: 'all' }
  | { kind: 'month'; key: string }
  | { kind: 'model'; name: string }

function readView(view: TrendPanelView, report: ScoreTrendsReport) {
  const period = `${formatReportDate(report.from)} to ${formatReportDate(report.to)}`
  switch (view.kind) {
    case 'all':
      return { people: report.decisions, detail: period }
    case 'month': {
      const month = report.months.find((item) => item.key === view.key)
      return { people: month?.decisions ?? [], detail: month ? describeMonth(month) : period }
    }
    case 'model': {
      const model = report.models.find((item) => item.name === view.name)
      return { people: model?.decisions ?? [], detail: `Scored by ${view.name}, ${period}` }
    }
    default: {
      const _exhaustive: never = view
      return _exhaustive
    }
  }
}

export function TrendPeoplePanel({
  view,
  report,
  success,
  onClose,
}: {
  view: TrendPanelView | null
  report: ScoreTrendsReport
  success: SuccessLevel
  onClose: () => void
}) {
  const contentRef = usePanelFocus(view !== null)
  // Keeps the content in place while the panel slides out
  const [shown, setShown] = useState<TrendPanelView>({ kind: 'all' })
  useEffect(() => {
    if (view) setShown(view)
  }, [view])

  const { people, detail } = readView(view ?? shown, report)
  const latestFirst = [...people].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <SidePanel
      open={view !== null}
      onClose={onClose}
      title={plural(people.length, 'decided person', 'decided people')}
      footer={
        <>
          <p className={`mr-auto ${NOTE_CLASS}`}>Open the CV to check the score.</p>
          <Button type="button" onClick={onClose} className={PRIMARY_BUTTON_CLASS}>
            Done
          </Button>
        </>
      }
    >
      <div ref={contentRef} className="flex flex-col gap-4">
        <p className="text-sm text-[#1A1A2E]">{detail}. Latest decisions first.</p>
        <Legend items={RESULT_LEGEND} />
        <ul className="flex flex-col gap-3">
          {latestFirst.map((item) => (
            <PersonCard key={item.candidateId} item={item} success={success} />
          ))}
        </ul>
      </div>
    </SidePanel>
  )
}

function PersonCard({ item, success }: { item: Decision; success: SuccessLevel }) {
  const facts = [
    ['AI’s score', `${item.score}%`],
    ['Decided', formatReportDate(item.date)],
    ['What happened', describeResult(item, success)],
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
        <Pill tone={item.succeeded ? 'violet' : 'warn'}>
          {item.succeeded ? 'Succeeded' : 'Rejected for fit'}
        </Pill>
      </div>
      <ScoreLane>
        <span
          aria-hidden="true"
          className="absolute top-[9px] -ml-[7px] size-3.5 rounded-full ring-2 ring-white"
          style={{
            left: `${item.score}%`,
            backgroundColor: item.succeeded ? SUCCEEDED_COLOR : REJECTED_COLOR,
          }}
        />
      </ScoreLane>
      <ScoreAxis className="mt-1" />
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
