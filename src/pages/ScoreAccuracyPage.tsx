import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Download, SearchX, Settings } from 'lucide-react'
import { PageContainer } from '../components/layout/PageContainer'
import { PageHeader } from '../components/layout/PageHeader'
import { ReportSegmentedTabs } from '../components/reports'
import {
  CardViewProvider,
  DataQualityTab,
  DisagreementsTab,
  JobsTab,
  MinimumScoreTab,
  OUTLINE_BUTTON_CLASS,
  OverviewTab,
  PRIMARY_BUTTON_CLASS,
  ScoreExportPanel,
  ScoreReportFilters,
  ScoreSettingsPanel,
  useScoreReportFilters,
  type DisagreementFilter,
} from '../components/reports/score-accuracy'
import { Button, toast } from '../components/ui'
import {
  PERIOD_LABELS,
  SOURCE_LABELS,
  SUCCESS_LABELS,
  buildScoreAccuracyReport,
  formatReportDate,
  getReportJobs,
  getScoreApplications,
  hasWrongDates,
  loadScoreReportSettings,
  saveScoreReportSettings,
  type ScoreAccuracyFilters,
} from '../data/scoreAccuracy'

const TABS = ['overview', 'jobs', 'disagreements', 'minimum', 'data'] as const
type ReportTab = (typeof TABS)[number]

function describeFilters(filters: ScoreAccuracyFilters): string {
  const job = getReportJobs().find((item) => item.code === filters.job)
  let period = PERIOD_LABELS[filters.period]
  if (filters.period === 'custom') {
    const from = filters.from ? `from ${formatReportDate(filters.from)}` : ''
    const to = filters.to ? `to ${formatReportDate(filters.to)}` : ''
    period = hasWrongDates(filters) ? '' : [from, to].filter(Boolean).join(' ')
    if (!period) period = PERIOD_LABELS.any
  }
  return `${[
    SUCCESS_LABELS[filters.success],
    SOURCE_LABELS[filters.source],
    filters.category || 'All categories',
    job ? `${job.code} ${job.title}` : 'All jobs',
    period,
  ].join(', ')}.`
}

/**
 * Score Accuracy: checks the AI's Suitability score against what the team
 * decided, and lists the people where the two disagree.
 */
export function ScoreAccuracyPage() {
  const controls = useScoreReportFilters({ tab: 'overview' })
  const { params, filters, filterCount, clearFilters, clearLabel } = controls
  const [kind, setKind] = useState<DisagreementFilter>('all')
  const [panel, setPanel] = useState<'settings' | 'export' | null>(null)
  const [settings, setSettings] = useState(loadScoreReportSettings)

  const report = useMemo(
    () => buildScoreAccuracyReport(getScoreApplications(filters.source), filters),
    [filters],
  )
  const tab: ReportTab = TABS.find((value) => value === params.get('tab')) ?? 'overview'
  const isEmpty = report.decisions.length === 0

  const update = (change: Partial<ScoreAccuracyFilters> & { tab?: ReportTab }) =>
    controls.update(change)

  function openDisagreements(nextKind: DisagreementFilter, job?: string) {
    setKind(nextKind)
    update({ tab: 'disagreements', ...(job ? { job } : {}) })
  }

  function renderTab() {
    if (isEmpty && tab !== 'data') {
      return (
        <section className="flex shrink-0 flex-col items-center rounded-xl border border-[#E4E1EE] bg-white px-4 py-12 text-center">
          <SearchX className="size-8 text-[#5C5878]" strokeWidth={1.5} aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-[#2D2061]">
            No decided applications match these filters
          </h2>
          <p className="mt-1 max-w-[29rem] text-sm leading-relaxed text-[#5C5878]">
            Figures appear once your team moves someone forward or rejects them for fit. Try more
            jobs or a longer period.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {filterCount > 0 ? (
              <Button
                type="button"
                onClick={clearFilters}
                className={PRIMARY_BUTTON_CLASS}
              >
                {clearLabel}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={() => update({ tab: 'data' })}
              className={OUTLINE_BUTTON_CLASS}
            >
              Check data quality
            </Button>
          </div>
        </section>
      )
    }
    switch (tab) {
      case 'overview':
        return (
          <OverviewTab
            report={report}
            success={filters.success}
            onOpenDisagreements={openDisagreements}
            onOpenDataQuality={() => update({ tab: 'data' })}
          />
        )
      case 'jobs':
        return (
          <JobsTab
            report={report}
            success={filters.success}
            onOpenJobDisagreements={(job) => openDisagreements('all', job.code)}
          />
        )
      case 'disagreements':
        return (
          <DisagreementsTab
            report={report}
            success={filters.success}
            kind={kind}
            onKindChange={setKind}
            onExport={() => setPanel('export')}
          />
        )
      case 'minimum':
        return <MinimumScoreTab report={report} />
      case 'data':
        return <DataQualityTab report={report} />
      default: {
        const _exhaustive: never = tab
        return _exhaustive
      }
    }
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
        title="Score Accuracy"
        subtitle="Does the AI’s Suitability score match what your team decides?"
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPanel('export')}
              className={OUTLINE_BUTTON_CLASS}
            >
              <Download className="size-4" aria-hidden="true" />
              Export
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPanel('settings')}
              className={OUTLINE_BUTTON_CLASS}
            >
              <Settings className="size-4" aria-hidden="true" />
              Settings
            </Button>
          </>
        }
      />

      <ScoreReportFilters idPrefix="score" periodLabel="Decided" controls={controls} />

      <ReportSegmentedTabs<ReportTab>
        aria-label="Score accuracy"
        value={tab}
        onChange={(next) => update({ tab: next })}
        options={[
          { value: 'overview', label: 'Overview' },
          { value: 'jobs', label: 'By job' },
          {
            value: 'disagreements',
            label: isEmpty ? 'Disagreements' : `Disagreements (${report.disagreements.length})`,
          },
          { value: 'minimum', label: 'Minimum score' },
          { value: 'data', label: 'Data quality' },
        ]}
        // One row on phones: it scrolls sideways instead of wrapping
        className="shrink-0 !flex-nowrap self-start !overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>button]:shrink-0 [&>button]:whitespace-nowrap [&>button]:focus-visible:-outline-offset-4"
      />

      <CardViewProvider>{renderTab()}</CardViewProvider>

      <ScoreSettingsPanel
        open={panel === 'settings'}
        settings={settings}
        onClose={() => setPanel(null)}
        onSave={(next) => {
          saveScoreReportSettings(next)
          setSettings(next)
          setPanel(null)
          toast.success('Your changes are saved.', { title: 'Report settings' })
        }}
      />
      <ScoreExportPanel
        open={panel === 'export'}
        report={report}
        success={filters.success}
        filterSummary={describeFilters(filters)}
        onClose={() => setPanel(null)}
      />
    </PageContainer>
  )
}
