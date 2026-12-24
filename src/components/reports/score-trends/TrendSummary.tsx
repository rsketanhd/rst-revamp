import { useNavigate } from 'react-router-dom'
import { Button } from '../../ui'
import {
  DECISIONS_NEEDED,
  PAIRS_FOR_PERCENT,
  joinWords,
  percent,
  plural,
} from '../../../data/scoreAccuracy'
import { oneDecimal } from '../../../data/aiVsRecruiter'
import {
  describeOrder,
  formatMonth,
  isEmptyMonth,
  type MonthTrend,
  type ScoreTrendsReport,
} from '../../../data/scoreTrends'
import {
  Figure,
  MiniBars,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  Pill,
  ProgressRing,
  Track,
} from '../score-accuracy/parts'
import { describeMonth } from './monthParts'

const monthsWithResult = (report: ScoreTrendsReport) =>
  report.months.filter((month) => month.pairs.total > 0)

/** The change between the last two months that have enough pairs to compare. */
function describeChange(results: MonthTrend[]): string | null {
  const solid = results.filter((month) => month.pairs.total >= PAIRS_FOR_PERCENT)
  if (solid.length < 2) return null
  const [before, now] = solid.slice(-2)
  const share = (month: MonthTrend) => month.pairs.right / month.pairs.total
  const points = Math.round((share(now) - share(before)) * 100)
  const since = `since ${formatMonth(before.key)}`
  if (Math.abs(points) < 5) return `The score is about the same ${since}`
  return `The score is ${plural(Math.abs(points), 'point')} ${points > 0 ? 'better' : 'worse'} ${since}`
}

export function TrendFinding({
  report,
  onOpenPeople,
}: {
  report: ScoreTrendsReport
  onOpenPeople: () => void
}) {
  const navigate = useNavigate()
  const results = monthsWithResult(report)
  const latest = results[results.length - 1]
  const count = report.decisions.length
  const change = report.enough ? describeChange(results) : null

  const title =
    change ??
    (results.length === 0
      ? 'No month has a result yet'
      : `${results.length === 1 ? 'Only 1 month has' : `${results.length} months have`} a result so far`)
  const result = latest
    ? `In ${formatMonth(latest.key)}, the successful person had the higher score in ${oneDecimal(latest.pairs.right)} of ${plural(latest.pairs.total, 'pair')}.`
    : 'A result needs a success and a rejection for fit on the same job.'

  return (
    <section
      aria-label="What the report found"
      className="flex shrink-0 flex-col gap-3 rounded-xl border border-[#E4E1EE] bg-white px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:gap-6"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h2 className="text-lg font-bold leading-snug text-[#2D2061]">{title}</h2>
          <Pill tone={change ? 'good' : 'warn'}>
            {change ? 'Enough to compare' : 'Too early to judge'}
          </Pill>
        </div>
        <p className="mt-1.5 text-sm leading-snug text-[#1A1A2E] sm:mt-0.5">
          {result}
          {report.enough
            ? null
            : ` The report needs ${DECISIONS_NEEDED} decided applications, so ${DECISIONS_NEEDED - count} more to go.`}
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-2">
          <Button type="button" onClick={onOpenPeople} className={PRIMARY_BUTTON_CLASS}>
            See {plural(count, 'decided person', 'decided people')}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/reports/score-accuracy')}
            className={OUTLINE_BUTTON_CLASS}
          >
            Open Score Accuracy
          </Button>
        </div>
      </div>
      {report.enough ? null : (
        <ProgressRing count={count} needed={DECISIONS_NEEDED} label="Decided applications" />
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ four figures */

const toBars = (
  months: MonthTrend[],
  share: (month: MonthTrend) => number,
  describe: (month: MonthTrend) => string,
) =>
  months.map((month) => ({
    key: month.key,
    share: share(month),
    label: `${describeMonth(month)}: ${describe(month)}`,
  }))

const shortMonth = (month: MonthTrend) => formatMonth(month.key, { short: true, year: false })

/** "71% in Dec so far, up from 56% in Nov" */
function describeCoverage(months: MonthTrend[]): string {
  const now = months[months.length - 1]
  const before = months[months.length - 2]
  if (!now) return 'No applications arrived in this period.'
  const share = (month: MonthTrend) => Math.round((month.withScore / month.applications) * 100)
  const current = `${share(now)}% in ${shortMonth(now)}${now.partNote === 'so far' ? ' so far' : ''}`
  if (!before) return current
  if (share(now) === share(before)) return `${current}, the same as ${shortMonth(before)}`
  const direction = share(now) > share(before) ? 'up' : 'down'
  return `${current}, ${direction} from ${share(before)}% in ${shortMonth(before)}`
}

export function TrendFigures({ report }: { report: ScoreTrendsReport }) {
  const { decisions, topScorers, applications, withScore } = report
  const active = report.months.filter((month) => !isEmptyMonth(month))
  const results = monthsWithResult(report)
  const latest = results[results.length - 1]
  const busiest = Math.max(1, ...active.map((month) => month.decisions.length))

  return (
    <div className="grid shrink-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Figure
        label="Right order"
        value={latest ? describeOrder(latest.pairs) : 'No result yet'}
        note={
          latest
            ? `In ${formatMonth(latest.key)}, the ${results.length === 1 ? 'only' : 'latest'} month with a result.${latest.pairs.total < PAIRS_FOR_PERCENT ? ' Too few to judge.' : ''}`
            : 'Needs a success and a rejection on the same job.'
        }
        help="We compare two people on the same job: one who succeeded and one rejected for fit. The better one should have the higher score. The line is 50%, a coin toss. Also called ranking accuracy."
      >
        <div className="flex h-7 items-center">
          <Track
            part={latest?.pairs.right ?? 0}
            whole={latest?.pairs.total ?? 0}
            marker={50}
            className="w-full"
          />
        </div>
      </Figure>
      <Figure
        label="Top scorers who succeeded"
        value={topScorers.total ? percent(topScorers.succeeded, topScorers.total) : 'No result yet'}
        note={
          topScorers.total
            ? `${topScorers.succeeded} of ${topScorers.total} top scorers succeeded`
            : 'No job has 10 decided applications yet.'
        }
        help="We take the 10 highest scores on each job, or the top half on small jobs, and count how many succeeded. Also called top picks hit rate."
      >
        <div className="flex h-7 items-center">
          <Track part={topScorers.succeeded} whole={topScorers.total} className="w-full" />
        </div>
      </Figure>
      <Figure
        label="Decided applications"
        value={String(decisions.length)}
        note={joinWords(
          active
            .slice(-3)
            .map(
              (month) =>
                `${month.decisions.length}${month.partNote === 'so far' ? ' so far' : ''} in ${shortMonth(month)}`,
            ),
        )}
        help="Only decisions about fit count. Open applications, and rejections for salary, notice period and similar, are left out."
      >
        <MiniBars
          bars={toBars(
            active,
            (month) => month.decisions.length / busiest,
            (month) => `${month.decisions.length} decided`,
          )}
        />
      </Figure>
      <Figure
        label="Applications with a score"
        value={`${withScore} of ${applications}`}
        note={describeCoverage(active)}
        help="Applications that arrived in this period and have a score. A sudden drop means scores aren’t coming back from the AI."
      >
        <MiniBars
          bars={toBars(
            active,
            (month) => month.withScore / month.applications,
            (month) => `${month.withScore} of ${month.applications} have a score`,
          )}
        />
      </Figure>
    </div>
  )
}
