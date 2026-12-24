import { useState } from 'react'
import { AlertTriangle, ChevronRight } from 'lucide-react'
import {
  Button,
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  SegmentedControl,
  Tooltip,
} from '../../ui'
import { ReportChartPanel } from '../ReportChartPanel'
import {
  DECISIONS_NEEDED,
  formatReportDate,
  middleScore,
  percent,
  plural,
  type Decision,
  type DisagreementKind,
  type ScoreAccuracyReport,
  type SuccessLevel,
} from '../../../data/scoreAccuracy'
import { DISAGREEMENT_META, DISAGREEMENT_KINDS } from './disagreementMeta'
import {
  DotPlot,
  Figure,
  Legend,
  NOTE_CLASS,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  Pill,
  ProgressRing,
  REJECTED_COLOR,
  RESULT_LEGEND,
  SUCCEEDED_COLOR,
  ScoreAxis,
  SplitBar,
  Track,
  ViewToggle,
  useCardView,
  type PillTone,
} from './parts'

export type OverviewTabProps = {
  report: ScoreAccuracyReport
  success: SuccessLevel
  onOpenDisagreements: (kind: DisagreementKind | 'all') => void
  onOpenDataQuality: () => void
}

export function OverviewTab({
  report,
  success,
  onOpenDisagreements,
  onOpenDataQuality,
}: OverviewTabProps) {
  return (
    <>
      <Verdict
        report={report}
        onOpenDisagreements={() => onOpenDisagreements('all')}
        onOpenDataQuality={onOpenDataQuality}
      />
      <Figures report={report} />
      <BandsCard report={report} />
      <div className="grid shrink-0 items-start gap-5 xl:grid-cols-2">
        <SpreadCard report={report} success={success} />
        <WeeksCard report={report} />
      </div>
      <ReportChartPanel
        title="Where the AI and your team disagree"
        description="Choose one to see the people behind the number."
      >
        <div className="grid gap-3 lg:grid-cols-3">
          {DISAGREEMENT_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => onOpenDisagreements(kind)}
              className="flex min-h-[4.5rem] items-center gap-3.5 rounded-xl border border-[#E4E1EE] bg-white px-4 py-3 text-left transition-colors hover:border-[#D0CCE0] hover:bg-[#FAFAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D2061]/30"
            >
              <span className="min-w-8 text-2xl font-bold tabular-nums text-[#2D2061]">
                {report.disagreements.filter((item) => item.disagreement === kind).length}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[#1A1A2E]">
                  {DISAGREEMENT_META[kind].label}
                </span>
                <span className="mt-0.5 block text-[13px] leading-snug text-[#5C5878]">
                  {DISAGREEMENT_META[kind].description}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-[#5C5878]" aria-hidden="true" />
            </button>
          ))}
        </div>
      </ReportChartPanel>
    </>
  )
}

/* ------------------------------------------------------------------ the finding */

function describeVerdict(report: ScoreAccuracyReport): {
  tone: PillTone
  chip: string
  title: string
  detail: string
} {
  const { decisions, succeeded, pairs } = report
  if (!report.enough) {
    const low = report.disagreements.filter((item) => item.disagreement === 'low').length
    const who =
      succeeded.length === 1
        ? 'The 1 person who succeeded'
        : low === succeeded.length
          ? `${low === 2 ? 'Both' : `All ${low}`} people who succeeded`
          : `${low} of the ${succeeded.length} people who succeeded`
    return {
      tone: 'warn',
      chip: 'Too early to judge',
      title: low
        ? `${who} scored under 50`
        : `${decisions.length} decided so far, and no clear pattern yet`,
      detail: `${low ? 'That’s worth checking, but it’s' : 'It’s'} too soon to judge the score. The report needs ${DECISIONS_NEEDED} decided applications, so ${DECISIONS_NEEDED - decisions.length} more to go.`,
    }
  }
  if (pairs.total === 0) {
    return {
      tone: 'neutral',
      chip: 'Can’t compare yet',
      title: 'No job has both a success and a rejection',
      detail: 'The score can only be tested when people on the same job had different results.',
    }
  }
  const share = Math.round((pairs.right / pairs.total) * 100)
  const works = share >= 70
  return {
    tone: works ? 'good' : 'warn',
    chip: works ? 'Works well' : share >= 55 ? 'Partly works' : 'Needs attention',
    title: works
      ? 'Higher scores usually mean success'
      : 'The score only partly matches your decisions',
    detail: `When two people applied for the same job, the one who succeeded had the higher score ${share}% of the time. A coin toss would be 50%.`,
  }
}

