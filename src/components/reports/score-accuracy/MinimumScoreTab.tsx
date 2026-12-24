import { useState } from 'react'
import { Info } from 'lucide-react'
import { cn } from '../../../lib/cn'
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
import {
  DECISIONS_NEEDED,
  MINIMUM_LEVELS,
  measureMinimum,
  percent,
  plural,
  suggestMinimum,
  type MinimumLevel,
  type ScoreAccuracyReport,
} from '../../../data/scoreAccuracy'
import {
  LINK_CLASS,
  Legend,
  NAVY,
  NOTE_CLASS,
  REJECTED_COLOR,
  SUCCEEDED_COLOR,
  Track,
  ViewToggle,
  useCardView,
} from './parts'

const LOWEST = 30
const HIGHEST = 95

export function MinimumScoreTab({ report }: { report: ScoreAccuracyReport }) {
  const [minimum, setMinimum] = useState(60)
  const chosen = measureMinimum(report, minimum)
  const total = report.decisions.length
  const succeeded = report.succeeded.length

  return (
    <>
      <Advice report={report} />
      <ReportChartPanel
        title="Try a minimum score"
        description="See who you’d keep, and who you’d miss."
      >
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
          <div className="min-w-0">
            <label htmlFor="minimum-score" className="text-sm font-semibold text-[#1A1A2E]">
              Minimum score
            </label>
            <p aria-live="polite" className="text-[1.75rem] font-bold leading-9 text-[#2D2061]">
              {minimum} and above
            </p>
            <input
              id="minimum-score"
              type="range"
              min={LOWEST}
              max={HIGHEST}
              step={5}
              value={minimum}
              onChange={(event) => setMinimum(Number(event.target.value))}
              className="block h-11 w-full cursor-pointer accent-[#2D2061]"
            />
            <div className={`flex justify-between gap-3 ${NOTE_CLASS}`} aria-hidden="true">
              <span>{LOWEST}, keeps most</span>
              <span>{HIGHEST}, keeps fewest</span>
            </div>
            <p className="mt-3.5 rounded-xl bg-[#F7F6FA] px-3.5 py-3 text-sm font-semibold leading-relaxed text-[#1A1A2E]">
              {chosen.kept === 0
                ? 'Nobody scored this high, so everyone who succeeded would be missed.'
                : `You’d look at ${plural(chosen.kept, 'person', 'people')} instead of ${total}, and miss ${
                    chosen.missed
                      ? `${chosen.missed} who went on to succeed.`
                      : 'nobody who succeeded.'
                  }`}
            </p>
          </div>
          <div className="flex min-w-0 flex-col justify-center gap-5">
            <Meter label="People you’d keep" part={chosen.kept} whole={total} color={NAVY} />
            <Meter
              label="Of those, how many succeeded"
              part={chosen.succeeded}
              whole={chosen.kept}
              color={SUCCEEDED_COLOR}
            />
            <Meter
              label="Successful people you’d miss"
              part={chosen.missed}
              whole={succeeded}
              color={REJECTED_COLOR}
            />
          </div>
        </div>
      </ReportChartPanel>
      <LevelsCard report={report} minimum={minimum} onChoose={setMinimum} />
    </>
  )
}

function Meter({
  label,
  part,
  whole,
  color,
}: {
  label: string
  part: number
  whole: number
  color: string
}) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between gap-3 text-sm text-[#1A1A2E]">
        <span>{label}</span>
        <span className="whitespace-nowrap font-bold tabular-nums">
          {whole ? `${part} of ${whole}` : 'Nobody'}
        </span>
      </div>
      <Track part={part} whole={whole} color={color} className="h-2.5" />
    </div>
  )
}

