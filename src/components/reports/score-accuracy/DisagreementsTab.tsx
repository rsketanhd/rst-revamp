import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Download } from 'lucide-react'
import {
  Button,
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTablePaginationBar,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  Pagination,
  SegmentedControl,
  Tooltip,
} from '../../ui'
import { ReportChartPanel } from '../ReportChartPanel'
import {
  HIGH_SCORE,
  LOW_SCORE,
  describeResult,
  formatReportDate,
  plural,
  type Decision,
  type DisagreementKind,
  type ScoreAccuracyReport,
  type SuccessLevel,
} from '../../../data/scoreAccuracy'
import { DISAGREEMENT_KINDS, DISAGREEMENT_META } from './disagreementMeta'
import {
  LINK_CLASS,
  NAVY,
  NOTE_CLASS,
  OUTLINE_BUTTON_CLASS,
  Pill,
  ScoreAxis,
  ScoreLane,
  Track,
  ViewToggle,
  useCardView,
} from './parts'

export type DisagreementFilter = DisagreementKind | 'all'

export type DisagreementsTabProps = {
  report: ScoreAccuracyReport
  success: SuccessLevel
  kind: DisagreementFilter
  onKindChange: (kind: DisagreementFilter) => void
  onExport: () => void
}

export function DisagreementsTab({
  report,
  success,
  kind,
  onKindChange,
  onExport,
}: DisagreementsTabProps) {
  const [view, setView] = useCardView('disagreements')
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  const people = report.disagreements.filter((item) => kind === 'all' || item.disagreement === kind)
  const totalPages = Math.max(1, Math.ceil(people.length / rowsPerPage))
  const currentPage = Math.min(page, totalPages)
  const visible = people.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage)
  const count = (value: DisagreementKind) =>
    report.disagreements.filter((item) => item.disagreement === value).length

  return (
    <ReportChartPanel
      title="People to look at again"
      description={
        kind === 'all'
          ? 'Biggest gaps first. A disagreement doesn’t mean the AI is wrong. Open the case and decide.'
          : `${DISAGREEMENT_META[kind].description}.`
      }
      headerActions={<ViewToggle view={view} onChange={setView} subject="disagreements" />}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl<DisagreementFilter>
          aria-label="Type of disagreement"
          value={kind}
          onChange={(value) => {
            onKindChange(value)
            setPage(1)
          }}
          options={[
            { value: 'all', label: `All (${report.disagreements.length})` },
            ...DISAGREEMENT_KINDS.map((value) => ({
              value,
              label: `${DISAGREEMENT_META[value].label} (${count(value)})`,
            })),
          ]}
        />
        <Button type="button" variant="outline" onClick={onExport} className={OUTLINE_BUTTON_CLASS}>
          <Download className="size-4" aria-hidden="true" />
          Export list
        </Button>
      </div>

      {people.length === 0 ? (
        <div className="rounded-xl bg-[#F7F6FA] px-4 py-8 text-center">
          <p className="text-sm font-semibold text-[#1A1A2E]">Nobody in this group</p>
          <p className={`mt-1 ${NOTE_CLASS}`}>
            Choose another group above, or change the filters.
          </p>
        </div>
      ) : (
        <>
          {view === 'chart' ? (
            <>
              <ScoreHistogram people={people} />
              <GapChart people={visible} success={success} />
            </>
          ) : (
            <PeopleTable people={visible} success={success} />
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <DataTablePaginationBar
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(rows) => {
                setRowsPerPage(rows)
                setPage(1)
              }}
              pagination={
                <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
              }
            />
          </div>
        </>
      )}
    </ReportChartPanel>
  )
}

/* ------------------------------------------------------------------ how the scores are spread */

