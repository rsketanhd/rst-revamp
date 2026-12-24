import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Download, SearchX } from 'lucide-react'
import { PageContainer } from '../components/layout/PageContainer'
import { PageHeader } from '../components/layout/PageHeader'
import {
  RatingFigures,
  RatingFinding,
  RatingGroupCard,
  RatingPanel,
  ScoreMeetsStarsCard,
  WhoWasHigherCard,
  type RatingPanelView,
} from '../components/reports/ai-vs-recruiter'
import {
  CardViewProvider,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  ScoreReportFilters,
  useScoreReportFilters,
} from '../components/reports/score-accuracy'
import { Button, Tooltip, toast } from '../components/ui'
import {
  buildAiVsRecruiterReport,
  describeLink,
  describePairs,
  oneDecimal,
  type AiVsRecruiterReport,
  type RatingGroup,
} from '../data/aiVsRecruiter'
import { downloadCsv } from '../lib/downloadCsv'

function exportReport(report: AiVsRecruiterReport) {
  const toRow = (section: string) => (group: RatingGroup) => [
    section,
    group.name,
    group.ratings.length,
    group.agree,
    group.disagreements,
    oneDecimal(group.averageStars),
    `${oneDecimal(group.averageScore)}%`,
    describeLink(group.link),
    describePairs(group.aiPairs),
    describePairs(group.teamPairs),
  ]
  downloadCsv(
    'ai-vs-recruiter.csv',
    [
      'Section',
      'Name',
      'Ratings',
      'Agree with the AI',
      'Disagreements',
      'Average stars',
      'Average AI score',
      'Do stars rise with the score?',
      'AI in right order',
      'Ratings in right order',
    ],
    [
      ...report.recruiters.map(toRow('By recruiter')),
      ...report.categories.map(toRow('By job category')),
    ],
  )
}

/**
 * AI vs Recruiter: compares the AI's score with the team's star ratings, and
 * checks which of the two predicts success better.
 */
export function AiVsRecruiterPage() {
  const controls = useScoreReportFilters()
  const { filters, filterCount, clearFilters, clearLabel } = controls
  const [panel, setPanel] = useState<RatingPanelView | null>(null)
  const report = useMemo(() => buildAiVsRecruiterReport(filters), [filters])
  const isEmpty = report.ratings.length === 0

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
        title="AI vs Recruiter"
        subtitle="Does the AI’s score match your team’s star ratings, and which one predicts success better?"
        actions={
          <Tooltip
            content="Has the figures for each recruiter and job category in your current filters"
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
                toast.success('Your file is downloading.', { title: 'AI vs Recruiter' })
              }}
              className={OUTLINE_BUTTON_CLASS}
            >
              <Download className="size-4" aria-hidden="true" />
              Export CSV
            </Button>
          </Tooltip>
        }
      />

      <ScoreReportFilters idPrefix="rating" periodLabel="Rated" controls={controls} />

      {isEmpty ? (
        <section className="flex shrink-0 flex-col items-center rounded-xl border border-[#E4E1EE] bg-white px-4 py-12 text-center">
          <SearchX className="size-8 text-[#5C5878]" strokeWidth={1.5} aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-[#2D2061]">No ratings match these filters</h2>
          <p className="mt-1 max-w-[29rem] text-sm leading-relaxed text-[#5C5878]">
            Figures appear once your team gives a CV 1 to 5 stars. Try more jobs or a longer period.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {filterCount > 0 ? (
              <Button type="button" onClick={clearFilters} className={PRIMARY_BUTTON_CLASS}>
                {clearLabel}
              </Button>
            ) : null}
            {report.total > 0 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setPanel({ kind: 'unrated' })}
                className={OUTLINE_BUTTON_CLASS}
              >
                See {report.total} without a rating
              </Button>
            ) : null}
          </div>
        </section>
      ) : (
        <CardViewProvider>
          <RatingFinding
            report={report}
            onOpenDisagreements={() => setPanel({ kind: 'disagreements' })}
            onOpenUnrated={() => setPanel({ kind: 'unrated' })}
          />
          <RatingFigures report={report} />
          <div className="grid shrink-0 gap-5 xl:grid-cols-2">
            <ScoreMeetsStarsCard
              ratings={report.ratings}
              onOpenCell={(aiStars, stars) => setPanel({ kind: 'cell', aiStars, stars })}
            />
            <WhoWasHigherCard ratings={report.ratings} />
          </div>
          <RatingGroupCard
            kind="recruiter"
            groups={report.recruiters}
            onOpenDisagreements={(name) => setPanel({ kind: 'recruiter', name })}
          />
          <RatingGroupCard
            kind="category"
            groups={report.categories}
            onOpenDisagreements={(name) => setPanel({ kind: 'category', name })}
          />
        </CardViewProvider>
      )}

      <RatingPanel
        view={panel}
        report={report}
        success={filters.success}
        onClose={() => setPanel(null)}
      />
    </PageContainer>
  )
}
