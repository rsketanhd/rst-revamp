import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  Tooltip,
} from '../../ui'
import { ReportChartPanel } from '../ReportChartPanel'
import { sideOf, starCount, type Side, type StarRating } from '../../../data/aiVsRecruiter'
import { percent, plural } from '../../../data/scoreAccuracy'
import { Legend, NOTE_CLASS, ViewToggle, useCardView } from '../score-accuracy/parts'
import { SIDE_META } from './starParts'

const GAPS = [-4, -3, -2, -1, 0, 1, 2, 3, 4]
const CHART_HEIGHT = 224

function describeBalance(ai: number, team: number): string {
  if (ai + team === 0) return 'Every rating was within one star.'
  if (ai + team === 1) return `In the 1 disagreement, ${team ? 'your team' : 'the AI'} was higher.`
  if (ai === team) return 'Neither side is usually higher.'
  return `When they disagree, ${team > ai ? 'your team' : 'the AI'} is usually higher.`
}

function describeGapSize(gap: number): string {
  if (gap === 0) return 'same as the AI'
  return `${gap > 0 ? 'your team' : 'the AI'} was ${starCount(Math.abs(gap))} higher`
}

const gapLabel = (gap: number) =>
  gap === 0 ? 'Same' : `${gap > 0 ? '+' : '−'}${Math.abs(gap)}`

export function WhoWasHigherCard({ ratings }: { ratings: StarRating[] }) {
  const [view, setView] = useCardView('higher')
  const countSide = (side: Side) => ratings.filter((item) => item.side === side).length
  const bars = GAPS.map((gap) => ({
    gap,
    count: ratings.filter((item) => item.gap === gap).length,
  }))
  const most = Math.max(1, ...bars.map((bar) => bar.count))
  const rows: Array<{ side: Side; distance: string }> = [
    { side: 'team', distance: 'By 2 stars or more' },
    { side: 'agree', distance: 'Within one star' },
    { side: 'ai', distance: 'By 2 stars or more' },
  ]

  return (
    <ReportChartPanel
      title="Who was higher?"
      description={describeBalance(countSide('ai'), countSide('team'))}
      headerActions={<ViewToggle view={view} onChange={setView} subject="who was higher" />}
    >
      {view === 'chart' ? (
        <div>
          <Legend items={Object.values(SIDE_META)} />
          <div className="mt-3.5 flex h-[264px] items-end gap-1.5 border-b border-[#8F8BA6]">
            {bars.map(({ gap, count }) => {
              const label = `${plural(count, 'person', 'people')}: ${describeGapSize(gap)}`
              return (
                <Tooltip key={gap} content={label} className="flex h-full min-w-0 flex-1">
                  <span
                    role="img"
                    aria-label={label}
                    className="flex w-full flex-col items-center justify-end"
                  >
                    {count > 0 ? (
                      <>
                        <span className="text-[13px] font-semibold leading-5 tabular-nums text-[#1A1A2E]">
                          {count}
                        </span>
                        <span
                          className="w-full max-w-10 rounded-t"
                          style={{
                            height: Math.max(6, (count / most) * CHART_HEIGHT),
                            backgroundColor: SIDE_META[sideOf(gap)].color,
                          }}
                        />
                      </>
                    ) : null}
                  </span>
                </Tooltip>
              )
            })}
          </div>
          <div aria-hidden="true" className="mt-1.5 flex gap-1.5 text-center text-xs text-[#5C5878]">
            {GAPS.map((gap) => (
              <span key={gap} className="min-w-0 flex-1">
                {gapLabel(gap)}
              </span>
            ))}
          </div>
          <p className={`mt-2.5 ${NOTE_CLASS}`}>
            Your stars minus the AI’s stars. +2 means your team gave 2 stars more.
          </p>
        </div>
      ) : (
        <DataTable minWidthClassName="min-w-[28rem]">
          <DataTableHead>
            <DataTableTh>Result</DataTableTh>
            <DataTableTh>How far apart</DataTableTh>
            <DataTableTh>People</DataTableTh>
            <DataTableTh>Share</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {rows.map(({ side, distance }) => (
              <DataTableRow key={side}>
                <DataTableTd strong>{SIDE_META[side].label}</DataTableTd>
                <DataTableTd>{distance}</DataTableTd>
                <DataTableTd className="tabular-nums">{countSide(side)}</DataTableTd>
                <DataTableTd className="tabular-nums">
                  {percent(countSide(side), ratings.length)}
                </DataTableTd>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}
    </ReportChartPanel>
  )
}