const SCORE_GROUPS: Array<[label: string, from: number, to: number]> = [
  ['0%', 0, 0],
  ['1 to 10', 1, 10],
  ['11 to 20', 11, 20],
  ['21 to 30', 21, 30],
  ['31 to 40', 31, 40],
  ['41 to 50', 41, 50],
  ['51 to 60', 51, 60],
  ['61 to 70', 61, 70],
  ['71 to 80', 71, 80],
  ['81 to 90', 81, 90],
  ['91 to 100', 91, 100],
]

const HISTOGRAM_BAR_MAX = 90
const HISTOGRAM_MIN_GROUPS = 5

/** Trims empty groups at both ends, but keeps enough to read as a scale. */
function groupScores(people: Decision[]) {
  const groups = SCORE_GROUPS.map(([label, from, to]) => ({
    label,
    count: people.filter((item) => item.score >= from && item.score <= to).length,
  }))
  const used = groups.flatMap((group, index) => (group.count > 0 ? [index] : []))
  let first = Math.min(...used)
  const last = Math.max(...used, Math.min(groups.length - 1, first + HISTOGRAM_MIN_GROUPS - 1))
  first = Math.min(first, last - HISTOGRAM_MIN_GROUPS + 1)
  return groups.slice(first, last + 1)
}

