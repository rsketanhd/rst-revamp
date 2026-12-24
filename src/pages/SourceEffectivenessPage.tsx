import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Download, SearchX } from 'lucide-react'
import { PageContainer } from '../components/layout/PageContainer'
import { PageHeader } from '../components/layout/PageHeader'
import {
  CardViewProvider,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  ScoreReportFilters,
  useScoreReportFilters,
} from '../components/reports/score-accuracy'
import {
  SourceFigures,
  SourceFindingCard,
  SourceFitCard,
  SourcePeoplePanel,
  SourceStagesCard,
  type SourcePanelView,
} from '../components/reports/source-effectiveness'
import { Button, Tooltip, toast } from '../components/ui'
import { FUNNEL_PERIODS } from '../data/pipelineFunnel'
import {
  buildSourceEffectivenessReport,
  type SourceEffectivenessReport,
} from '../data/sourceEffectiveness'
import { downloadCsv } from '../lib/downloadCsv'

const oneDecimal = (value: number | null) => (value === null ? '' : value.toFixed(1))

function exportReport({ sources, all }: SourceEffectivenessReport) {
  downloadCsv(
    'source-effectiveness.csv',
    [
      'Source',
      'Applications',
      'Moved forward',
      'Reached interview',
      'Reached offer',
      'Hired',
      'Typical days to hire',
      'Average Suitability (%)',
      'Average CV Relevancy (stars)',
      'Star ratings',
      'Rejected for fit',
    ],
    [...sources, all].map((source) => [
      source.name,
      source.applications,
      source.movedForward,
      source.interview,
      source.offer,
      source.hired,
      oneDecimal(source.daysToHire),
      oneDecimal(source.suitability),
      oneDecimal(source.stars),
      source.ratings,
      source.rejectedForFit,
    ]),
  )
}

/** Source effectiveness: which sources bring people who move forward and get hired. */
export function SourceEffectivenessPage() {
  const navigate = useNavigate()
  const controls = useScoreReportFilters(undefined, FUNNEL_PERIODS, 'jobs-and-dates')
  const { filters, filterCount, clearFilters, clearLabel } = controls
  const [panel, setPanel] = useState<SourcePanelView | null>(null)
  const report = useMemo(() => buildSourceEffectivenessReport(filters), [filters])
  const { applications, sources, all } = report
  const isEmpty = applications.length === 0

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
        title="Source effectiveness"
        subtitle="Which sources bring people who move forward and get hired?"
        actions={
          <Tooltip
            content="Has the figures for each source in your current filters. No names."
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
                toast.success('Your file is downloading.', { title: 'Source effectiveness' })
              }}
              className={OUTLINE_BUTTON_CLASS}
            >
              <Download className="size-4" aria-hidden="true" />
              Export CSV
            </Button>
          </Tooltip>
        }
      />

      <ScoreReportFilters idPrefix="source" periodLabel="Applied" controls={controls} />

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
          <SourceFindingCard report={report} onOpen={setPanel} />
          <SourceFigures report={report} />
          <SourceStagesCard sources={sources} all={all} onOpen={setPanel} />
          <SourceFitCard sources={sources} all={all} onOpen={setPanel} />
        </CardViewProvider>
      )}

      <SourcePeoplePanel view={panel} applications={applications} onClose={() => setPanel(null)} />
    </PageContainer>
  )
}