function Verdict({
  report,
  onOpenDisagreements,
  onOpenDataQuality,
}: {
  report: ScoreAccuracyReport
  onOpenDisagreements: () => void
  onOpenDataQuality: () => void
}) {
  const verdict = describeVerdict(report)
  const zeroScores = report.disagreements.filter((item) => item.score === 0).length

  return (
    <section
      aria-label="What the report found"
      className="flex shrink-0 flex-col gap-3 rounded-xl border border-[#E4E1EE] bg-white px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:gap-6"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h2 className="text-lg font-bold leading-snug text-[#2D2061]">{verdict.title}</h2>
          <Pill tone={verdict.tone}>{verdict.chip}</Pill>
        </div>
        <p className="mt-1.5 text-sm leading-snug text-[#1A1A2E] sm:mt-0.5">{verdict.detail}</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-2">
          {report.disagreements.length > 0 ? (
            <Button
              type="button"
              onClick={onOpenDisagreements}
              className={PRIMARY_BUTTON_CLASS}
            >
              See {plural(report.disagreements.length, 'disagreement')}
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={onOpenDataQuality}
            className={OUTLINE_BUTTON_CLASS}
          >
            Check data quality
          </Button>
          {zeroScores > 0 && !report.enough ? (
            <p className="flex items-start gap-2 text-sm font-semibold leading-snug text-[#7A4B00] sm:ml-1.5">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {plural(zeroScores, 'person', 'people')} scored 0%. Check that their CVs were read.
            </p>
          ) : null}
        </div>
      </div>
      {report.enough ? null : (
        <ProgressRing
          count={report.decisions.length}
          needed={DECISIONS_NEEDED}
          label="Decided applications"
        />
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ four figures */

function Figures({ report }: { report: ScoreAccuracyReport }) {
  const { pairs, topScorers, decisions, succeeded, rejected, withScore, total } = report
  const waiting = total - withScore

  return (
    <div className="grid shrink-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Figure
        label="Right order"
        value={
          pairs.total === 0
            ? 'No result yet'
            : report.enough
              ? percent(pairs.right, pairs.total)
              : `${pairs.right} of ${plural(pairs.total, 'pair')}`
        }
        note={
          pairs.total === 0
            ? 'Needs a success and a rejection on the same job.'
            : report.enough
              ? `of ${pairs.total} pairs had the successful person higher. The line is a coin toss.`
              : 'had the successful person higher. Too few to judge.'
        }
        help="We compare two people on the same job: one who succeeded and one rejected for fit. The better one should have the higher score. 50% is a coin toss. Also called ranking accuracy."
      >
        <Track part={pairs.right} whole={pairs.total} marker={50} />
      </Figure>
      <Figure
        label="Top scorers who succeeded"
        value={topScorers.total ? percent(topScorers.succeeded, topScorers.total) : 'No result yet'}
        note={
          topScorers.total
            ? `of top scorers succeeded. The line is the average, ${percent(succeeded.length, decisions.length)}.`
            : 'No job has enough decided applications yet.'
        }
        help="We take the 10 highest scores on each job, or the top half on small jobs, and count how many succeeded. Also called top picks hit rate."
      >
        <Track
          part={topScorers.succeeded}
          whole={topScorers.total}
          marker={topScorers.total ? report.average * 100 : undefined}
        />
      </Figure>
      <Figure
        label="Decided applications"
        value={String(decisions.length)}
        note={`${succeeded.length} succeeded, ${rejected.length} rejected for fit`}
        help="Only decisions about fit count. Open applications, and rejections for salary, notice period and similar, are left out."
      >
        <SplitBar succeeded={succeeded.length} rejected={rejected.length} className="h-2" />
      </Figure>
      <Figure
        label="Applications with a score"
        value={`${withScore} of ${total}`}
        note={waiting ? `${waiting} have waited over an hour` : 'Every application has a score'}
        warn={waiting > 0}
        help="Applications that arrived in this period and have a score. A sudden drop means scores aren’t coming back from the AI."
      >
        <Track part={withScore} whole={total} />
      </Figure>
    </div>
  )
}

/* ------------------------------------------------------------------ score bands */

type BandMode = 'people' | 'rate'

function BandsCard({ report }: { report: ScoreAccuracyReport }) {
  const [view, setView] = useCardView('bands')
  // Success rate misleads on small numbers, so it only leads once there's enough data
  const [chosenMode, setMode] = useState<BandMode | null>(null)
  const mode = chosenMode ?? (report.enough ? 'rate' : 'people')
  const largest = Math.max(1, ...report.bands.map((band) => band.total))
  const average = percent(report.succeeded.length, report.decisions.length)

  return (
    <ReportChartPanel
      title="Do higher scores do better?"
      description="If the score works, people in the top rows succeed most often."
      headerActions={<ViewToggle view={view} onChange={setView} subject="score bands" />}
    >
      {view === 'chart' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Legend items={RESULT_LEGEND}>
              {mode === 'rate' ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-3.5 border-l-2 border-dashed border-[#1A1A2E]" aria-hidden="true" />
                  Average: {average} succeeded
                </span>
              ) : null}
            </Legend>
            <SegmentedControl<BandMode>
              aria-label="Show score bands by"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'people', label: 'People' },
                { value: 'rate', label: 'Success rate' },
              ]}
            />
          </div>
          <ul className="flex flex-col gap-3">
            {report.bands.map((band) => {
              const width = mode === 'rate' ? (band.total ? 100 : 0) : (band.total / largest) * 100
              const counts = `${band.succeeded} of ${band.total}`
              const rate = percent(band.succeeded, band.total)
              return (
                <li
                  key={band.label}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[7rem_minmax(0,1fr)_10rem]"
                >
                  <span className="text-sm font-semibold text-[#1A1A2E]">{band.label}</span>
                  <div className="relative order-last col-span-2 h-7 rounded bg-[#F7F6FA] sm:order-none sm:col-span-1">
                    <div className="h-full" style={{ width: `${width}%` }}>
                      <SplitBar
                        succeeded={band.succeeded}
                        rejected={band.total - band.succeeded}
                        className="h-full"
                      />
                    </div>
                    {mode === 'rate' ? (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1 -top-1 border-l-2 border-dashed border-[#1A1A2E]"
                        style={{ left: `${report.average * 100}%` }}
                      />
                    ) : null}
                  </div>
                  <span className="text-right text-sm text-[#1A1A2E] sm:text-left">
                    <span className="font-semibold">
                      {band.total === 0
                        ? 'Nobody yet'
                        : `${mode === 'rate' ? rate : counts} succeeded`}
                    </span>
                    {band.total === 0 ? null : (
                      <span className="block text-[13px] text-[#5C5878]">
                        {mode === 'rate'
                          ? `${counts} people`
                          : band.total < 5
                            ? 'Too few to judge'
                            : rate}
                      </span>
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        <DataTable minWidthClassName="min-w-[32rem]">
          <DataTableHead>
            <DataTableTh>Score</DataTableTh>
            <DataTableTh className="text-right">People</DataTableTh>
            <DataTableTh className="text-right">Succeeded</DataTableTh>
            <DataTableTh className="text-right">Rejected for fit</DataTableTh>
            <DataTableTh className="text-right">Success rate</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {report.bands.map((band) => (
              <DataTableRow key={band.label}>
                <DataTableTd strong>{band.label}</DataTableTd>
                <DataTableTd className="text-right tabular-nums">{band.total}</DataTableTd>
                <DataTableTd className="text-right tabular-nums">{band.succeeded}</DataTableTd>
                <DataTableTd className="text-right tabular-nums">
                  {band.total - band.succeeded}
                </DataTableTd>
                <DataTableTd className="text-right tabular-nums">
                  {band.total ? percent(band.succeeded, band.total) : 'None'}
                </DataTableTd>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}
    </ReportChartPanel>
  )
}

/* ------------------------------------------------------------------ where each person scored */

function SpreadCard({ report, success }: { report: ScoreAccuracyReport; success: SuccessLevel }) {
  const [view, setView] = useCardView('spread')
  const groups: Array<{ label: string; items: Decision[] }> = [
    { label: 'Succeeded', items: report.succeeded },
    { label: 'Rejected for fit', items: report.rejected },
  ]

  return (
    <ReportChartPanel
      title="Where each person scored"
      description={
        report.succeeded.length
          ? `Half of the people who succeeded scored ${middleScore(report.succeeded)}% or less.`
          : 'Nobody has succeeded yet with these filters.'
      }
      headerActions={<ViewToggle view={view} onChange={setView} subject="each person’s score" />}
    >
      {view === 'chart' ? (
        <div>
          {groups.map((group) => (
            <div key={group.label} className="mb-3.5">
              <p className="mb-1 text-sm text-[#5C5878]">
                <span className="font-semibold text-[#1A1A2E]">{group.label}</span>{' '}
                {plural(group.items.length, 'person', 'people')}
              </p>
              <DotPlot decisions={group.items} success={success} />
            </div>
          ))}
          <ScoreAxis />
          <p className={`mt-2.5 ${NOTE_CLASS}`}>
            Each dot is one person. Point at one, or tap it, to see who. Dashed lines mark 50 and
            75.
          </p>
        </div>
      ) : (
        <DataTable minWidthClassName="min-w-[26rem]">
          <DataTableHead>
            <DataTableTh>Result</DataTableTh>
            <DataTableTh className="text-right">People</DataTableTh>
            <DataTableTh className="text-right">Lowest</DataTableTh>
            <DataTableTh className="text-right">Middle</DataTableTh>
            <DataTableTh className="text-right">Highest</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {groups.map(({ label, items }) => {
              const scores = items.map((item) => item.score)
              const show = (value: () => number) => (items.length ? `${value()}%` : 'None')
              return (
                <DataTableRow key={label}>
                  <DataTableTd strong>{label}</DataTableTd>
                  <DataTableTd className="text-right tabular-nums">{items.length}</DataTableTd>
                  <DataTableTd className="text-right tabular-nums">
                    {show(() => Math.min(...scores))}
                  </DataTableTd>
                  <DataTableTd className="text-right tabular-nums">
                    {show(() => middleScore(items))}
                  </DataTableTd>
                  <DataTableTd className="text-right tabular-nums">
                    {show(() => Math.max(...scores))}
                  </DataTableTd>
                </DataTableRow>
              )
            })}
          </DataTableBody>
        </DataTable>
      )}
    </ReportChartPanel>
  )
}

/* ------------------------------------------------------------------ decisions each week */

const WEEK_BAR_MAX = 120

function WeeksCard({ report }: { report: ScoreAccuracyReport }) {
  const [view, setView] = useCardView('weeks')
  const { weeks } = report
  const busiest = weeks.reduce((best, week) => (week.total > best.total ? week : best), weeks[0])
  // Label every other week when there are many, always including the latest
  const labelStep = weeks.length > 6 ? 2 : 1

  return (
    <ReportChartPanel
      title="Decisions each week"
      description={`The busiest week had ${plural(busiest.total, 'decision')}, from ${formatReportDate(busiest.start)}.`}
      headerActions={<ViewToggle view={view} onChange={setView} subject="decisions each week" />}
    >
      {view === 'chart' ? (
        <>
          <Legend items={RESULT_LEGEND} />
          <div>
            <ul className="flex h-[150px] items-end gap-1.5 border-b border-[#8F8BA6]">
              {weeks.map((week) => {
                const rejected = week.total - week.succeeded
                const label = `Week of ${formatReportDate(week.start)}: ${week.succeeded} succeeded, ${rejected} rejected`
                const height = (count: number) => (count / busiest.total) * WEEK_BAR_MAX
                return (
                  <li key={week.start} className="flex h-full min-w-0 flex-1 justify-center">
                    <Tooltip content={label} className="h-full w-full max-w-11">
                      <span
                        role="img"
                        tabIndex={-1}
                        aria-label={label}
                        className="flex h-full w-full flex-col justify-end gap-0.5 focus:outline-none"
                      >
                        <span className="text-center text-[13px] font-semibold leading-[18px] text-[#1A1A2E]">
                          {week.total || ''}
                        </span>
                        {rejected > 0 ? (
                          <span
                            className="block shrink-0 rounded"
                            style={{ height: height(rejected), backgroundColor: REJECTED_COLOR }}
                          />
                        ) : null}
                        {week.succeeded > 0 ? (
                          <span
                            className="block shrink-0 rounded-t"
                            style={{ height: height(week.succeeded), backgroundColor: SUCCEEDED_COLOR }}
                          />
                        ) : null}
                      </span>
                    </Tooltip>
                  </li>
                )
              })}
            </ul>
            <div className="mt-1.5 flex gap-1.5 text-xs text-[#5C5878]" aria-hidden="true">
              {weeks.map((week, index) => (
                <span key={week.start} className="flex min-w-0 flex-1 justify-center">
                  {(weeks.length - 1 - index) % labelStep === 0 ? (
                    <span className="-mx-5 whitespace-nowrap">
                      {formatReportDate(week.start, false)}
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
        </>
      ) : (
        <DataTable minWidthClassName="min-w-[24rem]">
          <DataTableHead>
            <DataTableTh>Week from</DataTableTh>
            <DataTableTh className="text-right">Decisions</DataTableTh>
            <DataTableTh className="text-right">Succeeded</DataTableTh>
            <DataTableTh className="text-right">Rejected</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {weeks.map((week) => (
              <DataTableRow key={week.start}>
                <DataTableTd strong>{formatReportDate(week.start)}</DataTableTd>
                <DataTableTd className="text-right tabular-nums">{week.total}</DataTableTd>
                <DataTableTd className="text-right tabular-nums">{week.succeeded}</DataTableTd>
                <DataTableTd className="text-right tabular-nums">
                  {week.total - week.succeeded}
                </DataTableTd>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}
    </ReportChartPanel>
  )
}