function ScoreHistogram({ people }: { people: Decision[] }) {
  const groups = groupScores(people)
  const largest = Math.max(1, ...groups.map((group) => group.count))
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-[#1A1A2E]">How the scores are spread</h3>
      <ul className="flex h-[116px] items-end gap-2 border-b border-[#8F8BA6]">
        {groups.map((group) => {
          const range = group.label === '0%' ? '0%' : `${group.label}%`
          const label = `${plural(group.count, 'person', 'people')} scored ${range}`
          return (
            <li key={group.label} className="flex h-full min-w-0 flex-1 justify-center">
              <Tooltip content={label} className="h-full w-full max-w-[4.5rem]">
                <span
                  role="img"
                  tabIndex={-1}
                  aria-label={label}
                  className="flex h-full w-full flex-col items-center justify-end focus:outline-none"
                >
                  <span className="text-[13px] font-semibold leading-5 text-[#1A1A2E]">
                    {group.count || ''}
                  </span>
                  <span
                    className="block w-full shrink-0 rounded-t"
                    style={{
                      height: group.count
                        ? Math.max(4, (group.count / largest) * HISTOGRAM_BAR_MAX)
                        : 1,
                      backgroundColor: group.count ? NAVY : '#CFCBDC',
                    }}
                  />
                </span>
              </Tooltip>
            </li>
          )
        })}
      </ul>
      <div className="mt-1.5 flex gap-2 text-xs leading-4 text-[#5C5878]" aria-hidden="true">
        {groups.map((group) => (
          <span key={group.label} className="min-w-0 flex-1 text-center">
            {group.label}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ how far off each score was */

const GAP_ROW_CLASS =
  'grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-4 gap-y-1.5 md:grid-cols-[13rem_minmax(0,1fr)_12rem]'
const GAP_LANE_CLASS = 'order-last col-span-2 md:order-none md:col-span-1'

function describeGap(item: Decision, limit: number): string {
  const gap = Math.abs(limit - item.score)
  if (item.disagreement === 'rating') return `you gave ${item.stars} of 5 stars`
  if (gap === 0) return `exactly ${limit}`
  return `${plural(gap, 'point')} ${item.score < limit ? 'below' : 'above'} ${limit}`
}

function GapChart({ people, success }: { people: Decision[]; success: SuccessLevel }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-[#1A1A2E]">How far off each score was</h3>
      <p className={`mb-3 mt-0.5 ${NOTE_CLASS}`}>
        The bar runs from the score to where a disagreement starts: {LOW_SCORE} for too low,{' '}
        {HIGH_SCORE} for too high. No bar means the star rating doesn’t match.
      </p>
      <ul className="flex flex-col gap-3.5 md:gap-2.5">
        {people.map((item) => {
          const limit = item.score < LOW_SCORE ? LOW_SCORE : HIGH_SCORE
          const label = `${item.candidateName} · ${item.score}% · ${describeGap(item, limit)}`
          return (
            <li key={item.candidateId} className={GAP_ROW_CLASS}>
              <PersonName item={item} />
              <ScoreLane className={GAP_LANE_CLASS}>
                {item.disagreement === 'rating' ? null : (
                  <span
                    aria-hidden="true"
                    className="absolute top-[13px] h-1.5 rounded-sm bg-[#B9AEE0]"
                    style={{
                      left: `${Math.min(item.score, limit)}%`,
                      width: `${Math.abs(limit - item.score)}%`,
                    }}
                  />
                )}
                <span className="absolute top-[9px] -ml-[7px] flex" style={{ left: `${item.score}%` }}>
                  <Tooltip content={label}>
                    <span
                      role="img"
                      tabIndex={-1}
                      aria-label={label}
                      className="block size-3.5 rounded-full bg-[#2D2061] ring-2 ring-white focus:outline-none"
                    />
                  </Tooltip>
                </span>
              </ScoreLane>
              <span className="text-sm text-[#1A1A2E]">
                <span className="font-semibold tabular-nums">{item.score}%</span>{' '}
                {describeResult(item, success)}
                {item.disagreement === 'rating' ? (
                  <span className="block text-[13px] text-[#5C5878]">
                    You gave {item.stars} of 5 stars
                  </span>
                ) : null}
                {item.score === 0 ? <CvCheck /> : null}
              </span>
            </li>
          )
        })}
      </ul>
      <div className={`mt-1.5 ${GAP_ROW_CLASS}`}>
        <span className="hidden md:block" />
        <ScoreAxis className="col-span-2 md:col-span-1" />
      </div>
    </div>
  )
}

function PersonName({ item }: { item: Decision }) {
  return (
    <span className="block min-w-0">
      <Link
        to={`/candidates/${item.candidateId}`}
        aria-label={`Open ${item.candidateName}’s profile`}
        className={`text-sm ${LINK_CLASS}`}
      >
        {item.candidateName}
      </Link>
      <span className="block text-[13px] font-normal leading-snug text-[#5C5878]">
        {item.job.code} · {item.job.title}
      </span>
    </span>
  )
}

function CvCheck() {
  return (
    <span className="block text-[13px] font-semibold text-[#7A4B00]">Was the CV read?</span>
  )
}

function PeopleTable({ people, success }: { people: Decision[]; success: SuccessLevel }) {
  return (
    <DataTable minWidthClassName="min-w-[58rem]">
      <DataTableHead>
        <DataTableTh>Candidate</DataTableTh>
        <DataTableTh>Score</DataTableTh>
        <DataTableTh>Why it’s here</DataTableTh>
        <DataTableTh>Your CV rating</DataTableTh>
        <DataTableTh>What happened</DataTableTh>
        <DataTableTh>Decided</DataTableTh>
      </DataTableHead>
      <DataTableBody>
        {people.map((item) => {
          const meta = item.disagreement ? DISAGREEMENT_META[item.disagreement] : null
          return (
            <DataTableRow key={item.candidateId}>
              <DataTableTd strong>
                <PersonName item={item} />
              </DataTableTd>
              <DataTableTd className="tabular-nums">
                <span className="font-semibold text-[#1A1A2E]">{item.score}%</span>
                <Track part={item.score} whole={100} className="mt-1 h-1.5 w-28" />
                {item.score === 0 ? <CvCheck /> : null}
              </DataTableTd>
              <DataTableTd>
                {meta ? <Pill tone={meta.tone}>{meta.label}</Pill> : null}
              </DataTableTd>
              <DataTableTd>{item.stars ? `${item.stars} of 5 stars` : 'Not rated'}</DataTableTd>
              <DataTableTd>{describeResult(item, success)}</DataTableTd>
              <DataTableTd className="whitespace-nowrap">{formatReportDate(item.date)}</DataTableTd>
            </DataTableRow>
          )
        })}
      </DataTableBody>
    </DataTable>
  )
}