function Advice({ report }: { report: ScoreAccuracyReport }) {
  const suggestion = suggestMinimum(report)
  const total = report.decisions.length
  const average = percent(report.succeeded.length, total)

  let detail = `No level does clearly better than the average of ${average}.`
  if (suggestion) {
    detail = `${percent(suggestion.succeeded, suggestion.kept)} of people at ${suggestion.minimum} or above succeeded, against ${average} overall. You’d miss ${suggestion.missed} of the ${report.succeeded.length} who succeeded.`
  } else if (!report.enough) {
    detail = `It needs ${plural(DECISIONS_NEEDED - total, 'more decided application')}.`
    if (report.average > 0.85) {
      detail += ` Also, ${average} of people succeed at any score, so no level can do much better.`
    }
  }

  return (
    <section className="flex shrink-0 items-start gap-3 rounded-xl border border-[#E4E1EE] bg-white p-4 sm:p-5">
      <Info className="mt-0.5 size-5 shrink-0 text-[#2D2061]" strokeWidth={1.75} aria-hidden="true" />
      <div className="min-w-0">
        <h2 className="text-base font-bold text-[#2D2061]">
          {suggestion
            ? `A minimum of ${suggestion.minimum} could work`
            : 'No minimum score stands out yet'}
        </h2>
        <p className="mt-0.5 text-sm leading-relaxed text-[#1A1A2E]">{detail}</p>
        <p className={`mt-1.5 ${NOTE_CLASS}`}>
          This is advice only. Nobody is shortlisted or rejected automatically.
        </p>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ every level side by side */

const CHART_GRID = [0, 50, 100]
const levelLeft = (minimum: number) => ((minimum - LOWEST) / (HIGHEST - LOWEST)) * 100

type LevelPoint = MinimumLevel & {
  left: number
  /** Null when nobody scored this high */
  succeededShare: number | null
  missedShare: number | null
}

function linePath(points: LevelPoint[], share: 'succeededShare' | 'missedShare'): string {
  return points
    .flatMap((point) => {
      const value = point[share]
      return value === null ? [] : [`${point.left.toFixed(2)} ${(100 - value).toFixed(2)}`]
    })
    .map((position, index) => `${index === 0 ? 'M' : 'L'}${position}`)
    .join(' ')
}

function LevelsCard({
  report,
  minimum,
  onChoose,
}: {
  report: ScoreAccuracyReport
  minimum: number
  onChoose: (minimum: number) => void
}) {
  const [view, setView] = useCardView('levels')
  const total = report.decisions.length
  const succeeded = report.succeeded.length
  const points: LevelPoint[] = MINIMUM_LEVELS.map((value) => {
    const level = measureMinimum(report, value)
    return {
      ...level,
      left: levelLeft(value),
      succeededShare: level.kept ? (level.succeeded / level.kept) * 100 : null,
      missedShare: succeeded ? (level.missed / succeeded) * 100 : null,
    }
  })

  return (
    <ReportChartPanel
      title="Every level side by side"
      description="A good minimum keeps the purple line high and the orange line low."
      headerActions={<ViewToggle view={view} onChange={setView} subject="every level" />}
    >
      {view === 'chart' ? (
        <>
          <Legend
            items={[
              { color: SUCCEEDED_COLOR, label: 'Of people kept, how many succeeded' },
              { color: REJECTED_COLOR, label: 'Successful people missed' },
            ]}
          />
          <div className="flex gap-2.5 pt-2">
            <div className="relative h-[220px] w-9 shrink-0 text-xs text-[#5C5878]" aria-hidden="true">
              {CHART_GRID.map((value) => (
                <span
                  key={value}
                  className="absolute right-0 translate-y-1/2 leading-4"
                  style={{ bottom: `${value}%` }}
                >
                  {value}%
                </span>
              ))}
            </div>
            <div className="min-w-0 flex-1 px-4">
              <div className="relative h-[220px]">
                {CHART_GRID.map((value) => (
                  <span
                    key={value}
                    aria-hidden="true"
                    className={cn(
                      'absolute -inset-x-4 border-t',
                      value === 0 ? 'border-[#8F8BA6]' : 'border-[#E4E1EE]',
                    )}
                    style={{ bottom: `${value}%` }}
                  />
                ))}
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 -ml-4 w-8 rounded-md bg-[#ECE7F8]"
                  style={{ left: `${levelLeft(minimum)}%` }}
                />
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 size-full overflow-visible"
                >
                  <path
                    d={linePath(points, 'missedShare')}
                    fill="none"
                    stroke={REJECTED_COLOR}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d={linePath(points, 'succeededShare')}
                    fill="none"
                    stroke={SUCCEEDED_COLOR}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                {points.map((point) => (
                  <span
                    key={point.minimum}
                    className="absolute inset-y-0 w-[7%] -translate-x-1/2"
                    style={{ left: `${point.left}%` }}
                  >
                    <Tooltip
                      content={`${point.minimum} and above: ${
                        point.succeededShare === null
                          ? 'nobody kept'
                          : `${Math.round(point.succeededShare)}% of people kept succeeded`
                      }, ${Math.round(point.missedShare ?? 0)}% of successful people missed`}
                      maxWidth={240}
                      className="size-full"
                    >
                      <button
                        type="button"
                        aria-label={`Try a minimum of ${point.minimum}`}
                        aria-pressed={point.minimum === minimum}
                        onClick={() => onChoose(point.minimum)}
                        className="relative size-full cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D2061]/50"
                      >
                        <LevelDot
                          share={point.missedShare}
                          color={REJECTED_COLOR}
                          active={point.minimum === minimum}
                        />
                        <LevelDot
                          share={point.succeededShare}
                          color={SUCCEEDED_COLOR}
                          active={point.minimum === minimum}
                        />
                      </button>
                    </Tooltip>
                  </span>
                ))}
              </div>
              <div className="relative mt-2.5 h-5 text-xs text-[#5C5878]" aria-hidden="true">
                {points
                  .filter((point) => point.minimum % 10 === 0)
                  .map((point) => (
                    <span
                      key={point.minimum}
                      className="absolute -translate-x-1/2"
                      style={{ left: `${point.left}%` }}
                    >
                      {point.minimum}
                    </span>
                  ))}
              </div>
              <p className={`text-center ${NOTE_CLASS}`}>
                Minimum score. Choose a point to try it above.
              </p>
            </div>
          </div>
        </>
      ) : (
        <DataTable minWidthClassName="min-w-[36rem]">
          <DataTableHead>
            <DataTableTh>Minimum score</DataTableTh>
            <DataTableTh>People kept</DataTableTh>
            <DataTableTh>Of those, succeeded</DataTableTh>
            <DataTableTh>Successful people missed</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {points.map((point) => (
              <DataTableRow
                key={point.minimum}
                className={point.minimum === minimum ? '!bg-[#F3F0FB] font-semibold' : undefined}
              >
                <DataTableTd strong>
                  <button
                    type="button"
                    aria-label={`Try a minimum of ${point.minimum}`}
                    aria-pressed={point.minimum === minimum}
                    onClick={() => onChoose(point.minimum)}
                    className={LINK_CLASS}
                  >
                    {point.minimum} and above
                  </button>
                </DataTableTd>
                <DataTableTd className="tabular-nums">
                  {point.kept} of {total}
                </DataTableTd>
                <DataTableTd className="tabular-nums">
                  {point.kept
                    ? `${point.succeeded} of ${point.kept} (${percent(point.succeeded, point.kept)})`
                    : 'Nobody'}
                </DataTableTd>
                <DataTableTd className="tabular-nums">
                  {point.missed} of {succeeded} ({percent(point.missed, succeeded)})
                </DataTableTd>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}
      <p className={NOTE_CLASS}>
        For the AI team: “of those, succeeded” is precision. “Missed” is the opposite of recall.
      </p>
    </ReportChartPanel>
  )
}

function LevelDot({
  share,
  color,
  active,
}: {
  share: number | null
  color: string
  active: boolean
}) {
  if (share === null) return null
  return (
    <span
      className={cn(
        'absolute left-1/2 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-white',
        active ? 'size-3.5' : 'size-2.5',
      )}
      style={{ bottom: `${share}%`, backgroundColor: color }}
    />
  )
}
