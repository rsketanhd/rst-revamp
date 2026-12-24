import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, SidePanel } from '../../ui'
import {
  LOG_TIME_ZONE,
  getAreaSection,
  isSecret,
  type AuditChange,
  type ChangeKind,
} from '../../../data/auditLog'
import { formatReportDate } from '../../../data/scoreAccuracy'
import {
  LINK_CLASS,
  NOTE_CLASS,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  usePanelFocus,
} from '../score-accuracy/parts'

const FIELDS_TITLE: Record<ChangeKind, string> = {
  changed: 'What changed',
  added: 'What was added',
  removed: 'What was removed',
  tested: 'What happened',
}

export function ChangeDetailsPanel({
  change,
  changes,
  onMove,
  onClose,
}: {
  change: AuditChange | null
  /** The list the change was opened from, for Previous and Next */
  changes: AuditChange[]
  onMove: (change: AuditChange) => void
  onClose: () => void
}) {
  const contentRef = usePanelFocus(change !== null)
  // Keeps the content in place while the panel slides out
  const [shown, setShown] = useState<AuditChange | null>(change)
  useEffect(() => {
    if (change) setShown(change)
  }, [change])

  const current = change ?? shown
  const index = current ? changes.findIndex(({ id }) => id === current.id) : -1
  const move = (label: string, target: AuditChange | undefined) => (
    <Button
      type="button"
      variant="outline"
      disabled={!target}
      onClick={() => target && onMove(target)}
      className={OUTLINE_BUTTON_CLASS}
    >
      {label}
    </Button>
  )

  return (
    <SidePanel
      open={change !== null}
      onClose={onClose}
      title="Change details"
      footerClassName="items-center"
      footer={
        <>
          {move('Previous', changes[index - 1])}
          {move('Next', changes[index + 1])}
          <p className={`mr-auto ${NOTE_CLASS}`}>
            {index + 1} of {changes.length}
          </p>
          <Button type="button" onClick={onClose} className={PRIMARY_BUTTON_CLASS}>
            Done
          </Button>
        </>
      }
    >
      <div ref={contentRef}>{current ? <ChangeDetails change={current} /> : null}</div>
    </SidePanel>
  )
}

function ChangeDetails({ change }: { change: AuditChange }) {
  const { title, date, time, who, area, ip, id, kind, fields } = change
  const section = getAreaSection(area)
  const showsBefore = kind === 'changed'
  const facts = [
    ['When', `${formatReportDate(date)}, ${time} (${LOG_TIME_ZONE})`],
    ['Changed by', who],
    ['Area', area],
    ['IP address', ip || 'Not recorded'],
    ['Reference', `Change ${id}`],
  ]
  const headings = showsBefore ? ['Setting', 'Before', 'After'] : ['Setting', 'Value']
  const cell = 'break-words px-3 py-3 text-left align-top'

  return (
    <div className="flex flex-col items-start gap-5">
      <div aria-live="polite" className="w-full">
        <h3 className="text-lg font-bold leading-snug text-[#2D2061]">{title}</h3>
        <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-3.5">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-[#5C5878]">{label}</dt>
              <dd className="text-sm text-[#1A1A2E]">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="w-full">
        <h3 className="mb-2.5 text-sm font-bold text-[#2D2061]">{FIELDS_TITLE[kind]}</h3>
        <div className="overflow-hidden rounded-xl border border-[#E4E1EE]">
          <table className="w-full table-fixed text-[13px] text-[#1A1A2E]">
            <thead>
              <tr className="border-b border-[#ECEAF3] bg-[#F7F6FA]">
                {headings.map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="px-3 py-2.5 text-left text-xs font-medium text-[#5C5878]"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAF3]">
              {fields.map(({ name, before, value }) => (
                <tr key={name}>
                  <th scope="row" className={`${cell} font-medium`}>
                    {name}
                  </th>
                  {showsBefore ? <td className={`${cell} text-[#5C5878]`}>{before}</td> : null}
                  <td className={`${cell} font-semibold`}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {fields.some(isSecret) ? (
          <p className={`mt-2.5 ${NOTE_CLASS}`}>Passwords and keys are never shown.</p>
        ) : null}
      </div>
      {section ? (
        <Link to={`/settings/${section}`} className={`text-sm ${LINK_CLASS}`}>
          Open these settings
        </Link>
      ) : null}
    </div>
  )
}
