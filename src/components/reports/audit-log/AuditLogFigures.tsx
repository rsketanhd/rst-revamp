import { toGroupValue, type AuditLogReport } from '../../../data/auditLog'
import { isCurrentMonth } from '../../../data/pipelineFunnel'
import { dayAgo, joinWords } from '../../../data/scoreAccuracy'
import { formatMonth } from '../../../data/scoreTrends'
import { Figure, LINK_CLASS } from '../score-accuracy/parts'
import type { AuditLogView } from './AuditLogFilters'

const SIGN_IN = toGroupValue('sign-in')

function shareOf(part: number, total: number): string {
  const share = (part / total) * 100
  return `${part > 0 && share < 1 ? 'Less than 1' : Math.round(share)}% of these changes`
}

function describePeople(people: AuditLogReport['people']): string {
  if (people.length === 0) return 'No one in your team'
  const [first] = people
  return people.length === 1 ? first.name : `Most changes: ${first.name}, ${first.count}`
}

/** Four numbers for the changes in the current filters. */
export function AuditLogFigures({
  report,
  view: { filters, update },
}: {
  report: AuditLogReport
  view: AuditLogView
}) {
  const { changes, months, people, signInChanges, vendorChanges } = report
  const total = changes.length
  const upToToday = filters.period !== 'custom' || !filters.to || filters.to >= dayAgo(0)
  const onlySignIn = filters.area === SIGN_IN
  const onlyVendor = filters.team === 'vendor'

  return (
    <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
      <Figure
        label="Total changes"
        value={total.toLocaleString('en-GB')}
        note={joinWords(
          months.slice(-3).map(({ key, count }) => {
            const soFar = upToToday && isCurrentMonth(key) ? ' so far' : ''
            return `${count}${soFar} in ${formatMonth(key, { short: true, year: false })}`
          }),
        )}
        help="Every change in your current filters."
      />
      <Figure
        label="People"
        value={String(people.length)}
        note={describePeople(people)}
        help="People in your team who made these changes."
      />
      <Figure
        label="Sign-in and access"
        value={String(signInChanges)}
        note={shareOf(signInChanges, total)}
        help="Changes to users, roles, single sign-on and candidate sign-in."
        action={
          onlySignIn || (signInChanges > 0 && signInChanges < total) ? (
            <ShowButton
              on={onlySignIn}
              offLabel="Show all areas"
              subject="sign-in and access changes"
              onClick={() => update({ area: onlySignIn ? '' : SIGN_IN })}
            />
          ) : null
        }
      />
      <Figure
        label="By Recruitment Smart"
        value={String(vendorChanges)}
        note={shareOf(vendorChanges, total)}
        help="Changes the Recruitment Smart team made to your settings."
        action={
          onlyVendor || (vendorChanges > 0 && vendorChanges < total) ? (
            <ShowButton
              on={onlyVendor}
              offLabel="Show all teams"
              subject="changes by Recruitment Smart"
              onClick={() => update({ team: onlyVendor ? '' : 'vendor', who: '' })}
            />
          ) : null
        }
      />
    </div>
  )
}

/** Filters the table to one figure, and back. */
function ShowButton({
  on,
  offLabel,
  subject,
  onClick,
}: {
  on: boolean
  offLabel: string
  subject: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={on ? offLabel : `Show these: ${subject}`}
      onClick={onClick}
      className={`mt-1 min-h-7 text-left text-[13px] ${LINK_CLASS}`}
    >
      {on ? offLabel : 'Show these'}
    </button>
  )
}
