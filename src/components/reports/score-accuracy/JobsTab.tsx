import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableSortHeader,
  DataTableTd,
  DataTableTh,
  SegmentedControl,
} from '../../ui'
import { ReportChartPanel } from '../ReportChartPanel'
import { ReportDateRangeField } from '../ReportDateRangeField'
import {
  DECISIONS_NEEDED,
  PAIRS_FOR_PERCENT,
  percent,
  plural,
  type JobAccuracy,
  type ReportJob,
  type ScoreAccuracyReport,
  type SuccessLevel,
} from '../../../data/scoreAccuracy'
import {
  DotPlot,
  LINK_CLASS,
  Legend,
  NOTE_CLASS,
  RESULT_LEGEND,
  ScoreAxis,
  SplitBar,
  ViewToggle,
  useCardView,
} from './parts'

type JobSort = 'decided' | 'disagreements' | 'job'
type JobChart = 'scores' | 'results'

const SORT_OPTIONS: Array<{ value: JobSort; label: string }> = [
  { value: 'decided', label: 'Most decided' },
  { value: 'disagreements', label: 'Most disagreements' },
  { value: 'job', label: 'Job number' },
]

function sortJobs(jobs: JobAccuracy[], sort: JobSort): JobAccuracy[] {
  const byDecided = (a: JobAccuracy, b: JobAccuracy) => b.decisions.length - a.decisions.length
  const byDisagreements = (a: JobAccuracy, b: JobAccuracy) => b.disagreements - a.disagreements
  const byCode = (a: JobAccuracy, b: JobAccuracy) => a.job.code.localeCompare(b.job.code)
  return [...jobs].sort((a, b) => {
    switch (sort) {
      case 'decided':
        return byDecided(a, b) || byDisagreements(a, b) || byCode(a, b)
      case 'disagreements':
        return byDisagreements(a, b) || byDecided(a, b) || byCode(a, b)
      case 'job':
        return byCode(a, b)
      default: {
        const _exhaustive: never = sort
        return _exhaustive
      }
    }
  })
}

const ROW_CLASS =
  'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 md:grid-cols-[12rem_minmax(0,1fr)_8.5rem]'
const LANE_CLASS = 'order-last col-span-2 md:order-none md:col-span-1'

export type JobsTabProps = {
  report: ScoreAccuracyReport
  success: SuccessLevel
  onOpenJobDisagreements: (job: ReportJob) => void
}

