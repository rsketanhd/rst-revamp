import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Download, SearchX } from 'lucide-react'
import { PageContainer } from '../components/layout/PageContainer'
import { PageHeader } from '../components/layout/PageHeader'
import {
  FunnelFigures,
  FunnelFinding,
  FunnelJobsCard,
  FunnelPeoplePanel,
  StageCard,
  type FunnelPanelView,
} from '../components/reports/pipeline-funnel'
import {
  CardViewProvider,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  ScoreReportFilters,
  useScoreReportFilters,
} from '../components/reports/score-accuracy'
import { Button, Tooltip, toast } from '../components/ui'
import {
  FUNNEL_PERIODS,
  buildPipelineFunnelReport,
  type PipelineFunnelReport,
} from '../data/pipelineFunnel'
import { downloadCsv } from '../lib/downloadCsv'

function exportReport(report: PipelineFunnelReport) {
  downloadCsv(
    'pipeline-funnel.csv',
    [
      'Section',
      'Name',
      'Applications that got here',
      'Went on to the next stage',
      'Waiting',
      'Rejected here',
      'Reached interview',
      'Reached offer',
      'Hired',
    ],
    [
      ...report.stages.map((stage) => [
        'Stage by stage',
        stage.name,
        stage.reached,
        stage.wentOn,
        stage.waiting,
        stage.rejected,
        '',
        '',
        '',
      ]),
      ...report.jobs.map((item) => [
        'By job',
        `${item.job.code} ${item.job.title}`,
        item.applications,
        item.movedForward,
        item.waiting,
        '',
        item.interview,
        item.offer,
        item.hired,
      ]),
    ],
  )
}

/** Pipeline funnel: how far applications get, and where they wait or stop. */
export function PipelineFunnelPage() {
  const navigate = useNavigate()
  const controls = useScoreReportFilters(undefined, FUNNEL_PERIODS, 'jobs-and-dates')
  const { filters, filterCount, clearFilters, clearLabel } = controls
  const [panel, setPanel] = useState<FunnelPanelView | null>(null)
  const report = useMemo(() => buildPipelineFunnelReport(filters), [filters])
  const isEmpty = report.applications.length === 0

  return (
    <PageContainer contentClassName="gap-5">
      <div className="shrink-0">
        <Link
          to="/reports#feature-reports"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2D2061] transition-colors hover:text-[#241a52]"
        >
          <ArrowLeft className="size-4" strokeWidth={2} aria-hidden="true" />
          Go Back to Reports
        </Link>
      </div>

      <PageHeader
        title="Pipeline funnel"
        subtitle="How far do applications get, and where do they wait or stop?"
        actions={
          <Tooltip
            content="Has the figures for each stage and job in your current filters. No names."
            side="bottom"
            align="end"
            maxWidth={240}
            className="w-full sm:w-auto"
          >
            <Button
              type="button"
              variant="outline"
              disabled={isEmpty}
              onClick={() => {
                exportReport(report)
                toast.success('Your file is downloading.', { title: 'Pipeline funnel' })
              }}
              className={OUTLINE_BUTTON_CLASS}
            >
              <Download className="size-4" aria-hidden="true" />
              Export CSV
            </Button>
          </Tooltip>
        }
      />

      <ScoreReportFilters idPrefix="funnel" periodLabel="Applied" controls={controls} />

      {isEmpty ? (
        <section className="flex shrink-0 flex-col items-center rounded-xl border border-[#E4E1EE] bg-white px-4 py-12 text-center">
          <SearchX className="size-8 text-[#5C5878]" strokeWidth={1.5} aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-[#2D2061]">
            No applications match these filters
          </h2>
          <p className="mt-1 max-w-[29rem] text-sm leading-relaxed text-[#5C5878]">
            Try more jobs or a longer period.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {filterCount > 0 ? (
              <Button type="button" onClick={clearFilters} className={PRIMARY_BUTTON_CLASS}>
                {clearLabel}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/jobs')}
              className={OUTLINE_BUTTON_CLASS}
            >
              Open Jobs
            </Button>
          </div>
        </section>
      ) : (
        <CardViewProvider>
          <FunnelFinding report={report} onOpen={setPanel} />
          <FunnelFigures report={report} />
          <StageCard report={report} onOpen={setPanel} />
          <FunnelJobsCard jobs={report.jobs} onOpen={setPanel} />
        </CardViewProvider>
      )}

      <FunnelPeoplePanel view={panel} report={report} onClose={() => setPanel(null)} />
    </PageContainer>
  )
}
