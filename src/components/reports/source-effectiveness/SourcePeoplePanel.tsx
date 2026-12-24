import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, SidePanel } from '../../ui'
import { FUNNEL_STAGES } from '../../../data/pipelineFunnel'
import { formatReportDate, plural } from '../../../data/scoreAccuracy'
import { formatDaysToHire, type SourceApplication } from '../../../data/sourceEffectiveness'
import {
  LINK_CLASS,
  NOTE_CLASS,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  Pill,
  usePanelFocus,
} from '../score-accuracy/parts'
import { nameOfSource, type SourcePanelView } from './sourceParts'

const PAGE_SIZE = 20

function readView({ kind, source }: SourcePanelView, applications: SourceApplication[]) {
  const items = applications.filter((item) => source === null || item.source === source)
  const from = source === null ? '' : `: ${nameOfSource(source)}`
  switch (kind) {
    case 'applications':
      return { items, title: `${plural(items.length, 'application')}${from}` }
    case 'hired': {
      const hired = items.filter((item) => item.daysToHire !== null)
      return { items: hired, title: `${plural(hired.length, 'person', 'people')} hired${from}` }
    }
    case 'rejected-for-fit': {
      const rejected = items.filter((item) => item.rejectedForFit)
      return {
        items: rejected,
        title: `${plural(rejected.length, 'person', 'people')} rejected for fit${from}`,
      }
    }
    default: {
      const _exhaustive: never = kind
      return _exhaustive
    }
  }
}

export function SourcePeoplePanel({
  view,
  applications,
  onClose,
}: {
  view: SourcePanelView | null
  applications: SourceApplication[]
  onClose: () => void
}) {
  const contentRef = usePanelFocus(view !== null)
  // Keeps the content in place while the panel slides out
  const [shown, setShown] = useState<SourcePanelView>({ kind: 'hired', source: null })
  const [limit, setLimit] = useState(PAGE_SIZE)
  useEffect(() => {
    if (!view) return
    setShown(view)
    setLimit(PAGE_SIZE)
  }, [view])

  const { items, title } = readView(view ?? shown, applications)
  const latestFirst = [...items].sort((a, b) => b.date.localeCompare(a.date))
  const visible = latestFirst.slice(0, limit)
  const left = items.length - visible.length

  return (
    <SidePanel
      open={view !== null}
      onClose={onClose}
      title={title}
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
            <PersonCard key={item.id} item={item} />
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

function readStatus({ rejectedForFit, rejected, daysToHire, stage }: SourceApplication) {
  if (rejectedForFit) return { label: 'Rejected for fit', tone: 'warn' as const }
  if (rejected) return { label: 'Rejected', tone: 'warn' as const }
  if (daysToHire !== null) return { label: 'Hired', tone: 'good' as const }
  return { label: FUNNEL_STAGES[stage], tone: 'violet' as const }
}

function PersonCard({ item }: { item: SourceApplication }) {
  const status = readStatus(item)
  const facts = [
    ['Source', nameOfSource(item.source)],
    ['Applied', formatReportDate(item.date)],
    ['Suitability', item.suitability === null ? 'No score' : `${item.suitability}%`],
    ['CV Relevancy', item.stars > 0 ? `${item.stars} of 5 stars` : 'Not rated'],
    ...(item.daysToHire === null ? [] : [['Time to hire', formatDaysToHire(item.daysToHire)]]),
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
      <dl className="grid grid-cols-3 gap-x-4 gap-y-2.5">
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
