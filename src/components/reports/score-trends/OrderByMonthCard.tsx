import { useState } from 'react'
import { cn } from '../../../lib/cn'
import {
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
import { PAIRS_FOR_PERCENT, type SuccessLevel } from '../../../data/scoreAccuracy'
import { describeOrder, describeTopScorers, type MonthTrend } from '../../../data/scoreTrends'
import {
  DotPlot,
  Legend,
  NOTE_CLASS,
  RESULT_LEGEND,
  SUCCEEDED_COLOR,
  ScoreAxis,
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

type OrderMode = 'order' | 'scores'

const FEW_COLOR = '#B9AEE0'
const CHART_HEIGHT = 180

export function OrderByMonthCard({
  success,
  ...props
}: MonthsCardProps & { success: SuccessLevel }) {
  const { months, onOpenMonth } = props
  const [view, setView] = useCardView('order')
  const [mode, setMode] = useState<OrderMode>('order')
  const visible = getVisibleMonths(props)
  const hasResult = months.some((month) => month.pairs.total > 0)

  return (
    <ReportChartPanel
      title="Right order by month"
      description={
        hasResult
          ? 'How often the person who succeeded had the higher score. 50% is a coin toss.'
          : 'No month has both a success and a rejection for fit on the same job.'
      }
      headerActions={<ViewToggle view={view} onChange={setView} subject="right order by month" />}
    >
      {view === 'chart' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Legend
              items={
                mode === 'scores'
                  ? RESULT_LEGEND
                  : [
                      {
                        color: FEW_COLOR,
                        label: `Fewer than ${PAIRS_FOR_PERCENT} pairs, too few to judge`,
                      },
                      { color: SUCCEEDED_COLOR, label: `${PAIRS_FOR_PERCENT} pairs or more` },
                    ]
              }
            />
            <SegmentedControl<OrderMode>
              aria-label="Show for each month"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'order', label: 'Right order' },
                { value: 'scores', label: 'Everyone’s score' },
              ]}
            />
          </div>
          {mode === 'order' ? (
            <OrderChart months={visible} onOpenMonth={onOpenMonth} />
          ) : (
            <ScoresChart months={visible} success={success} onOpenMonth={onOpenMonth} />
          )}
        </>
      ) : (
        <DataTable minWidthClassName="min-w-[34rem]">
          <DataTableHead>
            <DataTableTh>Month</DataTableTh>
            <DataTableTh>Right order</DataTableTh>
            <DataTableTh>Top scorers who succeeded</DataTableTh>
            <DataTableTh>Decided</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {[...visible].reverse().map((month) => (
              <DataTableRow key={month.key}>
                <DataTableTd strong>
                  <MonthName month={month} />
                </DataTableTd>
                <DataTableTd className="tabular-nums">{describeOrder(month.pairs)}</DataTableTd>
                <DataTableTd className="tabular-nums">
                  {describeTopScorers(month.topScorers)}
                </DataTableTd>
                <DataTableTd className="tabular-nums">
                  <DecidedButton month={month} onOpen={onOpenMonth} short />
                </DataTableTd>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}
      <EmptyMonthsNote {...props} />
    </ReportChartPanel>
  )
}

function OrderChart({
  months,
  onOpenMonth,
}: {
  months: MonthTrend[]
  onOpenMonth: (key: string) => void
}) {
  return (
    <div className="flex gap-2.5">
      <div
        className="relative mt-6 w-9 shrink-0 text-right text-xs leading-4 text-[#5C5878]"
        style={{ height: CHART_HEIGHT }}
        aria-hidden="true"
      >
        <span className="absolute -top-2 right-0">100%</span>
        <span className="absolute right-0 top-1/2 -translate-y-1/2">50%</span>
        <span className="absolute -bottom-2 right-0">0%</span>
      </div>
      <div className="min-w-0 flex-1">
        <MonthColumns
          months={months}
          caption={(month) => <DecidedButton month={month} onOpen={onOpenMonth} />}
          chart={
            <div className="pt-6">
              <div
                className="relative border-b border-t border-b-[#8F8BA6] border-t-[#ECEAF3]"
                style={{ height: CHART_HEIGHT }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#8F8BA6]"
                />
                <span className="absolute left-0 top-[68px] text-xs leading-4 text-[#5C5878]">
                  Coin toss
                </span>
                <ul className="absolute inset-0 flex gap-2">
                  {months.map((month) => (
                    <OrderColumn key={month.key} month={month} />
                  ))}
                </ul>
              </div>
            </div>
          }
        />
      </div>
    </div>
  )
}

function OrderColumn({ month }: { month: MonthTrend }) {
  const { pairs } = month
  const label = `${describeMonth(month)}: ${
    pairs.total
      ? `${describeOrder(pairs)} in the right order`
      : month.decisions.length
        ? 'no success and rejection on the same job'
        : 'no decisions'
  }`
  return (
    <li className="flex h-full min-w-0 flex-1 justify-center">
      <Tooltip content={label} className="h-full w-full max-w-20">
        <span
          role="img"
          tabIndex={-1}
          aria-label={label}
          className="flex h-full w-full flex-col items-center justify-end focus:outline-none"
        >
          <span
            className={cn(
              'whitespace-nowrap bg-white px-1 text-[13px] leading-5',
              pairs.total ? 'font-semibold text-[#1A1A2E]' : 'text-[#5C5878]',
            )}
          >
            {describeOrder(pairs)}
          </span>
          {pairs.total ? (
            <span
              className="block w-full max-w-14 shrink-0 rounded-t"
              style={{
                // A small bar for 0%, so it doesn't look like a month without a result
                height: Math.max(4, (pairs.right / pairs.total) * CHART_HEIGHT),
                backgroundColor: pairs.total < PAIRS_FOR_PERCENT ? FEW_COLOR : SUCCEEDED_COLOR,
              }}
            />
          ) : null}
        </span>
      </Tooltip>
    </li>
  )
}

const LANE_ROW_CLASS =
  'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1 md:grid-cols-[13rem_minmax(0,1fr)_6rem]'
const LANE_CLASS = 'order-last col-span-2 md:order-none md:col-span-1'

function ScoresChart({
  months,
  success,
  onOpenMonth,
}: {
  months: MonthTrend[]
  success: SuccessLevel
  onOpenMonth: (key: string) => void
}) {
  return (
    <div>
      <ul className="flex flex-col gap-3 md:gap-2.5">
        {months.map((month) => (
          <li key={month.key} className={LANE_ROW_CLASS}>
            <p className="text-sm font-semibold text-[#1A1A2E]">
              <MonthName month={month} />
            </p>
            <DotPlot decisions={month.decisions} success={success} className={LANE_CLASS} />
            <DecidedButton month={month} onOpen={onOpenMonth} />
          </li>
        ))}
      </ul>
      <div className={`mt-1.5 ${LANE_ROW_CLASS}`}>
        <span className="hidden md:block" />
        <ScoreAxis className="col-span-2 md:col-span-1" />
      </div>
      <p className={`mt-2.5 ${NOTE_CLASS}`}>
        Each dot is one person, placed by their score. Dashed lines mark 50 and 75. If the score
        works, purple dots sit to the right of orange ones.
      </p>
    </div>
  )
}
