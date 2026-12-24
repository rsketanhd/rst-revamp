import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Download, SearchX } from 'lucide-react'
import { PageContainer } from '../components/layout/PageContainer'
import { PageHeader } from '../components/layout/PageHeader'
import {
  ModelVersionCard,
  MonthByMonthCard,
  OrderByMonthCard,
  TrendFigures,
  TrendFinding,
  TrendPeoplePanel,
  type TrendPanelView,
} from '../components/reports/score-trends'
import {
  CardViewProvider,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  ScoreReportFilters,
  useScoreReportFilters,
} from '../components/reports/score-accuracy'
import { Button, Tooltip, toast } from '../components/ui'
import {
  TREND_PERIODS,
  buildScoreTrendsReport,
  describeOrder,
  describeTopScorers,
  formatMonth,
  type ScoreTrendsReport,
} from '../data/scoreTrends'
import { downloadCsv } from '../lib/downloadCsv'

function exportReport(report: ScoreTrendsReport) {
  downloadCsv(
    'score-trends.csv',
    [
      'Section',
      'Name',
      'Dates counted',
      'Decided',
      'Succeeded',
      'Right order',
      'Top scorers who succeeded',
      'Applications',
      'Applications with a score',
    ],
    [
      ...report.months.map((month) => [
        'Month by month',
        formatMonth(month.key),
        month.partNote || 'Full month',
        month.decisions.length,
        month.succeeded,
        describeOrder(month.pairs),
        describeTopScorers(month.topScorers),
        month.applications,
        month.withScore,
      ]),
      ...report.models.map((model) => [
        'By AI model version',
        model.name,
        `${model.firstDecision} to ${model.latestDecision}`,
        model.decisions.length,
        model.succeeded,
        describeOrder(model.pairs),
        '',
        '',
        '',
      ]),
    ],
  )
}

/**
 * Score Trends: shows whether the AI's score is getting better or worse, month
 * by month and with each AI model version.
 */
export function ScoreTrendsPage() {
  const navigate = useNavigate()
  const controls = useScoreReportFilters(undefined, TREND_PERIODS)
  const { filters, filterCount, clearFilters, clearLabel } = controls
  const [panel, setPanel] = useState<TrendPanelView | null>(null)
  const [showEmpty, setShowEmpty] = useState(false)
  const report = useMemo(() => buildScoreTrendsReport(filters), [filters])
  const isEmpty = report.decisions.length === 0

  const monthsCardProps = {
    months: report.months,
    showEmpty,
    onShowEmptyChange: setShowEmpty,
    onOpenMonth: (key: string) => setPanel({ kind: 'month', key }),
  }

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
        title="Score Trends"
        subtitle="Is the AI’s Suitability score getting better or worse, month by month and after each AI model change?"
        actions={
          <Tooltip
            content="Has the figures for each month and AI model version in your current filters. No names."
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
                toast.success('Your file is downloading.', { title: 'Score Trends' })
              }}
              className={OUTLINE_BUTTON_CLASS}
            >
              <Download className="size-4" aria-hidden="true" />
              Export CSV
            </Button>
          </Tooltip>
        }
      />

      <ScoreReportFilters idPrefix="trends" periodLabel="Decided" controls={controls} />

      {isEmpty ? (
        <section className="flex shrink-0 flex-col items-center rounded-xl border border-[#E4E1EE] bg-white px-4 py-12 text-center">
          <SearchX className="size-8 text-[#5C5878]" strokeWidth={1.5} aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-[#2D2061]">
            No decided applications match these filters
          </h2>
          <p className="mt-1 max-w-[29rem] text-sm leading-relaxed text-[#5C5878]">
            Trends appear once your team moves someone forward or rejects them for fit. Try more
            jobs or a longer period.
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
              onClick={() => navigate('/reports/score-accuracy')}
              className={OUTLINE_BUTTON_CLASS}
            >
              Open Score Accuracy
            </Button>
          </div>
        </section>
      ) : (
        <CardViewProvider>
          <TrendFinding report={report} onOpenPeople={() => setPanel({ kind: 'all' })} />
          <TrendFigures report={report} />
          <OrderByMonthCard {...monthsCardProps} success={filters.success} />
          <MonthByMonthCard {...monthsCardProps} />
          <ModelVersionCard
            models={report.models}
            onOpenModel={(name) => setPanel({ kind: 'model', name })}
          />
        </CardViewProvider>
      )}

      <TrendPeoplePanel
        view={panel}
        report={report}
        success={filters.success}
        onClose={() => setPanel(null)}
      />
    </PageContainer>
  )
}
