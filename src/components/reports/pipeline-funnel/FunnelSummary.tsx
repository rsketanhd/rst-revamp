import { useNavigate } from 'react-router-dom'
import { Button } from '../../ui'
import {
  findBiggestQueue,
  isCurrentMonth,
  type PipelineFunnelReport,
  type StageCount,
} from '../../../data/pipelineFunnel'
import { joinWords, percent, plural } from '../../../data/scoreAccuracy'
import { formatMonth } from '../../../data/scoreTrends'
import {
  Figure,
  MiniBars,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  Pill,
  ProgressRing,
  Track,
} from '../score-accuracy/parts'
import type { OpenApplications } from './funnelParts'

const wasOrWere = (count: number) => (count === 1 ? 'was' : 'were')

/** Whether people are being lost at the busiest stage, or only waiting there. */
function describeQueue(queue: StageCount, total: number): string {
  const { name, waiting, rejected } = queue
  const waitingPart = `${waiting} of ${plural(total, 'application')} ${waiting === 1 ? 'is' : 'are'} waiting at ${name}.`
  if (rejected === 0) {
    return `${waitingPart} None were rejected there, so this is a queue, not a drop-out.`
  }
  if (rejected * 5 < waiting) {
    return `${waitingPart} Only ${rejected} ${wasOrWere(rejected)} rejected there, so this is a queue, not a drop-out.`
  }
  return `${waitingPart} ${rejected} ${wasOrWere(rejected)} rejected there.`
}

export function FunnelFinding({
  report,
  onOpen,
}: {
  report: PipelineFunnelReport
  onOpen: OpenApplications
}) {
  const navigate = useNavigate()
  const total = report.applications.length
  const queue = findBiggestQueue(report)
  const title = !queue
    ? 'No applications are waiting'
    : queue.waiting * 2 >= total
      ? `Most applications are still waiting at ${queue.name}`
      : `The biggest queue is at ${queue.name}`

  return (
    <section
      aria-label="What the report found"
      className="flex shrink-0 flex-col gap-3 rounded-xl border border-[#E4E1EE] bg-white px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:gap-6"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h2 className="text-lg font-bold leading-snug text-[#2D2061]">{title}</h2>
          <Pill tone={queue ? 'warn' : 'good'}>
            {queue ? `${queue.waiting} waiting` : 'Nothing waiting'}
          </Pill>
        </div>
        <p className="mt-1.5 text-sm leading-snug text-[#1A1A2E] sm:mt-0.5">
          {queue
            ? describeQueue(queue, total)
            : 'Everyone in these results was hired or rejected.'}
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-2">
          {queue ? (
            <Button
              type="button"
              onClick={() => onOpen({ kind: 'waiting', stage: queue.index })}
              className={PRIMARY_BUTTON_CLASS}
            >
              See {plural(queue.waiting, 'waiting application')}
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
      {queue ? (
        <ProgressRing
          count={queue.waiting}
          needed={total}
          label={`Waiting at ${queue.name}`}
          note={`${percent(queue.waiting, total)} of applications`}
        />
      ) : null}
    </section>
  )
}

/** "132 at New, 14 at Offer and 14 elsewhere" */
function describeWaiting(stages: StageCount[]): string {
  const queues = stages
    .filter((stage) => stage.waiting > 0)
    .sort((a, b) => b.waiting - a.waiting)
  if (queues.length === 0) return 'Everyone was hired or rejected.'
  const elsewhere = queues.slice(2).reduce((sum, stage) => sum + stage.waiting, 0)
  return joinWords([
    ...queues.slice(0, 2).map((stage) => `${stage.waiting} at ${stage.name}`),
    ...(elsewhere > 0 ? [`${elsewhere} elsewhere`] : []),
  ])
}

export function FunnelFigures({ report }: { report: PipelineFunnelReport }) {
  const { months, movedForward, waiting, hired, stages } = report
  const total = report.applications.length
  const busiest = Math.max(1, ...months.map((month) => month.count))
  const soFar = (key: string) => (isCurrentMonth(key) ? ' so far' : '')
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
        help="Everyone who applied or was recommended by the AI in the period you chose."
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
        label="Moved forward"
        value={`${movedForward} of ${total}`}
        note={`${percent(movedForward, total)} got past New`}
        help="Applications that got past the first stage, New. If someone skips a stage, they still count as having reached it."
      >
        {track(movedForward)}
      </Figure>
      <Figure
        label="Still waiting"
        value={`${waiting} of ${total}`}
        note={describeWaiting(stages)}
        help="Not hired or rejected yet. Each application counts at the furthest stage it reached."
      >
        {track(waiting)}
      </Figure>
      <Figure
        label="Hired"
        value={`${hired} of ${total}`}
        note={`${percent(hired, total)} of applications`}
        help="Applications that reached the Hired stage."
      >
        {track(hired)}
      </Figure>
    </div>
  )
}
