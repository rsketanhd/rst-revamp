import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, SidePanel } from '../../ui'
import {
  FUNNEL_STAGES,
  isWaiting,
  type FunnelApplication,
  type PipelineFunnelReport,
} from '../../../data/pipelineFunnel'
import { formatReportDate, plural } from '../../../data/scoreAccuracy'
import {
  LINK_CLASS,
  NOTE_CLASS,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  Pill,
  REJECTED_COLOR,
  SUCCEEDED_COLOR,
  usePanelFocus,
} from '../score-accuracy/parts'
import type { FunnelPanelView } from './funnelParts'

const PAGE_SIZE = 20

function readView(view: FunnelPanelView, { applications, jobs }: PipelineFunnelReport) {
  switch (view.kind) {
    case 'reached':
      return {
        items: applications.filter((item) => item.stage >= view.stage),
        detail: `reached ${FUNNEL_STAGES[view.stage]}`,
      }
    case 'waiting':
      return {
        items: applications.filter((item) => item.stage === view.stage && isWaiting(item)),
        detail: `waiting at ${FUNNEL_STAGES[view.stage]}`,
      }
    case 'rejected':
      return {
        items: applications.filter((item) => item.stage === view.stage && item.rejected),
        detail: `rejected at ${FUNNEL_STAGES[view.stage]}`,
      }
    case 'moved-back':
      return {
        items: applications.filter((item) => item.movedBack),
        detail: 'moved back to New',
      }
    case 'job':
    case 'job-waiting': {
      const onlyWaiting = view.kind === 'job-waiting'
      const title = jobs.find((item) => item.job.code === view.code)?.job.title ?? view.code
      return {
        items: applications.filter(
          (item) => item.job.code === view.code && (!onlyWaiting || isWaiting(item)),
        ),
        detail: `${onlyWaiting ? 'waiting for' : 'for'} ${title}`,
      }
    }
    default: {
      const _exhaustive: never = view
      return _exhaustive
    }
  }
}

export function FunnelPeoplePanel({
  view,
  report,
  onClose,
}: {
  view: FunnelPanelView | null
  report: PipelineFunnelReport
  onClose: () => void
}) {
  const contentRef = usePanelFocus(view !== null)
  // Keeps the content in place while the panel slides out
  const [shown, setShown] = useState<FunnelPanelView>({ kind: 'moved-back' })
  const [limit, setLimit] = useState(PAGE_SIZE)
  useEffect(() => {
    if (!view) return
    setShown(view)
    setLimit(PAGE_SIZE)
  }, [view])

  const { items, detail } = readView(view ?? shown, report)
  const latestFirst = [...items].sort((a, b) => b.date.localeCompare(a.date))
  const visible = latestFirst.slice(0, limit)
  const left = items.length - visible.length

  return (
    <SidePanel
      open={view !== null}
      onClose={onClose}
      title={`${plural(items.length, 'application')} ${detail}`}
      footer={
        <>
          <p className={`mr-auto ${NOTE_CLASS}`}>Open a person to see their full profile.</p>
          <Button type="button" onClick={onClose} className={PRIMARY_BUTTON_CLASS}>
            Done
          </Button>
        </>
      }
    >
      <div ref={contentRef} className="flex flex-col gap-4">
        <p className="text-sm text-[#1A1A2E]">Latest applications first.</p>
        <ul className="flex flex-col gap-3">
          {visible.map((item) => (
            <ApplicationCard key={item.id} item={item} />
          ))}
        </ul>
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-3">
          <p className={NOTE_CLASS}>
            Showing {visible.length} of {items.length}
          </p>
          {left > 0 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setLimit((current) => current + PAGE_SIZE)}
              className={OUTLINE_BUTTON_CLASS}
            >
              Show {Math.min(PAGE_SIZE, left)} more
            </Button>
          ) : null}
        </div>
      </div>
    </SidePanel>
  )
}

function readStatus({ rejected, stage }: FunnelApplication) {
  if (rejected) return { label: 'Rejected', tone: 'warn' as const }
  if (stage === FUNNEL_STAGES.length - 1) return { label: 'Hired', tone: 'good' as const }
  return { label: 'Waiting', tone: 'violet' as const }
}

function ApplicationCard({ item }: { item: FunnelApplication }) {
  const status = readStatus(item)
  const furthest = FUNNEL_STAGES[item.stage]
  const facts = [
    ['Furthest stage', furthest],
    ['Now in', item.movedBack ? 'New (moved back)' : item.rejected ? 'Rejected' : furthest],
    ['Applied', formatReportDate(item.date)],
  ]
  return (
    <li className="rounded-xl border border-[#E4E1EE] p-4">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
        <div className="min-w-0">
          <Link to={`/candidates/${item.candidateId}`} className={`text-sm ${LINK_CLASS}`}>
            {item.candidateName}
          </Link>
          <p className={NOTE_CLASS}>
            {item.job.code} · {item.job.title}
          </p>
        </div>
        <Pill tone={status.tone}>{status.label}</Pill>
      </div>
      <div className="flex gap-[3px]" aria-hidden="true">
        {FUNNEL_STAGES.map((name, index) => {
          const color =
            index > item.stage
              ? '#E4E1EE'
              : item.rejected && index === item.stage
                ? REJECTED_COLOR
                : SUCCEEDED_COLOR
          return (
            <span key={name} className="h-2 flex-1 rounded" style={{ backgroundColor: color }} />
          )
        })}
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-x-4 gap-y-2.5">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-[#5C5878]">{label}</dt>
            <dd className="text-sm text-[#1A1A2E]">{value}</dd>
          </div>
        ))}
      </dl>
    </li>
  )
}
