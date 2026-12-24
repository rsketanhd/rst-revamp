import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Button,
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
import { FUNNEL_STAGES, percentNote, type JobFunnel } from '../../../data/pipelineFunnel'
import { plural, type ReportJob } from '../../../data/scoreAccuracy'
import {
  LINK_CLASS,
  Legend,
  NAVY,
  NOTE_CLASS,
  OUTLINE_BUTTON_CLASS,
  SUCCEEDED_COLOR,
  ViewToggle,
  useCardView,
} from '../score-accuracy/parts'
import { CountButton, PartsBar, type OpenApplications } from './funnelParts'

/** One hue from light to dark, in the order of the stages. */
const STAGE_COLORS = ['#D6CFEC', '#B9AEE0', '#9A89D2', '#7A65C0', SUCCEEDED_COLOR, NAVY]

const JOBS_SHOWN = 8

type JobSort = 'applications' | 'movedForward' | 'waiting'
type BarScale = 'count' | 'share'

const describeJob = (job: ReportJob) => `${job.title}, ${job.code}`

export function FunnelJobsCard({ jobs, onOpen }: { jobs: JobFunnel[]; onOpen: OpenApplications }) {
  const [view, setView] = useCardView('funnel-jobs')
  const [scale, setScale] = useState<BarScale>('count')
  const [sort, setSort] = useState<JobSort>('applications')
  const [showAll, setShowAll] = useState(false)

  const sorted = [...jobs].sort(
    (a, b) =>
      b[sort] - a[sort] ||
      b.applications - a.applications ||
      a.job.code.localeCompare(b.job.code),
  )
  const visible = showAll ? sorted : sorted.slice(0, JOBS_SHOWN)
  const largest = Math.max(1, ...jobs.map((item) => item.applications))

  return (
    <ReportChartPanel
      title="By job"
      description={
        view === 'chart'
          ? 'The furthest stage applications reached on each job.'
          : 'How many applications for each job reached each stage.'
      }
      headerActions={<ViewToggle view={view} onChange={setView} subject="jobs" />}
    >
      {view === 'chart' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Legend
              items={FUNNEL_STAGES.map((label, index) => ({ label, color: STAGE_COLORS[index] }))}
            />
            <SegmentedControl<BarScale>
              aria-label="Show each bar as"
              value={scale}
              onChange={setScale}
              options={[
                { value: 'count', label: 'Count' },
                { value: 'share', label: 'Share' },
              ]}
            />
          </div>
          <ul className="flex flex-col gap-4 md:gap-3">
            {visible.map((item) => (
              <JobRow
                key={item.job.code}
                item={item}
                share={scale === 'share' ? 1 : item.applications / largest}
                onOpen={onOpen}
              />
            ))}
          </ul>
        </>
      ) : (
        <>
          <JobsTable jobs={visible} sort={sort} onSort={setSort} onOpen={onOpen} />
          <p className={NOTE_CLASS}>
            Percentages show from 20 applications. Below that, one person changes them too much.
          </p>
        </>
      )}
      {jobs.length > JOBS_SHOWN ? (
        <div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowAll((current) => !current)}
            className={OUTLINE_BUTTON_CLASS}
          >
            {showAll ? 'Show fewer jobs' : `Show all ${jobs.length} jobs`}
          </Button>
        </div>
      ) : null}
    </ReportChartPanel>
  )
}

function JobLink({ job }: { job: ReportJob }) {
  return (
    <Link
      to={`/jobs/${job.code}/applications`}
      aria-label={`Open applications for ${describeJob(job)}`}
      className={`text-sm ${LINK_CLASS}`}
    >
      {job.title}
    </Link>
  )
}

function JobRow({
  item,
  share,
  onOpen,
}: {
  item: JobFunnel
  share: number
  onOpen: OpenApplications
}) {
  const { job, applications, movedForward, waiting } = item
  const parts = FUNNEL_STAGES.map((name, index) => ({
    name,
    count: item.byStage[index],
    color: STAGE_COLORS[index],
  }))
  const counts = parts.filter((part) => part.count > 0).map((part) => `${part.count} ${part.name}`)

  return (
    <li className="grid gap-x-5 gap-y-1 md:grid-cols-[14.5rem_minmax(0,1fr)_12rem] md:items-center">
      <div className="min-w-0">
        <JobLink job={job} />
        <p className={NOTE_CLASS}>
          {job.code} ·{' '}
          <CountButton
            count={applications}
            label={plural(applications, 'application')}
            description={`for ${describeJob(job)}`}
            onOpen={() => onOpen({ kind: 'job', code: job.code })}
          />
        </p>
      </div>
      <PartsBar
        label={`${job.title}, furthest stage reached: ${counts.join(', ')}`}
        share={share}
        parts={parts}
        className="h-6"
      />
      <div>
        <p className="text-sm font-semibold text-[#1A1A2E]">
          {movedForward} of {applications} moved forward
        </p>
        <CountButton
          count={waiting}
          label={`${waiting} waiting`}
          description={`waiting for ${describeJob(job)}`}
          onOpen={() => onOpen({ kind: 'job-waiting', code: job.code })}
          className="text-[13px]"
        />
      </div>
    </li>
  )
}

function JobsTable({
  jobs,
  sort,
  onSort,
  onOpen,
}: {
  jobs: JobFunnel[]
  sort: JobSort
  onSort: (sort: JobSort) => void
  onOpen: OpenApplications
}) {
  const sortHeader = (label: string, value: JobSort) => (
    <DataTableSortHeader
      label={label}
      direction={sort === value ? 'desc' : null}
      onSort={() => onSort(value)}
    />
  )
  return (
    <DataTable minWidthClassName="min-w-[52rem]">
      <DataTableHead>
        <DataTableTh>Job</DataTableTh>
        {sortHeader('Applications', 'applications')}
        {sortHeader('Moved forward', 'movedForward')}
        <DataTableTh>Interview</DataTableTh>
        <DataTableTh>Offer</DataTableTh>
        <DataTableTh>Hired</DataTableTh>
        {sortHeader('Waiting', 'waiting')}
      </DataTableHead>
      <DataTableBody>
        {jobs.map(({ job, applications, movedForward, interview, offer, hired, waiting }) => (
          <DataTableRow key={job.code}>
            <DataTableTd>
              <JobLink job={job} />
              <p className={NOTE_CLASS}>{job.code}</p>
            </DataTableTd>
            <DataTableTd className="tabular-nums">
              <CountButton
                count={applications}
                description={`for ${describeJob(job)}`}
                onOpen={() => onOpen({ kind: 'job', code: job.code })}
              />
            </DataTableTd>
            {[movedForward, interview, offer, hired].map((count, index) => (
              <DataTableTd key={index} className="whitespace-nowrap tabular-nums">
                {count}
                {percentNote(count, applications)}
              </DataTableTd>
            ))}
            <DataTableTd className="tabular-nums">
              <CountButton
                count={waiting}
                description={`waiting for ${describeJob(job)}`}
                onOpen={() => onOpen({ kind: 'job-waiting', code: job.code })}
              />
            </DataTableTd>
          </DataTableRow>
        ))}
      </DataTableBody>
    </DataTable>
  )
}
