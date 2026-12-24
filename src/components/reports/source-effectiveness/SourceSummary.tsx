import { useNavigate } from 'react-router-dom'
import { Button } from '../../ui'
import { isCurrentMonth } from '../../../data/pipelineFunnel'
import { joinWords, percent, plural } from '../../../data/scoreAccuracy'
import { formatMonth } from '../../../data/scoreTrends'
import {
  describeHires,
  findBestSource,
  type SourceEffectivenessReport,
} from '../../../data/sourceEffectiveness'
import {
  Figure,
  MiniBars,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  Pill,
  ProgressRing,
  Track,
} from '../score-accuracy/parts'
import type { OpenSourcePeople } from './sourceParts'

export function SourceFindingCard({
  report,
  onOpen,
}: {
  report: SourceEffectivenessReport
  onOpen: OpenSourcePeople
}) {
  const navigate = useNavigate()
  const { hired } = report.all
  const { title, detail, source } = findBestSource(report)

  return (
    <section
      aria-label="What the report found"
      className="flex shrink-0 flex-col gap-3 rounded-xl border border-[#E4E1EE] bg-white px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:gap-6"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h2 className="text-lg font-bold leading-snug text-[#2D2061]">{title}</h2>
          <Pill tone="warn">{describeHires(hired)}</Pill>
        </div>
        <p className="mt-1.5 text-sm leading-snug text-[#1A1A2E] sm:mt-0.5">{detail}</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-2">
          {hired > 0 ? (
            <Button
              type="button"
              onClick={() => onOpen({ kind: 'hired', source: null })}
              className={PRIMARY_BUTTON_CLASS}
            >
              {hired === 1 ? 'See the person hired' : `See the ${hired} people hired`}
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
      </div>
      {source ? (
        <ProgressRing
          count={source.hired}
          needed={source.applications}
          label="Hired"
          note={source.name}
        />
      ) : null}
    </section>
  )
}

export function SourceFigures({ report }: { report: SourceEffectivenessReport }) {
  const { months, sources, all } = report
  const total = all.applications
  const [main] = sources
  const busiest = Math.max(1, ...months.map((month) => month.count))
  const soFar = (key: string) => (isCurrentMonth(key) ? ' so far' : '')
  const hires = sources
    .filter((source) => source.hired > 0)
    .sort((a, b) => b.hired - a.hired)
    .map((source) => `${source.name}: ${source.hired}`)
  const track = (part: number) => (
    <div className="flex h-7 items-center">
      <Track part={part} whole={total} className="w-full" />
    </div>
  )

  return (
    <div className="grid shrink-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Figure
        label="Applications"
        value={String(total)}
        note={joinWords(
          months
            .slice(-3)
            .map(
              ({ key, count }) =>
                `${count}${soFar(key)} in ${formatMonth(key, { short: true, year: false })}`,
            ),
        )}
        help="Everyone who applied, was added or was recommended in the period you chose."
      >
        <MiniBars
          bars={months.map(({ key, count }) => ({
            key,
            share: count / busiest,
            label: `${formatMonth(key)}${soFar(key)}: ${plural(count, 'application')}`,
          }))}
        />
      </Figure>
      <Figure
        label="Main source"
        value={`${main.applications} of ${total}`}
        note={`${main.name} (${percent(main.applications, total)})`}
        help="The source with the most applications."
      >
        {track(main.applications)}
      </Figure>
      <Figure
        label="Moved forward"
        value={`${all.movedForward} of ${total}`}
        note={`${percent(all.movedForward, total)} got past New`}
        help="Applications that got past the first stage, New. If someone skips a stage, they still count as having reached it."
      >
        {track(all.movedForward)}
      </Figure>
      <Figure
        label="Hired"
        value={`${all.hired} of ${total}`}
        note={hires.length > 0 ? hires.join(', ') : 'No hires yet'}
        help="Applications that reached the Hired stage."
      >
        {track(all.hired)}
      </Figure>
    </div>
  )
}