export function JobsTab({ report, success, onOpenJobDisagreements }: JobsTabProps) {
  const [view, setView] = useCardView('jobs')
  const [chart, setChart] = useState<JobChart>('scores')
  const [sort, setSort] = useState<JobSort>('decided')
  const jobs = sortJobs(report.jobs, sort)
  const largest = Math.max(1, ...jobs.map((item) => item.decisions.length))

  const disagreementsButton = (item: JobAccuracy, label: string) =>
    item.disagreements > 0 ? (
      <button
        type="button"
        aria-label={`See ${plural(item.disagreements, 'disagreement')} on ${item.job.title} ${item.job.code}`}
        onClick={() => onOpenJobDisagreements(item.job)}
        className={`min-h-8 text-left text-sm ${LINK_CLASS}`}
      >
        {label}
      </button>
    ) : (
      <span className="text-sm text-[#5C5878]">None</span>
    )

  const jobName = (item: JobAccuracy) => (
    <span className="block min-w-0">
      <Link to={`/jobs/${item.job.code}/applications`} className={`text-sm ${LINK_CLASS}`}>
        {item.job.title}
      </Link>
      <span className="block text-[13px] font-normal text-[#5C5878]">{item.job.code}</span>
    </span>
  )

  return (
    <ReportChartPanel
      title={`${plural(jobs.length, 'job')} with decided applications`}
      description={
        jobs.every((item) => item.decisions.length < DECISIONS_NEEDED)
          ? `Every job has fewer than ${DECISIONS_NEEDED} decided applications, so treat these as hints.`
          : `Jobs with fewer than ${DECISIONS_NEEDED} decided applications are only a hint.`
      }
      headerActions={<ViewToggle view={view} onChange={setView} subject="jobs" />}
    >
      {view === 'chart' ? (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SegmentedControl<JobChart>
              aria-label="Show for each job"
              value={chart}
              onChange={setChart}
              options={[
                { value: 'scores', label: 'Everyone’s score' },
                { value: 'results', label: 'Results' },
              ]}
            />
            <ReportDateRangeField
              id="score-jobs-sort"
              label="Sort by"
              value={sort}
              options={SORT_OPTIONS}
              onChange={(value) => setSort(value as JobSort)}
              className="w-full sm:w-56"
            />
          </div>
          <Legend items={RESULT_LEGEND} />
          <div>
            <ul className="flex flex-col gap-3.5 md:gap-2.5">
              {jobs.map((item) => (
                <li key={item.job.code} className={ROW_CLASS}>
                  {jobName(item)}
                  {chart === 'scores' ? (
                    <DotPlot decisions={item.decisions} success={success} className={LANE_CLASS} />
                  ) : (
                    <div className={`flex items-center gap-3 ${LANE_CLASS}`}>
                      <div className="h-6 min-w-0 flex-1">
                        <div
                          className="h-full"
                          style={{ width: `${(item.decisions.length / largest) * 100}%` }}
                        >
                          <SplitBar
                            succeeded={item.succeeded}
                            rejected={item.decisions.length - item.succeeded}
                            className="h-full"
                          />
                        </div>
                      </div>
                      <span className="w-32 shrink-0 text-sm tabular-nums text-[#1A1A2E]">
                        {item.succeeded} of {item.decisions.length} succeeded
                      </span>
                    </div>
                  )}
                  <span className="text-right md:text-left">
                    {disagreementsButton(item, plural(item.disagreements, 'disagreement'))}
                  </span>
                </li>
              ))}
            </ul>
            {chart === 'scores' ? (
              <>
                <div className={`mt-1.5 ${ROW_CLASS}`}>
                  <span className="hidden md:block" />
                  <ScoreAxis className="col-span-2 md:col-span-1" />
                </div>
                <p className={`mt-3 ${NOTE_CLASS}`}>
                  Each dot is one person, placed by their score. Dashed lines mark 50 and 75. If
                  the score works, purple dots sit to the right of orange ones.
                </p>
              </>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <DataTable minWidthClassName="min-w-[48rem]">
            <DataTableHead>
              <DataTableSortHeader
                label="Job"
                direction={sort === 'job' ? 'asc' : null}
                onSort={() => setSort('job')}
              />
              <DataTableSortHeader
                label="Decided"
                direction={sort === 'decided' ? 'desc' : null}
                onSort={() => setSort('decided')}
              />
              <DataTableTh>Succeeded</DataTableTh>
              <DataTableTh>Right order</DataTableTh>
              <DataTableTh>Top scorers who succeeded</DataTableTh>
              <DataTableSortHeader
                label="Disagreements"
                direction={sort === 'disagreements' ? 'desc' : null}
                onSort={() => setSort('disagreements')}
              />
            </DataTableHead>
            <DataTableBody>
              {jobs.map((item) => (
                <DataTableRow key={item.job.code}>
                  <DataTableTd strong>{jobName(item)}</DataTableTd>
                  <DataTableTd className="tabular-nums">{item.decisions.length}</DataTableTd>
                  <DataTableTd className="tabular-nums">
                    {item.succeeded} of {item.decisions.length}
                  </DataTableTd>
                  <DataTableTd className="tabular-nums">
                    {item.pairs.total === 0
                      ? 'Can’t compare yet'
                      : item.pairs.total >= PAIRS_FOR_PERCENT
                        ? percent(item.pairs.right, item.pairs.total)
                        : `${item.pairs.right} of ${plural(item.pairs.total, 'pair')}`}
                  </DataTableTd>
                  <DataTableTd className="tabular-nums">
                    {item.topScorers.total
                      ? `${item.topScorers.succeeded} of ${item.topScorers.total}`
                      : 'No result yet'}
                  </DataTableTd>
                  <DataTableTd className="tabular-nums">
                    {disagreementsButton(item, String(item.disagreements))}
                  </DataTableTd>
                </DataTableRow>
              ))}
            </DataTableBody>
          </DataTable>
          <p className={NOTE_CLASS}>
            “Right order” counts pairs on the same job where the successful person scored higher. It
            needs at least one success and one rejection.
          </p>
        </>
      )}
    </ReportChartPanel>
  )
}
