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
  SCORE_BANDS,
  STARS,
  sideOf,
  starCount,
  type Side,
  type StarRating,
} from '../../../data/aiVsRecruiter'
import { plural } from '../../../data/scoreAccuracy'
import { Legend, NOTE_CLASS, ViewToggle, useCardView } from '../score-accuracy/parts'

/** Empty, some people, most people */
const CELL_COLORS: Record<Side, [string, string, string]> = {
  agree: ['#F4F3F7', '#DDDAE6', '#C4C0D2'],
  team: ['#FDF5EA', '#F8D9AE', '#EFB566'],
  ai: ['#F5F2FC', '#D3CAEF', '#AB9DDB'],
}
const CELL_WORDS: Record<Side, string> = {
  agree: 'they agree',
  team: 'your team was higher',
  ai: 'the AI was higher',
}
const LEGEND = [
  { color: CELL_COLORS.agree[2], label: 'They agree' },
  { color: CELL_COLORS.team[2], label: 'Your team was higher' },
  { color: CELL_COLORS.ai[2], label: 'The AI was higher' },
]
const ROW_CLASS =
  'grid grid-cols-[4.75rem_repeat(5,minmax(0,1fr))] items-center gap-1.5 sm:grid-cols-[6.25rem_repeat(5,minmax(0,1fr))]'

/** Highest scores first, like a chart axis. */
const BAND_STARS = [...STARS].reverse()

export function ScoreMeetsStarsCard({
  ratings,
  onOpenCell,
}: {
  ratings: StarRating[]
  onOpenCell: (aiStars: number, stars: number) => void
}) {
  const [view, setView] = useCardView('grid')
  const countAt = (aiStars: number, stars: number) =>
    ratings.filter((item) => item.aiStars === aiStars && item.stars === stars).length
  const most = Math.max(1, ...STARS.flatMap((ai) => STARS.map((stars) => countAt(ai, stars))))

  return (
    <ReportChartPanel
      title="Where the score and the stars meet"
      description={
        view === 'chart'
          ? 'Choose a number to see the people.'
          : 'How many people got each score and star rating.'
      }
      headerActions={<ViewToggle view={view} onChange={setView} subject="scores and stars" />}
    >
      {view === 'chart' ? (
        <div>
          <Legend items={LEGEND} />
          <p className="mb-1.5 mt-3.5 text-[13px] font-semibold text-[#5C5878]">AI’s score</p>
          <div className="flex flex-col gap-1.5">
            {BAND_STARS.map((aiStars) => (
              <div key={aiStars} className={ROW_CLASS}>
                <span className="text-[13px] font-semibold leading-tight text-[#1A1A2E]">
                  {SCORE_BANDS[aiStars - 1]}
                </span>
                {STARS.map((stars) => {
                  const count = countAt(aiStars, stars)
                  const side = sideOf(stars - aiStars)
                  if (!count) {
                    return (
                      <span
                        key={stars}
                        className="h-11 rounded-md"
                        style={{ backgroundColor: CELL_COLORS[side][0] }}
                      />
                    )
                  }
                  const label = `${plural(count, 'person', 'people')}, score ${SCORE_BANDS[aiStars - 1].toLowerCase()}, ${starCount(stars)}, ${CELL_WORDS[side]}`
                  return (
                    <Tooltip key={stars} content={label} className="flex">
                      <button
                        type="button"
                        aria-label={label}
                        onClick={() => onOpenCell(aiStars, stars)}
                        className="h-11 w-full rounded-md border border-[#1A1A2E]/35 text-sm font-bold tabular-nums text-[#1A1A2E] transition-colors hover:border-[#2D2061] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D2061]"
                        style={{ backgroundColor: CELL_COLORS[side][count / most > 0.5 ? 2 : 1] }}
                      >
                        {count}
                      </button>
                    </Tooltip>
                  )
                })}
              </div>
            ))}
          </div>
          <div
            aria-hidden="true"
            className={`mt-2 text-center text-[13px] font-semibold text-[#1A1A2E] ${ROW_CLASS}`}
          >
            <span />
            {STARS.map((stars) => (
              <span key={stars}>{stars} ★</span>
            ))}
          </div>
          <p className={`mt-1 text-center ${NOTE_CLASS}`}>
            Your team’s rating. Darker squares have more people.
          </p>
        </div>
      ) : (
        <DataTable minWidthClassName="min-w-[30rem]">
          <DataTableHead>
            <DataTableTh>AI’s score</DataTableTh>
            {STARS.map((stars) => (
              <DataTableTh key={stars}>{stars} ★</DataTableTh>
            ))}
            <DataTableTh>Total</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {BAND_STARS.map((aiStars) => (
              <DataTableRow key={aiStars}>
                <DataTableTd strong>{SCORE_BANDS[aiStars - 1]}</DataTableTd>
                {STARS.map((stars) => (
                  <DataTableTd key={stars} className="tabular-nums">
                    {countAt(aiStars, stars)}
                  </DataTableTd>
                ))}
                <DataTableTd strong className="tabular-nums">
                  {ratings.filter((item) => item.aiStars === aiStars).length}
                </DataTableTd>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}
    </ReportChartPanel>
  )
}
