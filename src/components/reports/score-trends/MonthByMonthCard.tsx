import { useState } from 'react'
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableSortHeader,
  DataTableTd,
  DataTableTh,
  SegmentedControl,
  Tooltip,
} from '../../ui'
import { ReportChartPanel } from '../ReportChartPanel'
import { percent } from '../../../data/scoreAccuracy'
import { describeOrder, describeTopScorers, type MonthTrend } from '../../../data/scoreTrends'
import {
  Legend,
  NAVY,
  NOTE_CLASS,
  REJECTED_COLOR,
  RESULT_LEGEND,
  SUCCEEDED_COLOR,
  ViewToggle,
  useCardView,
} from '../score-accuracy/parts'
import {
  DecidedButton,
  EmptyMonthsNote,
  MonthColumns,
  MonthName,
  describeMonth,
  getVisibleMonths,
  type MonthsCardProps,
} from './monthParts'

type CountMode = 'decisions' | 'applications'
type MonthSort = 'month' | 'decided' | 'applications'

const NO_SCORE_COLOR = '#8F8BA6'
const CHART_HEIGHT = 180
const BAR_MAX = 156

function sortMonths(months: MonthTrend[], sort: MonthSort): MonthTrend[] {
  const newest = (a: MonthTrend, b: MonthTrend) => b.key.localeCompare(a.key)
  return [...months].sort((a, b) => {
    switch (sort) {
      case 'month':
        return newest(a, b)
      case 'decided':
        return b.decisions.length - a.decisions.length || newest(a, b)
      case 'applications':
        return b.applications - a.applications || newest(a, b)
      default: {
        const _exhaustive: never = sort
        return _exhaustive
      }
    }
  })
}

export function MonthByMonthCard(props: MonthsCardProps) {
  const { onOpenMonth } = props
  const [view, setView] = useCardView('months')
  const [mode, setMode] = useState<CountMode>('decisions')
  const [sort, setSort] = useState<MonthSort>('month')
  const visible = getVisibleMonths(props)

  const description =
    view === 'table'
      ? 'Decisions are counted in the month they were made, applications in the month they arrived.'
      : mode === 'decisions'
        ? 'Decisions are counted in the month they were made.'
        : 'Applications are counted in the month they arrived.'

  const sortHeader = (label: string, value: MonthSort) => (
    <DataTableSortHeader
      label={label}
      direction={sort === value ? 'desc' : null}
      onSort={() => setSort(value)}
    />
  )

  return (
    <ReportChartPanel
      title="Month by month"
      description={description}
      headerActions={<ViewToggle view={view} onChange={setView} subject="month by month" />}
    >
      {view === 'chart' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Legend
              items={
                mode === 'decisions'
                  ? RESULT_LEGEND
                  : [
                      { color: NAVY, label: 'With a score' },
                      { color: NO_SCORE_COLOR, label: 'No score yet' },
                    ]
              }
            />
            <SegmentedControl<CountMode>
              aria-label="Count"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'decisions', label: 'Decisions' },
                { value: 'applications', label: 'Applications' },
              ]}
            />
          </div>
          <CountChart months={visible} mode={mode} />
        </>
      ) : (
        <>
          <DataTable minWidthClassName="min-w-[54rem]">
            <DataTableHead>
              {sortHeader('Month', 'month')}
              {sortHeader('Decided', 'decided')}
              <DataTableTh>Succeeded</DataTableTh>
              <DataTableTh>Right order</DataTableTh>
              <DataTableTh>Top scorers who succeeded</DataTableTh>
              {sortHeader('Applications', 'applications')}
              <DataTableTh>With a score</DataTableTh>
            </DataTableHead>
            <DataTableBody>
              {sortMonths(visible, sort).map((month) => (
                <DataTableRow key={month.key}>
                  <DataTableTd strong className="whitespace-nowrap">
                    <MonthName month={month} />
                  </DataTableTd>
                  <DataTableTd className="tabular-nums">
                    <DecidedButton month={month} onOpen={onOpenMonth} short />
                  </DataTableTd>
                  <DataTableTd className="tabular-nums">
                    {month.decisions.length
                      ? `${month.succeeded} of ${month.decisions.length}`
                      : 'None'}
                  </DataTableTd>
                  <DataTableTd className="tabular-nums">{describeOrder(month.pairs)}</DataTableTd>
                  <DataTableTd className="tabular-nums">
                    {describeTopScorers(month.topScorers)}
                  </DataTableTd>
                  <DataTableTd className="tabular-nums">{month.applications || 'None'}</DataTableTd>
                  <DataTableTd className="tabular-nums">
                    {month.applications
                      ? `${month.withScore} of ${month.applications} (${percent(month.withScore, month.applications)})`
                      : 'None'}
                  </DataTableTd>
                </DataTableRow>
              ))}
            </DataTableBody>
          </DataTable>
          <p className={NOTE_CLASS}>
            “Right order” needs a success and a rejection for fit on the same job. “Top scorers who
            succeeded” needs a job with 10 decided applications in the month.
          </p>
        </>
      )}
      <EmptyMonthsNote {...props} />
    </ReportChartPanel>
  )
}

/** What each column stacks: the main part at the bottom, the rest on top. */
function readCounts(month: MonthTrend, mode: CountMode) {
  if (mode === 'decisions') {
    const total = month.decisions.length
    const rest = total - month.succeeded
    return {
      total,
      main: month.succeeded,
      rest,
      caption: `${month.succeeded} of ${total} succeeded`,
      label: `${month.succeeded} succeeded, ${rest} rejected for fit`,
    }
  }
  const rest = month.applications - month.withScore
  return {
    total: month.applications,
    main: month.withScore,
    rest,
    caption: `${month.withScore} of ${month.applications} scored`,
    label: `${month.withScore} with a score, ${rest} without`,
  }
}

function CountChart({ months, mode }: { months: MonthTrend[]; mode: CountMode }) {
  const largest = Math.max(1, ...months.map((month) => readCounts(month, mode).total))
  const height = (count: number) => Math.max(4, (count / largest) * BAR_MAX)
  const colors =
    mode === 'decisions'
      ? { main: SUCCEEDED_COLOR, rest: REJECTED_COLOR }
      : { main: NAVY, rest: NO_SCORE_COLOR }

  return (
    <MonthColumns
      months={months}
      caption={(month) => {
        const { total, caption } = readCounts(month, mode)
        return (
          <p className="mt-1 text-[13px] leading-[18px] text-[#1A1A2E]">
            {total ? caption : 'None'}
          </p>
        )
      }}
      chart={
        <ul className="flex gap-2 border-b border-[#8F8BA6]" style={{ height: CHART_HEIGHT }}>
          {months.map((month) => {
            const { total, main, rest, label: counts } = readCounts(month, mode)
            const label = `${describeMonth(month)}: ${counts}`
            return (
              <li key={month.key} className="flex h-full min-w-0 flex-1 justify-center">
                <Tooltip content={label} className="h-full w-full max-w-14">
                  <span
                    role="img"
                    tabIndex={-1}
                    aria-label={label}
                    className="flex h-full w-full flex-col justify-end gap-0.5 focus:outline-none"
                  >
                    <span className="text-center text-[13px] font-semibold leading-[18px] text-[#1A1A2E]">
                      {total || ''}
                    </span>
                    {rest > 0 ? (
                      <span
                        className="block shrink-0 rounded-t"
                        style={{ height: height(rest), backgroundColor: colors.rest }}
                      />
                    ) : null}
                    {main > 0 ? (
                      <span
                        className={`block shrink-0 ${rest > 0 ? '' : 'rounded-t'}`}
                        style={{ height: height(main), backgroundColor: colors.main }}
                      />
                    ) : null}
                  </span>
                </Tooltip>
              </li>
            )
          })}
        </ul>
      }
    />
  )
}
